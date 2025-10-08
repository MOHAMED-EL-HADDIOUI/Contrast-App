import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        dateOfBirth: true,
        location: true,
        politicalView: true,
        interests: true,
        background: true,
        bio: true,
        profileImage: true,
        isVerified: true,
        isActive: true,
        lastActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<UserResponseDto> {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...updateProfileDto,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        dateOfBirth: true,
        location: true,
        politicalView: true,
        interests: true,
        background: true,
        bio: true,
        profileImage: true,
        isVerified: true,
        isActive: true,
        lastActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async deactivateAccount(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        isActive: false,
        updatedAt: new Date(),
      },
    });
  }

  async searchUsers(query: string, limit: number = 10, offset: number = 0): Promise<UserResponseDto[]> {
    const users = await this.prisma.user.findMany({
      where: {
        AND: [
          { isActive: true },
          {
            OR: [
              { firstName: { contains: query, mode: 'insensitive' } },
              { lastName: { contains: query, mode: 'insensitive' } },
              { username: { contains: query, mode: 'insensitive' } },
              { location: { contains: query, mode: 'insensitive' } },
            ],
          },
        ],
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        dateOfBirth: true,
        location: true,
        politicalView: true,
        interests: true,
        background: true,
        bio: true,
        profileImage: true,
        isVerified: true,
        isActive: true,
        lastActive: true,
        createdAt: true,
        updatedAt: true,
      },
      take: limit,
      skip: offset,
      orderBy: { lastActive: 'desc' },
    });

    return users;
  }

  async getUserStats(userId: string) {
    const [connections, activities, messages] = await Promise.all([
      this.prisma.connection.count({
        where: {
          OR: [
            { requesterId: userId, status: 'ACCEPTED' },
            { receiverId: userId, status: 'ACCEPTED' },
          ],
        },
      }),
      this.prisma.userActivity.count({
        where: { userId, isActive: true },
      }),
      this.prisma.message.count({
        where: {
          OR: [
            { senderId: userId },
            { receiverId: userId },
          ],
        },
      }),
    ]);

    return {
      connections,
      activities,
      messages,
    };
  }
}
