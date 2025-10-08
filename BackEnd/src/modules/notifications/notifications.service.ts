import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationResponseDto } from './dto/notification-response.dto';
import { NotificationType } from '@prisma/client';

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  async createNotification(createDto: CreateNotificationDto): Promise<NotificationResponseDto> {
    const notification = await this.prisma.notification.create({
      data: createDto,
    });

    return this.formatNotificationResponse(notification);
  }

  async getNotifications(
    userId: string,
    limit: number = 20,
    offset: number = 0,
  ): Promise<NotificationResponseDto[]> {
    const notifications = await this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return notifications.map(notification => this.formatNotificationResponse(notification));
  }

  async getUnreadNotifications(userId: string): Promise<NotificationResponseDto[]> {
    const notifications = await this.prisma.notification.findMany({
      where: {
        userId,
        isRead: false,
      },
      orderBy: { createdAt: 'desc' },
    });

    return notifications.map(notification => this.formatNotificationResponse(notification));
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });
  }

  async markAsRead(notificationId: string, userId: string): Promise<void> {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.userId !== userId) {
      throw new NotFoundException('Notification not found');
    }

    await this.prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: { isRead: true },
    });
  }

  async deleteNotification(notificationId: string, userId: string): Promise<void> {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.userId !== userId) {
      throw new NotFoundException('Notification not found');
    }

    await this.prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  async deleteAllNotifications(userId: string): Promise<void> {
    await this.prisma.notification.deleteMany({
      where: { userId },
    });
  }

  async getNotificationStats(userId: string) {
    const [total, unread, byType] = await Promise.all([
      this.prisma.notification.count({
        where: { userId },
      }),
      this.prisma.notification.count({
        where: { userId, isRead: false },
      }),
      this.prisma.notification.groupBy({
        by: ['type'],
        where: { userId },
        _count: { type: true },
      }),
    ]);

    return {
      total,
      unread,
      byType: byType.reduce((acc, item) => {
        acc[item.type] = item._count.type;
        return acc;
      }, {} as Record<string, number>),
    };
  }

  // Helper methods for creating specific notification types
  async createNewMatchNotification(userId: string, matchUserId: string, matchScore: number): Promise<void> {
    await this.createNotification({
      userId,
      type: NotificationType.NEW_MATCH,
      title: 'New Match Found!',
      message: `You have a new potential match with a compatibility score of ${Math.round(matchScore * 100)}%`,
      data: { matchUserId, matchScore },
    });
  }

  async createMessageNotification(userId: string, senderId: string, messageId: string): Promise<void> {
    await this.createNotification({
      userId,
      type: NotificationType.MESSAGE_RECEIVED,
      title: 'New Message',
      message: 'You received a new message',
      data: { senderId, messageId },
    });
  }

  async createConnectionRequestNotification(userId: string, requesterId: string, connectionId: string): Promise<void> {
    await this.createNotification({
      userId,
      type: NotificationType.CONNECTION_REQUEST,
      title: 'New Connection Request',
      message: 'Someone wants to connect with you',
      data: { requesterId, connectionId },
    });
  }

  async createConnectionAcceptedNotification(userId: string, accepterId: string, connectionId: string): Promise<void> {
    await this.createNotification({
      userId,
      type: NotificationType.CONNECTION_ACCEPTED,
      title: 'Connection Accepted',
      message: 'Your connection request was accepted',
      data: { accepterId, connectionId },
    });
  }

  async createSystemNotification(userId: string, title: string, message: string, data?: any): Promise<void> {
    await this.createNotification({
      userId,
      type: NotificationType.SYSTEM_UPDATE,
      title,
      message,
      data,
    });
  }

  private formatNotificationResponse(notification: any): NotificationResponseDto {
    return {
      id: notification.id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      data: notification.data,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
    };
  }
}
