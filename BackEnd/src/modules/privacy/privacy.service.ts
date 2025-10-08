import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { RedisService } from '../../common/redis/redis.service';

export interface PrivacySettingsData {
  profileVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  locationVisibility: 'EXACT' | 'APPROXIMATE' | 'HIDDEN';
  activityVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  showAge: boolean;
  showLocation: boolean;
  showPoliticalView: boolean;
  showInterests: boolean;
  allowMessages: boolean;
  allowConnectionRequests: boolean;
  allowActivityInvites: boolean;
  dataPortability: boolean;
  rightToBeForgotten: boolean;
  analyticsOptIn: boolean;
  anonymousMode: boolean;
  anonymousDuration?: number;
}

export interface BlockedUserData {
  blockedUserId: string;
  reason?: string;
}

export interface MutedUserData {
  mutedUserId: string;
  muteType: 'MESSAGES' | 'NOTIFICATIONS' | 'ALL';
  expiresAt?: Date;
}

export interface DataExportRequest {
  format: 'JSON' | 'PDF' | 'CSV';
  includeMessages: boolean;
  includeActivities: boolean;
  includeConnections: boolean;
  includeAnalytics: boolean;
}

@Injectable()
export class PrivacyService {
  private readonly logger = new Logger(PrivacyService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  /**
   * Get user's privacy settings
   */
  async getPrivacySettings(userId: string) {
    try {
      const settings = await this.prisma.privacySettings.findUnique({
        where: { userId },
      });

      if (!settings) {
        // Create default privacy settings
        return await this.createDefaultPrivacySettings(userId);
      }

      return settings;
    } catch (error) {
      this.logger.error('Error getting privacy settings:', error);
      throw error;
    }
  }

  /**
   * Update user's privacy settings
   */
  async updatePrivacySettings(userId: string, settingsData: PrivacySettingsData) {
    try {
      const settings = await this.prisma.privacySettings.upsert({
        where: { userId },
        update: {
          profileVisibility: settingsData.profileVisibility,
          locationVisibility: settingsData.locationVisibility,
          activityVisibility: settingsData.activityVisibility,
          showAge: settingsData.showAge,
          showLocation: settingsData.showLocation,
          showPoliticalView: settingsData.showPoliticalView,
          showInterests: settingsData.showInterests,
          allowMessages: settingsData.allowMessages,
          allowConnectionRequests: settingsData.allowConnectionRequests,
          allowActivityInvites: settingsData.allowActivityInvites,
          dataPortability: settingsData.dataPortability,
          rightToBeForgotten: settingsData.rightToBeForgotten,
          analyticsOptIn: settingsData.analyticsOptIn,
          anonymousMode: settingsData.anonymousMode,
          anonymousDuration: settingsData.anonymousDuration,
        },
        create: {
          userId,
          profileVisibility: settingsData.profileVisibility,
          locationVisibility: settingsData.locationVisibility,
          activityVisibility: settingsData.activityVisibility,
          showAge: settingsData.showAge,
          showLocation: settingsData.showLocation,
          showPoliticalView: settingsData.showPoliticalView,
          showInterests: settingsData.showInterests,
          allowMessages: settingsData.allowMessages,
          allowConnectionRequests: settingsData.allowConnectionRequests,
          allowActivityInvites: settingsData.allowActivityInvites,
          dataPortability: settingsData.dataPortability,
          rightToBeForgotten: settingsData.rightToBeForgotten,
          analyticsOptIn: settingsData.analyticsOptIn,
          anonymousMode: settingsData.anonymousMode,
          anonymousDuration: settingsData.anonymousDuration,
        },
      });

      // Clear privacy-related caches
      await this.clearPrivacyCaches(userId);

      return settings;
    } catch (error) {
      this.logger.error('Error updating privacy settings:', error);
      throw error;
    }
  }

  /**
   * Create default privacy settings
   */
  private async createDefaultPrivacySettings(userId: string) {
    const defaultSettings = {
      userId,
      profileVisibility: 'PUBLIC',
      locationVisibility: 'APPROXIMATE',
      activityVisibility: 'PUBLIC',
      showAge: true,
      showLocation: true,
      showPoliticalView: true,
      showInterests: true,
      allowMessages: true,
      allowConnectionRequests: true,
      allowActivityInvites: true,
      dataPortability: true,
      rightToBeForgotten: true,
      analyticsOptIn: true,
      anonymousMode: false,
    };

    return await this.prisma.privacySettings.create({
      data: defaultSettings,
    });
  }

  /**
   * Block a user
   */
  async blockUser(userId: string, blockData: BlockedUserData) {
    try {
      // Check if user is already blocked
      const existingBlock = await this.prisma.blockedUser.findUnique({
        where: {
          blockerId_blockedId: {
            blockerId: userId,
            blockedId: blockData.blockedUserId,
          },
        },
      });

      if (existingBlock) {
        throw new Error('User is already blocked');
      }

      const blockedUser = await this.prisma.blockedUser.create({
        data: {
          blockerId: userId,
          blockedId: blockData.blockedUserId,
          reason: blockData.reason,
        },
      });

      // Clear relevant caches
      await this.clearUserCaches(userId, blockData.blockedUserId);

      return blockedUser;
    } catch (error) {
      this.logger.error('Error blocking user:', error);
      throw error;
    }
  }

  /**
   * Unblock a user
   */
  async unblockUser(userId: string, blockedUserId: string) {
    try {
      const blockedUser = await this.prisma.blockedUser.findUnique({
        where: {
          blockerId_blockedId: {
            blockerId: userId,
            blockedId: blockedUserId,
          },
        },
      });

      if (!blockedUser) {
        throw new NotFoundException('User is not blocked');
      }

      await this.prisma.blockedUser.delete({
        where: {
          blockerId_blockedId: {
            blockerId: userId,
            blockedId: blockedUserId,
          },
        },
      });

      // Clear relevant caches
      await this.clearUserCaches(userId, blockedUserId);

      return { message: 'User unblocked successfully' };
    } catch (error) {
      this.logger.error('Error unblocking user:', error);
      throw error;
    }
  }

  /**
   * Get blocked users
   */
  async getBlockedUsers(userId: string) {
    try {
      const blockedUsers = await this.prisma.blockedUser.findMany({
        where: { blockerId: userId },
        include: {
          blocked: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              profileImage: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return blockedUsers;
    } catch (error) {
      this.logger.error('Error getting blocked users:', error);
      throw error;
    }
  }

  /**
   * Mute a user
   */
  async muteUser(userId: string, muteData: MutedUserData) {
    try {
      // Check if user is already muted
      const existingMute = await this.prisma.mutedUser.findUnique({
        where: {
          muterId_mutedId: {
            muterId: userId,
            mutedId: muteData.mutedUserId,
          },
        },
      });

      if (existingMute) {
        throw new Error('User is already muted');
      }

      const mutedUser = await this.prisma.mutedUser.create({
        data: {
          muterId: userId,
          mutedId: muteData.mutedUserId,
          muteType: muteData.muteType,
          expiresAt: muteData.expiresAt,
        },
      });

      // Clear relevant caches
      await this.clearUserCaches(userId, muteData.mutedUserId);

      return mutedUser;
    } catch (error) {
      this.logger.error('Error muting user:', error);
      throw error;
    }
  }

  /**
   * Unmute a user
   */
  async unmuteUser(userId: string, mutedUserId: string) {
    try {
      const mutedUser = await this.prisma.mutedUser.findUnique({
        where: {
          muterId_mutedId: {
            muterId: userId,
            mutedId: mutedUserId,
          },
        },
      });

      if (!mutedUser) {
        throw new NotFoundException('User is not muted');
      }

      await this.prisma.mutedUser.delete({
        where: {
          muterId_mutedId: {
            muterId: userId,
            mutedId: mutedUserId,
          },
        },
      });

      // Clear relevant caches
      await this.clearUserCaches(userId, mutedUserId);

      return { message: 'User unmuted successfully' };
    } catch (error) {
      this.logger.error('Error unmuting user:', error);
      throw error;
    }
  }

  /**
   * Get muted users
   */
  async getMutedUsers(userId: string) {
    try {
      const mutedUsers = await this.prisma.mutedUser.findMany({
        where: { muterId: userId },
        include: {
          muted: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              profileImage: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return mutedUsers;
    } catch (error) {
      this.logger.error('Error getting muted users:', error);
      throw error;
    }
  }

  /**
   * Enable anonymous mode
   */
  async enableAnonymousMode(userId: string, duration?: number) {
    try {
      const settings = await this.prisma.privacySettings.findUnique({
        where: { userId },
      });

      if (!settings) {
        throw new NotFoundException('Privacy settings not found');
      }

      const updatedSettings = await this.prisma.privacySettings.update({
        where: { userId },
        data: {
          anonymousMode: true,
          anonymousDuration: duration,
        },
      });

      // Schedule automatic disable if duration is specified
      if (duration) {
        this.scheduleAnonymousModeDisable(userId, duration);
      }

      return updatedSettings;
    } catch (error) {
      this.logger.error('Error enabling anonymous mode:', error);
      throw error;
    }
  }

  /**
   * Disable anonymous mode
   */
  async disableAnonymousMode(userId: string) {
    try {
      const settings = await this.prisma.privacySettings.findUnique({
        where: { userId },
      });

      if (!settings) {
        throw new NotFoundException('Privacy settings not found');
      }

      const updatedSettings = await this.prisma.privacySettings.update({
        where: { userId },
        data: {
          anonymousMode: false,
          anonymousDuration: null,
        },
      });

      return updatedSettings;
    } catch (error) {
      this.logger.error('Error disabling anonymous mode:', error);
      throw error;
    }
  }

  /**
   * Export user data
   */
  async exportUserData(userId: string, exportRequest: DataExportRequest) {
    try {
      // Get user data based on export request
      const userData = await this.collectUserData(userId, exportRequest);

      // Generate export file based on format
      const exportFile = await this.generateExportFile(userData, exportRequest.format);

      return {
        downloadUrl: exportFile.url,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        format: exportRequest.format,
        size: exportFile.size,
      };
    } catch (error) {
      this.logger.error('Error exporting user data:', error);
      throw error;
    }
  }

  /**
   * Delete user account (Right to be forgotten)
   */
  async deleteUserAccount(userId: string, confirmationToken: string) {
    try {
      // Verify confirmation token
      const isValidToken = await this.verifyDeletionToken(userId, confirmationToken);
      if (!isValidToken) {
        throw new Error('Invalid confirmation token');
      }

      // Delete user data (Prisma will handle cascading deletes)
      await this.prisma.user.delete({
        where: { id: userId },
      });

      // Clear all caches
      await this.clearAllUserCaches(userId);

      return { message: 'Account deleted successfully' };
    } catch (error) {
      this.logger.error('Error deleting user account:', error);
      throw error;
    }
  }

  /**
   * Check if user is blocked
   */
  async isUserBlocked(userId: string, otherUserId: string): Promise<boolean> {
    try {
      const block = await this.prisma.blockedUser.findUnique({
        where: {
          blockerId_blockedId: {
            blockerId: userId,
            blockedId: otherUserId,
          },
        },
      });

      return !!block;
    } catch (error) {
      this.logger.error('Error checking if user is blocked:', error);
      return false;
    }
  }

  /**
   * Check if user is muted
   */
  async isUserMuted(userId: string, otherUserId: string): Promise<boolean> {
    try {
      const mute = await this.prisma.mutedUser.findUnique({
        where: {
          muterId_mutedId: {
            muterId: userId,
            mutedId: otherUserId,
          },
        },
      });

      return !!mute;
    } catch (error) {
      this.logger.error('Error checking if user is muted:', error);
      return false;
    }
  }

  /**
   * Get user's visibility settings for another user
   */
  async getUserVisibility(userId: string, viewerId: string) {
    try {
      const settings = await this.prisma.privacySettings.findUnique({
        where: { userId },
      });

      if (!settings) {
        return this.getDefaultVisibility();
      }

      // Check if viewer is blocked
      const isBlocked = await this.isUserBlocked(userId, viewerId);
      if (isBlocked) {
        return this.getBlockedVisibility();
      }

      // Check if user is in anonymous mode
      if (settings.anonymousMode) {
        return this.getAnonymousVisibility();
      }

      // Return visibility based on settings
      return {
        profileVisible: settings.profileVisibility === 'PUBLIC',
        locationVisible: settings.showLocation && settings.locationVisibility !== 'HIDDEN',
        ageVisible: settings.showAge,
        politicalViewVisible: settings.showPoliticalView,
        interestsVisible: settings.showInterests,
        activitiesVisible: settings.activityVisibility === 'PUBLIC',
        canSendMessages: settings.allowMessages,
        canSendConnectionRequests: settings.allowConnectionRequests,
        canSendActivityInvites: settings.allowActivityInvites,
      };
    } catch (error) {
      this.logger.error('Error getting user visibility:', error);
      return this.getDefaultVisibility();
    }
  }

  // Helper methods
  private async clearPrivacyCaches(userId: string) {
    const patterns = [
      `privacy_settings:${userId}`,
      `user_visibility:${userId}:*`,
      `blocked_users:${userId}`,
      `muted_users:${userId}`,
    ];

    for (const pattern of patterns) {
      await this.redis.del(pattern);
    }
  }

  private async clearUserCaches(userId: string, otherUserId: string) {
    const patterns = [
      `user_visibility:${userId}:${otherUserId}`,
      `user_visibility:${otherUserId}:${userId}`,
      `blocked_users:${userId}`,
      `muted_users:${userId}`,
    ];

    for (const pattern of patterns) {
      await this.redis.del(pattern);
    }
  }

  private async clearAllUserCaches(userId: string) {
    // Clear all caches related to the user
    const patterns = [
      `user:${userId}`,
      `privacy_settings:${userId}`,
      `user_visibility:${userId}:*`,
      `blocked_users:${userId}`,
      `muted_users:${userId}`,
    ];

    for (const pattern of patterns) {
      await this.redis.del(pattern);
    }
  }

  private scheduleAnonymousModeDisable(userId: string, duration: number) {
    setTimeout(async () => {
      try {
        await this.disableAnonymousMode(userId);
      } catch (error) {
        this.logger.error('Error in scheduled anonymous mode disable:', error);
      }
    }, duration * 60 * 1000); // Convert minutes to milliseconds
  }

  private async collectUserData(userId: string, exportRequest: DataExportRequest) {
    const userData: any = {};

    // Always include basic profile data
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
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
        createdAt: true,
        updatedAt: true,
      },
    });

    userData.profile = user;

    // Include messages if requested
    if (exportRequest.includeMessages) {
      const messages = await this.prisma.message.findMany({
        where: {
          OR: [
            { senderId: userId },
            { receiverId: userId },
          ],
        },
        include: {
          sender: { select: { id: true, username: true } },
          receiver: { select: { id: true, username: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      userData.messages = messages;
    }

    // Include activities if requested
    if (exportRequest.includeActivities) {
      const activities = await this.prisma.userActivity.findMany({
        where: { userId },
        include: {
          activity: true,
        },
      });
      userData.activities = activities;
    }

    // Include connections if requested
    if (exportRequest.includeConnections) {
      const connections = await this.prisma.connection.findMany({
        where: {
          OR: [
            { requesterId: userId },
            { receiverId: userId },
          ],
        },
        include: {
          requester: { select: { id: true, username: true, firstName: true, lastName: true } },
          receiver: { select: { id: true, username: true, firstName: true, lastName: true } },
        },
      });
      userData.connections = connections;
    }

    // Include analytics if requested
    if (exportRequest.includeAnalytics) {
      const analytics = await this.prisma.userBehaviorData.findUnique({
        where: { userId },
      });
      userData.analytics = analytics;
    }

    return userData;
  }

  private async generateExportFile(userData: any, format: string) {
    // In a real implementation, this would generate actual files
    // For now, return a mock response
    return {
      url: `https://exports.example.com/user-data-${Date.now()}.${format.toLowerCase()}`,
      size: JSON.stringify(userData).length,
    };
  }

  private async verifyDeletionToken(userId: string, token: string): Promise<boolean> {
    // In a real implementation, this would verify a secure token
    return token === 'CONFIRM_DELETE';
  }

  private getDefaultVisibility() {
    return {
      profileVisible: true,
      locationVisible: true,
      ageVisible: true,
      politicalViewVisible: true,
      interestsVisible: true,
      activitiesVisible: true,
      canSendMessages: true,
      canSendConnectionRequests: true,
      canSendActivityInvites: true,
    };
  }

  private getBlockedVisibility() {
    return {
      profileVisible: false,
      locationVisible: false,
      ageVisible: false,
      politicalViewVisible: false,
      interestsVisible: false,
      activitiesVisible: false,
      canSendMessages: false,
      canSendConnectionRequests: false,
      canSendActivityInvites: false,
    };
  }

  private getAnonymousVisibility() {
    return {
      profileVisible: false,
      locationVisible: false,
      ageVisible: false,
      politicalViewVisible: false,
      interestsVisible: false,
      activitiesVisible: false,
      canSendMessages: false,
      canSendConnectionRequests: false,
      canSendActivityInvites: false,
    };
  }
}
