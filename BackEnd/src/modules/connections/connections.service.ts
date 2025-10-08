import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { CreateConnectionDto } from './dto/create-connection.dto';
import { UpdateConnectionDto } from './dto/update-connection.dto';
import { ConnectionResponseDto } from './dto/connection-response.dto';
import { ConnectionStatus } from '@prisma/client';

@Injectable()
export class ConnectionsService {
  constructor(private prisma: PrismaService) {}

  async createConnection(userId: string, createDto: CreateConnectionDto): Promise<ConnectionResponseDto> {
    const { receiverId, message } = createDto;

    // Check if receiver exists
    const receiver = await this.prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      throw new NotFoundException('User not found');
    }

    if (receiver.id === userId) {
      throw new ConflictException('Cannot connect with yourself');
    }

    // Check if connection already exists
    const existingConnection = await this.prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId: userId, receiverId },
          { requesterId: receiverId, receiverId: userId },
        ],
      },
    });

    if (existingConnection) {
      throw new ConflictException('Connection already exists');
    }

    const connection = await this.prisma.connection.create({
      data: {
        requesterId: userId,
        receiverId,
        message,
        status: ConnectionStatus.PENDING,
      },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            profileImage: true,
            isVerified: true,
          },
        },
        receiver: {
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
    });

    return this.formatConnectionResponse(connection);
  }

  async getConnections(
    userId: string,
    status?: ConnectionStatus,
    limit: number = 20,
    offset: number = 0,
  ): Promise<ConnectionResponseDto[]> {
    const where: any = {
      OR: [
        { requesterId: userId },
        { receiverId: userId },
      ],
    };

    if (status) {
      where.status = status;
    }

    const connections = await this.prisma.connection.findMany({
      where,
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            profileImage: true,
            isVerified: true,
          },
        },
        receiver: {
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
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return connections.map(connection => this.formatConnectionResponse(connection));
  }

  async getConnectionById(userId: string, connectionId: string): Promise<ConnectionResponseDto> {
    const connection = await this.prisma.connection.findUnique({
      where: { id: connectionId },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            profileImage: true,
            isVerified: true,
          },
        },
        receiver: {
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
    });

    if (!connection) {
      throw new NotFoundException('Connection not found');
    }

    // Check if user is part of this connection
    if (connection.requesterId !== userId && connection.receiverId !== userId) {
      throw new ForbiddenException('You are not part of this connection');
    }

    return this.formatConnectionResponse(connection);
  }

  async updateConnection(
    userId: string,
    connectionId: string,
    updateDto: UpdateConnectionDto,
  ): Promise<ConnectionResponseDto> {
    const connection = await this.prisma.connection.findUnique({
      where: { id: connectionId },
    });

    if (!connection) {
      throw new NotFoundException('Connection not found');
    }

    // Check if user is the receiver (only receiver can accept/decline)
    if (connection.receiverId !== userId) {
      throw new ForbiddenException('Only the receiver can update connection status');
    }

    const updatedConnection = await this.prisma.connection.update({
      where: { id: connectionId },
      data: updateDto,
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            profileImage: true,
            isVerified: true,
          },
        },
        receiver: {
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
    });

    return this.formatConnectionResponse(updatedConnection);
  }

  async deleteConnection(userId: string, connectionId: string): Promise<void> {
    const connection = await this.prisma.connection.findUnique({
      where: { id: connectionId },
    });

    if (!connection) {
      throw new NotFoundException('Connection not found');
    }

    // Check if user is part of this connection
    if (connection.requesterId !== userId && connection.receiverId !== userId) {
      throw new ForbiddenException('You are not part of this connection');
    }

    await this.prisma.connection.delete({
      where: { id: connectionId },
    });
  }

  async getConnectionStats(userId: string) {
    const [totalConnections, acceptedConnections, pendingSent, pendingReceived] = await Promise.all([
      this.prisma.connection.count({
        where: {
          OR: [
            { requesterId: userId },
            { receiverId: userId },
          ],
        },
      }),
      this.prisma.connection.count({
        where: {
          OR: [
            { requesterId: userId, status: ConnectionStatus.ACCEPTED },
            { receiverId: userId, status: ConnectionStatus.ACCEPTED },
          ],
        },
      }),
      this.prisma.connection.count({
        where: {
          requesterId: userId,
          status: ConnectionStatus.PENDING,
        },
      }),
      this.prisma.connection.count({
        where: {
          receiverId: userId,
          status: ConnectionStatus.PENDING,
        },
      }),
    ]);

    return {
      totalConnections,
      acceptedConnections,
      pendingSent,
      pendingReceived,
    };
  }

  async getMutualConnections(userId: string, otherUserId: string): Promise<any[]> {
    // Get connections for both users
    const [userConnections, otherUserConnections] = await Promise.all([
      this.prisma.connection.findMany({
        where: {
          OR: [
            { requesterId: userId, status: ConnectionStatus.ACCEPTED },
            { receiverId: userId, status: ConnectionStatus.ACCEPTED },
          ],
        },
        include: {
          requester: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              profileImage: true,
              isVerified: true,
            },
          },
          receiver: {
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
      }),
      this.prisma.connection.findMany({
        where: {
          OR: [
            { requesterId: otherUserId, status: ConnectionStatus.ACCEPTED },
            { receiverId: otherUserId, status: ConnectionStatus.ACCEPTED },
          ],
        },
        include: {
          requester: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              profileImage: true,
              isVerified: true,
            },
          },
          receiver: {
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
      }),
    ]);

    // Find mutual connections
    const userConnectionIds = new Set(
      userConnections.map(conn => 
        conn.requesterId === userId ? conn.receiverId : conn.requesterId
      )
    );

    const mutualConnections = otherUserConnections
      .map(conn => conn.requesterId === otherUserId ? conn.receiver : conn.requester)
      .filter(user => userConnectionIds.has(user.id));

    return mutualConnections;
  }

  private formatConnectionResponse(connection: any): ConnectionResponseDto {
    return {
      id: connection.id,
      requester: connection.requester,
      receiver: connection.receiver,
      status: connection.status,
      message: connection.message,
      createdAt: connection.createdAt,
      updatedAt: connection.updatedAt,
    };
  }
}
