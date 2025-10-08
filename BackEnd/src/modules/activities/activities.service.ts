import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { CreateActivityDto } from './dto/create-activity.dto';
import { UpdateActivityDto } from './dto/update-activity.dto';
import { JoinActivityDto } from './dto/join-activity.dto';
import { ActivityResponseDto } from './dto/activity-response.dto';

@Injectable()
export class ActivitiesService {
  constructor(private prisma: PrismaService) {}

  async createActivity(userId: string, createDto: CreateActivityDto): Promise<ActivityResponseDto> {
    const activity = await this.prisma.activity.create({
      data: {
        ...createDto,
        createdBy: userId,
      },
      include: {
        userActivities: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                profileImage: true,
                isVerified: true,
              },
            },
          },
        },
      },
    });

    // Auto-join the creator
    await this.joinActivity(userId, activity.id);

    return this.formatActivityResponse(activity);
  }

  async getActivities(
    type?: string,
    location?: string,
    limit: number = 20,
    offset: number = 0,
  ): Promise<ActivityResponseDto[]> {
    const where: any = { isPublic: true };

    if (type) {
      where.type = type;
    }

    if (location) {
      where.location = {
        contains: location,
        mode: 'insensitive',
      };
    }

    const activities = await this.prisma.activity.findMany({
      where,
      include: {
        userActivities: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                profileImage: true,
                isVerified: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return activities.map(activity => this.formatActivityResponse(activity));
  }

  async getActivityById(id: string): Promise<ActivityResponseDto> {
    const activity = await this.prisma.activity.findUnique({
      where: { id },
      include: {
        userActivities: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                profileImage: true,
                isVerified: true,
              },
            },
          },
        },
      },
    });

    if (!activity) {
      throw new NotFoundException('Activity not found');
    }

    return this.formatActivityResponse(activity);
  }

  async updateActivity(userId: string, id: string, updateDto: UpdateActivityDto): Promise<ActivityResponseDto> {
    const activity = await this.prisma.activity.findUnique({
      where: { id },
    });

    if (!activity) {
      throw new NotFoundException('Activity not found');
    }

    if (activity.createdBy !== userId) {
      throw new ForbiddenException('You can only update activities you created');
    }

    const updatedActivity = await this.prisma.activity.update({
      where: { id },
      data: updateDto,
      include: {
        userActivities: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                profileImage: true,
                isVerified: true,
              },
            },
          },
        },
      },
    });

    return this.formatActivityResponse(updatedActivity);
  }

  async deleteActivity(userId: string, id: string): Promise<void> {
    const activity = await this.prisma.activity.findUnique({
      where: { id },
    });

    if (!activity) {
      throw new NotFoundException('Activity not found');
    }

    if (activity.createdBy !== userId) {
      throw new ForbiddenException('You can only delete activities you created');
    }

    await this.prisma.activity.delete({
      where: { id },
    });
  }

  async joinActivity(userId: string, activityId: string): Promise<void> {
    // Check if activity exists
    const activity = await this.prisma.activity.findUnique({
      where: { id: activityId },
    });

    if (!activity) {
      throw new NotFoundException('Activity not found');
    }

    // Check if user is already joined
    const existingJoin = await this.prisma.userActivity.findUnique({
      where: {
        userId_activityId: {
          userId,
          activityId,
        },
      },
    });

    if (existingJoin) {
      if (existingJoin.isActive) {
        throw new ForbiddenException('You are already part of this activity');
      } else {
        // Reactivate the join
        await this.prisma.userActivity.update({
          where: {
            userId_activityId: {
              userId,
              activityId,
            },
          },
          data: { isActive: true },
        });
        return;
      }
    }

    // Create new join
    await this.prisma.userActivity.create({
      data: {
        userId,
        activityId,
        isActive: true,
      },
    });
  }

  async leaveActivity(userId: string, activityId: string): Promise<void> {
    const userActivity = await this.prisma.userActivity.findUnique({
      where: {
        userId_activityId: {
          userId,
          activityId,
        },
      },
    });

    if (!userActivity) {
      throw new NotFoundException('You are not part of this activity');
    }

    await this.prisma.userActivity.update({
      where: {
        userId_activityId: {
          userId,
          activityId,
        },
      },
      data: { isActive: false },
    });
  }

  async getUserActivities(userId: string, limit: number = 20, offset: number = 0): Promise<ActivityResponseDto[]> {
    const userActivities = await this.prisma.userActivity.findMany({
      where: {
        userId,
        isActive: true,
      },
      include: {
        activity: {
          include: {
            userActivities: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    firstName: true,
                    lastName: true,
                    profileImage: true,
                    isVerified: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return userActivities.map(ua => this.formatActivityResponse(ua.activity));
  }

  async getActivityParticipants(activityId: string): Promise<any[]> {
    const userActivities = await this.prisma.userActivity.findMany({
      where: {
        activityId,
        isActive: true,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            profileImage: true,
            isVerified: true,
            location: true,
            interests: true,
          },
        },
      },
      orderBy: { joinedAt: 'asc' },
    });

    return userActivities.map(ua => ({
      ...ua.user,
      joinedAt: ua.joinedAt,
    }));
  }

  async searchActivities(
    query: string,
    type?: string,
    location?: string,
    limit: number = 20,
    offset: number = 0,
  ): Promise<ActivityResponseDto[]> {
    const where: any = {
      isPublic: true,
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ],
    };

    if (type) {
      where.type = type;
    }

    if (location) {
      where.location = {
        contains: location,
        mode: 'insensitive',
      };
    }

    const activities = await this.prisma.activity.findMany({
      where,
      include: {
        userActivities: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                profileImage: true,
                isVerified: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return activities.map(activity => this.formatActivityResponse(activity));
  }

  private formatActivityResponse(activity: any): ActivityResponseDto {
    return {
      id: activity.id,
      name: activity.name,
      description: activity.description,
      type: activity.type,
      location: activity.location,
      date: activity.date,
      isPublic: activity.isPublic,
      createdBy: activity.createdBy,
      participants: activity.userActivities
        .filter((ua: any) => ua.isActive)
        .map((ua: any) => ua.user),
      participantCount: activity.userActivities.filter((ua: any) => ua.isActive).length,
      createdAt: activity.createdAt,
      updatedAt: activity.updatedAt,
    };
  }
}
