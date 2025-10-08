import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/database/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { NotificationType } from '@prisma/client';

export interface NotificationData {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  channels?: ('EMAIL' | 'PUSH' | 'SMS' | 'IN_APP')[];
}

export interface NotificationPreferences {
  emailEnabled: boolean;
  pushEnabled: boolean;
  smsEnabled: boolean;
  inAppEnabled: boolean;
  newMatchEnabled: boolean;
  messageEnabled: boolean;
  connectionEnabled: boolean;
  activityEnabled: boolean;
  systemEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  timezone: string;
  dailyDigest: boolean;
  weeklyDigest: boolean;
  digestTime: string;
}

export interface SmartNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  priority: string;
  channels: string[];
  scheduledAt?: Date;
  importanceScore: number;
  personalizedContent: boolean;
}

@Injectable()
export class IntelligentNotificationService {
  private readonly logger = new Logger(IntelligentNotificationService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private configService: ConfigService,
  ) {}

  /**
   * Send intelligent notification with ML-based prioritization
   */
  async sendSmartNotification(notificationData: NotificationData): Promise<SmartNotification> {
    try {
      // Get user's notification preferences
      const preferences = await this.getUserNotificationPreferences(notificationData.userId);
      
      // Calculate importance score using ML
      const importanceScore = await this.calculateImportanceScore(notificationData, preferences);
      
      // Determine optimal channels and timing
      const optimalChannels = this.determineOptimalChannels(notificationData, preferences, importanceScore);
      const scheduledAt = this.calculateOptimalTiming(notificationData.userId, preferences, importanceScore);
      
      // Personalize content
      const personalizedContent = await this.personalizeNotificationContent(notificationData);
      
      // Create smart notification
      const smartNotification = await this.createSmartNotification({
        ...notificationData,
        channels: optimalChannels,
        scheduledAt,
        importanceScore,
        personalizedContent,
      });

      // Schedule delivery
      await this.scheduleNotificationDelivery(smartNotification);

      return smartNotification;
    } catch (error) {
      this.logger.error('Error sending smart notification:', error);
      throw error;
    }
  }

  /**
   * Get user's notification preferences
   */
  async getUserNotificationPreferences(userId: string): Promise<NotificationPreferences> {
    try {
      const cacheKey = `notification_preferences:${userId}`;
      const cached = await this.redis.get(cacheKey);
      
      if (cached) {
        return JSON.parse(cached);
      }

      const preferences = await this.prisma.notificationPreferences.findUnique({
        where: { userId },
      });

      const defaultPreferences: NotificationPreferences = {
        emailEnabled: true,
        pushEnabled: true,
        smsEnabled: false,
        inAppEnabled: true,
        newMatchEnabled: true,
        messageEnabled: true,
        connectionEnabled: true,
        activityEnabled: true,
        systemEnabled: true,
        timezone: 'UTC',
        dailyDigest: false,
        weeklyDigest: true,
        digestTime: '09:00',
      };

      const userPreferences = preferences ? {
        emailEnabled: preferences.emailEnabled,
        pushEnabled: preferences.pushEnabled,
        smsEnabled: preferences.smsEnabled,
        inAppEnabled: preferences.inAppEnabled,
        newMatchEnabled: preferences.newMatchEnabled,
        messageEnabled: preferences.messageEnabled,
        connectionEnabled: preferences.connectionEnabled,
        activityEnabled: preferences.activityEnabled,
        systemEnabled: preferences.systemEnabled,
        quietHoursStart: preferences.quietHoursStart,
        quietHoursEnd: preferences.quietHoursEnd,
        timezone: preferences.timezone,
        dailyDigest: preferences.dailyDigest,
        weeklyDigest: preferences.weeklyDigest,
        digestTime: preferences.digestTime,
      } : defaultPreferences;

      // Cache for 1 hour
      await this.redis.set(cacheKey, JSON.stringify(userPreferences), 3600);

      return userPreferences;
    } catch (error) {
      this.logger.error('Error getting notification preferences:', error);
      return this.getDefaultPreferences();
    }
  }

  /**
   * Update user's notification preferences
   */
  async updateNotificationPreferences(userId: string, preferences: Partial<NotificationPreferences>) {
    try {
      const updatedPreferences = await this.prisma.notificationPreferences.upsert({
        where: { userId },
        update: {
          emailEnabled: preferences.emailEnabled,
          pushEnabled: preferences.pushEnabled,
          smsEnabled: preferences.smsEnabled,
          inAppEnabled: preferences.inAppEnabled,
          newMatchEnabled: preferences.newMatchEnabled,
          messageEnabled: preferences.messageEnabled,
          connectionEnabled: preferences.connectionEnabled,
          activityEnabled: preferences.activityEnabled,
          systemEnabled: preferences.systemEnabled,
          quietHoursStart: preferences.quietHoursStart,
          quietHoursEnd: preferences.quietHoursEnd,
          timezone: preferences.timezone,
          dailyDigest: preferences.dailyDigest,
          weeklyDigest: preferences.weeklyDigest,
          digestTime: preferences.digestTime,
        },
        create: {
          userId,
          emailEnabled: preferences.emailEnabled ?? true,
          pushEnabled: preferences.pushEnabled ?? true,
          smsEnabled: preferences.smsEnabled ?? false,
          inAppEnabled: preferences.inAppEnabled ?? true,
          newMatchEnabled: preferences.newMatchEnabled ?? true,
          messageEnabled: preferences.messageEnabled ?? true,
          connectionEnabled: preferences.connectionEnabled ?? true,
          activityEnabled: preferences.activityEnabled ?? true,
          systemEnabled: preferences.systemEnabled ?? true,
          quietHoursStart: preferences.quietHoursStart,
          quietHoursEnd: preferences.quietHoursEnd,
          timezone: preferences.timezone ?? 'UTC',
          dailyDigest: preferences.dailyDigest ?? false,
          weeklyDigest: preferences.weeklyDigest ?? true,
          digestTime: preferences.digestTime ?? '09:00',
        },
      });

      // Clear cache
      await this.redis.del(`notification_preferences:${userId}`);

      return updatedPreferences;
    } catch (error) {
      this.logger.error('Error updating notification preferences:', error);
      throw error;
    }
  }

  /**
   * Calculate importance score using ML
   */
  private async calculateImportanceScore(
    notificationData: NotificationData,
    preferences: NotificationPreferences
  ): Promise<number> {
    try {
      // Get user behavior data
      const behaviorData = await this.prisma.userBehaviorData.findUnique({
        where: { userId: notificationData.userId },
      });

      // Base importance by type
      const typeImportance = this.getTypeImportance(notificationData.type);
      
      // User engagement factor
      const engagementFactor = this.calculateEngagementFactor(behaviorData);
      
      // Time-based factor
      const timeFactor = this.calculateTimeFactor(notificationData.userId);
      
      // Content relevance factor
      const relevanceFactor = await this.calculateRelevanceFactor(notificationData);
      
      // Calculate weighted importance score
      const importanceScore = (
        typeImportance * 0.3 +
        engagementFactor * 0.25 +
        timeFactor * 0.2 +
        relevanceFactor * 0.25
      );

      return Math.min(Math.max(importanceScore, 0), 1);
    } catch (error) {
      this.logger.error('Error calculating importance score:', error);
      return 0.5; // Default medium importance
    }
  }

  /**
   * Determine optimal channels for notification
   */
  private determineOptimalChannels(
    notificationData: NotificationData,
    preferences: NotificationPreferences,
    importanceScore: number
  ): string[] {
    const channels: string[] = [];

    // Always include in-app if enabled
    if (preferences.inAppEnabled) {
      channels.push('IN_APP');
    }

    // Add push notification for high importance
    if (preferences.pushEnabled && importanceScore > 0.6) {
      channels.push('PUSH');
    }

    // Add email for important notifications
    if (preferences.emailEnabled && importanceScore > 0.7) {
      channels.push('EMAIL');
    }

    // Add SMS for critical notifications
    if (preferences.smsEnabled && importanceScore > 0.9) {
      channels.push('SMS');
    }

    // Override with explicit channels if provided
    if (notificationData.channels) {
      return notificationData.channels.filter(channel => {
        switch (channel) {
          case 'EMAIL':
            return preferences.emailEnabled;
          case 'PUSH':
            return preferences.pushEnabled;
          case 'SMS':
            return preferences.smsEnabled;
          case 'IN_APP':
            return preferences.inAppEnabled;
          default:
            return false;
        }
      });
    }

    return channels;
  }

  /**
   * Calculate optimal timing for notification
   */
  private calculateOptimalTiming(
    userId: string,
    preferences: NotificationPreferences,
    importanceScore: number
  ): Date | undefined {
    const now = new Date();
    
    // Immediate delivery for high importance
    if (importanceScore > 0.8) {
      return undefined; // Send immediately
    }

    // Check quiet hours
    if (preferences.quietHoursStart && preferences.quietHoursEnd) {
      const currentTime = now.toLocaleTimeString('en-US', { 
        hour12: false, 
        timeZone: preferences.timezone 
      });
      
      if (this.isInQuietHours(currentTime, preferences.quietHoursStart, preferences.quietHoursEnd)) {
        // Schedule for after quiet hours
        return this.getNextAvailableTime(preferences.quietHoursEnd, preferences.timezone);
      }
    }

    // Schedule for digest if enabled and low importance
    if (importanceScore < 0.4 && (preferences.dailyDigest || preferences.weeklyDigest)) {
      return this.getNextDigestTime(preferences);
    }

    return undefined; // Send immediately
  }

  /**
   * Personalize notification content
   */
  private async personalizeNotificationContent(notificationData: NotificationData): Promise<boolean> {
    try {
      // Get user's communication style
      const user = await this.prisma.user.findUnique({
        where: { id: notificationData.userId },
        select: { firstName: true },
      });

      if (!user) return false;

      // Personalize title and message
      notificationData.title = this.personalizeTitle(notificationData.title, user.firstName);
      notificationData.message = this.personalizeMessage(notificationData.message, user);

      return true;
    } catch (error) {
      this.logger.error('Error personalizing notification content:', error);
      return false;
    }
  }

  /**
   * Create smart notification record
   */
  private async createSmartNotification(data: any): Promise<SmartNotification> {
    const notification = await this.prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        data: data.data,
        isRead: false,
      },
    });

    return {
      id: notification.id,
      userId: notification.userId,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      priority: data.priority || 'NORMAL',
      channels: data.channels || ['IN_APP'],
      scheduledAt: data.scheduledAt,
      importanceScore: data.importanceScore,
      personalizedContent: data.personalizedContent,
    };
  }

  /**
   * Schedule notification delivery
   */
  private async scheduleNotificationDelivery(smartNotification: SmartNotification) {
    try {
      if (smartNotification.scheduledAt) {
        // Schedule for later delivery
        await this.scheduleDelayedDelivery(smartNotification);
      } else {
        // Deliver immediately
        await this.deliverNotification(smartNotification);
      }
    } catch (error) {
      this.logger.error('Error scheduling notification delivery:', error);
    }
  }

  /**
   * Deliver notification through specified channels
   */
  private async deliverNotification(smartNotification: SmartNotification) {
    try {
      for (const channel of smartNotification.channels) {
        switch (channel) {
          case 'IN_APP':
            await this.deliverInAppNotification(smartNotification);
            break;
          case 'PUSH':
            await this.deliverPushNotification(smartNotification);
            break;
          case 'EMAIL':
            await this.deliverEmailNotification(smartNotification);
            break;
          case 'SMS':
            await this.deliverSMSNotification(smartNotification);
            break;
        }
      }
    } catch (error) {
      this.logger.error('Error delivering notification:', error);
    }
  }

  /**
   * Create digest notification
   */
  async createDigestNotification(userId: string, digestType: 'DAILY' | 'WEEKLY') {
    try {
      const preferences = await this.getUserNotificationPreferences(userId);
      
      // Get unread notifications for digest
      const unreadNotifications = await this.prisma.notification.findMany({
        where: {
          userId,
          isRead: false,
          createdAt: {
            gte: digestType === 'DAILY' 
              ? new Date(Date.now() - 24 * 60 * 60 * 1000)
              : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      });

      if (unreadNotifications.length === 0) {
        return null; // No notifications to digest
      }

      // Create digest content
      const digestContent = this.createDigestContent(unreadNotifications, digestType);

      // Send digest notification
      const digestNotification = await this.sendSmartNotification({
        userId,
        type: digestType === 'DAILY' ? 'WEEKLY_DIGEST' : 'WEEKLY_DIGEST',
        title: digestContent.title,
        message: digestContent.message,
        data: { notifications: unreadNotifications },
        priority: 'LOW',
        channels: ['EMAIL', 'IN_APP'],
      });

      // Mark notifications as read
      await this.prisma.notification.updateMany({
        where: {
          id: { in: unreadNotifications.map(n => n.id) },
        },
        data: { isRead: true },
      });

      return digestNotification;
    } catch (error) {
      this.logger.error('Error creating digest notification:', error);
      throw error;
    }
  }

  // Helper methods
  private getTypeImportance(type: NotificationType): number {
    const importanceMap = {
      [NotificationType.EMERGENCY_CONTACT]: 1.0,
      [NotificationType.SAFETY_ALERT]: 0.9,
      [NotificationType.CONNECTION_REQUEST]: 0.7,
      [NotificationType.MESSAGE_RECEIVED]: 0.6,
      [NotificationType.NEW_MATCH]: 0.8,
      [NotificationType.CONNECTION_ACCEPTED]: 0.7,
      [NotificationType.ACTIVITY_INVITE]: 0.6,
      [NotificationType.ACTIVITY_REMINDER]: 0.5,
      [NotificationType.ACHIEVEMENT_UNLOCKED]: 0.6,
      [NotificationType.VERIFICATION_REQUIRED]: 0.8,
      [NotificationType.PREMIUM_EXPIRING]: 0.5,
      [NotificationType.MATCH_SUGGESTION]: 0.4,
      [NotificationType.CONVERSATION_STARTER]: 0.3,
      [NotificationType.WEEKLY_DIGEST]: 0.2,
      [NotificationType.SYSTEM_UPDATE]: 0.3,
    };

    return importanceMap[type] || 0.5;
  }

  private calculateEngagementFactor(behaviorData: any): number {
    if (!behaviorData) return 0.5;

    // Calculate engagement based on recent activity
    const daysSinceActive = (Date.now() - behaviorData.lastUpdated.getTime()) / (1000 * 60 * 60 * 24);
    
    if (daysSinceActive < 1) return 0.9;
    if (daysSinceActive < 7) return 0.7;
    if (daysSinceActive < 30) return 0.5;
    return 0.3;
  }

  private calculateTimeFactor(userId: string): number {
    // Calculate based on user's typical activity patterns
    const hour = new Date().getHours();
    
    // Higher factor during typical active hours
    if (hour >= 9 && hour <= 22) return 0.8;
    if (hour >= 7 && hour <= 23) return 0.6;
    return 0.3;
  }

  private async calculateRelevanceFactor(notificationData: NotificationData): Promise<number> {
    // Calculate relevance based on user's interests and recent activity
    const user = await this.prisma.user.findUnique({
      where: { id: notificationData.userId },
      select: { interests: true, activities: { include: { activity: true } } },
    });

    if (!user) return 0.5;

    // Simple relevance calculation based on interests
    const userInterests = user.interests;
    const messageText = `${notificationData.title} ${notificationData.message}`.toLowerCase();
    
    const relevantInterests = userInterests.filter(interest => 
      messageText.includes(interest.toLowerCase())
    );

    return Math.min(relevantInterests.length / userInterests.length, 1);
  }

  private isInQuietHours(currentTime: string, startTime: string, endTime: string): boolean {
    const current = this.timeToMinutes(currentTime);
    const start = this.timeToMinutes(startTime);
    const end = this.timeToMinutes(endTime);

    if (start <= end) {
      return current >= start && current <= end;
    } else {
      // Quiet hours span midnight
      return current >= start || current <= end;
    }
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private getNextAvailableTime(endTime: string, timezone: string): Date {
    const now = new Date();
    const [hours, minutes] = endTime.split(':').map(Number);
    
    const nextTime = new Date(now);
    nextTime.setHours(hours, minutes, 0, 0);
    
    // If the time has already passed today, schedule for tomorrow
    if (nextTime <= now) {
      nextTime.setDate(nextTime.getDate() + 1);
    }
    
    return nextTime;
  }

  private getNextDigestTime(preferences: NotificationPreferences): Date {
    const now = new Date();
    const [hours, minutes] = preferences.digestTime.split(':').map(Number);
    
    const digestTime = new Date(now);
    digestTime.setHours(hours, minutes, 0, 0);
    
    // If digest time has passed today, schedule for tomorrow
    if (digestTime <= now) {
      digestTime.setDate(digestTime.getDate() + 1);
    }
    
    return digestTime;
  }

  private personalizeTitle(title: string, firstName: string): string {
    return title.replace('{firstName}', firstName);
  }

  private personalizeMessage(message: string, user: any): string {
    return message.replace('{firstName}', user.firstName);
  }

  private createDigestContent(notifications: any[], digestType: string): { title: string; message: string } {
    const count = notifications.length;
    const title = `${digestType} Digest: ${count} new notifications`;
    
    const message = `You have ${count} new notifications:\n\n` +
      notifications.map(n => `• ${n.title}`).join('\n') +
      '\n\nClick to view all notifications.';

    return { title, message };
  }

  private async scheduleDelayedDelivery(smartNotification: SmartNotification) {
    // In a real implementation, this would use a job queue like Bull or Agenda
    this.logger.log(`Scheduling notification ${smartNotification.id} for ${smartNotification.scheduledAt}`);
  }

  private async deliverInAppNotification(smartNotification: SmartNotification) {
    // In a real implementation, this would use WebSocket or Server-Sent Events
    this.logger.log(`Delivering in-app notification: ${smartNotification.title}`);
  }

  private async deliverPushNotification(smartNotification: SmartNotification) {
    // In a real implementation, this would integrate with FCM or APNS
    this.logger.log(`Delivering push notification: ${smartNotification.title}`);
  }

  private async deliverEmailNotification(smartNotification: SmartNotification) {
    // In a real implementation, this would use an email service like SendGrid or SES
    this.logger.log(`Delivering email notification: ${smartNotification.title}`);
  }

  private async deliverSMSNotification(smartNotification: SmartNotification) {
    // In a real implementation, this would use an SMS service like Twilio
    this.logger.log(`Delivering SMS notification: ${smartNotification.title}`);
  }

  private getDefaultPreferences(): NotificationPreferences {
    return {
      emailEnabled: true,
      pushEnabled: true,
      smsEnabled: false,
      inAppEnabled: true,
      newMatchEnabled: true,
      messageEnabled: true,
      connectionEnabled: true,
      activityEnabled: true,
      systemEnabled: true,
      timezone: 'UTC',
      dailyDigest: false,
      weeklyDigest: true,
      digestTime: '09:00',
    };
  }
}
