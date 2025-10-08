import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../../common/database/prisma.service';
import { UserSearchDto, UserActionDto, BulkUserActionDto } from '../dto/admin.dto';
import { AdminActionType, AuditLogLevel } from '@prisma/client';

@Injectable()
export class UserManagementService {
  constructor(private prisma: PrismaService) {}

  async searchUsers(searchDto: UserSearchDto) {
    const {
      query,
      role,
      status,
      location,
      politicalView,
      dateFrom,
      dateTo,
      page = 1,
      limit = 20,
    } = searchDto;

    const skip = (page - 1) * limit;
    const where: any = {};

    // Build search conditions
    if (query) {
      where.OR = [
        { email: { contains: query, mode: 'insensitive' } },
        { username: { contains: query, mode: 'insensitive' } },
        { firstName: { contains: query, mode: 'insensitive' } },
        { lastName: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (role) {
      where.role = role;
    }

    if (status === 'active') {
      where.isActive = true;
    } else if (status === 'inactive') {
      where.isActive = false;
    }

    if (location) {
      where.location = { contains: location, mode: 'insensitive' };
    }

    if (politicalView) {
      where.politicalView = politicalView;
    }

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) {
        where.createdAt.gte = new Date(dateFrom);
      }
      if (dateTo) {
        where.createdAt.lte = new Date(dateTo);
      }
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          matchingProfile: true,
          reputation: true,
          identityVerification: true,
          backgroundCheck: true,
          privacySettings: true,
          level: true,
          _count: {
            select: {
              connections: true,
              connectedTo: true,
              activityParticipants: true,
              communityPosts: true,
              supportTickets: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        matchingProfile: true,
        behaviorData: true,
        identityVerification: true,
        backgroundCheck: true,
        reputation: true,
        trustedContacts: true,
        safetyCheckIns: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        privacySettings: true,
        blockedUsers: {
          include: {
            blocked: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        mutedUsers: {
          include: {
            muted: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        notificationPreferences: true,
        level: true,
        achievements: {
          include: {
            achievement: true,
          },
        },
        referrals: {
          include: {
            referred: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        referredBy: {
          include: {
            referrer: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        successStories: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        communityPosts: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        supportTickets: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        userReportsAsReporter: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        userReportsAsReported: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: {
            connections: true,
            connectedTo: true,
            activityParticipants: true,
            communityPosts: true,
            postLikes: true,
            postComments: true,
            hostedEvents: true,
            eventAttendances: true,
            sentVoiceMessages: true,
            receivedVoiceMessages: true,
            initiatedCalls: true,
            participatedCalls: true,
            sentimentAnalysis: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async performUserAction(userId: string, actionDto: UserActionDto, adminId: string) {
    const { action, reason, duration } = actionDto;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    let result: any = {};

    switch (action) {
      case 'suspend':
        const suspendUntil = duration ? new Date(Date.now() + parseInt(duration) * 24 * 60 * 60 * 1000) : null;
        await this.prisma.user.update({
          where: { id: userId },
          data: { isActive: false },
        });
        result = { message: 'User suspended successfully', suspendedUntil: suspendUntil };
        await this.logAuditEvent(adminId, AdminActionType.USER_SUSPENDED, 'user', userId, {
          reason,
          duration,
          suspendedUntil: suspendUntil,
        });
        break;

      case 'unsuspend':
        await this.prisma.user.update({
          where: { id: userId },
          data: { isActive: true },
        });
        result = { message: 'User unsuspended successfully' };
        await this.logAuditEvent(adminId, AdminActionType.USER_UNSUSPENDED, 'user', userId, {
          reason,
        });
        break;

      case 'ban':
        await this.prisma.user.update({
          where: { id: userId },
          data: { isActive: false, role: 'USER' }, // Reset role to USER
        });
        result = { message: 'User banned successfully' };
        await this.logAuditEvent(adminId, AdminActionType.USER_BANNED, 'user', userId, {
          reason,
        });
        break;

      case 'delete':
        // Soft delete by deactivating
        await this.prisma.user.update({
          where: { id: userId },
          data: { isActive: false },
        });
        result = { message: 'User account deactivated successfully' };
        await this.logAuditEvent(adminId, AdminActionType.USER_DELETED, 'user', userId, {
          reason,
        });
        break;

      case 'verify':
        await this.prisma.user.update({
          where: { id: userId },
          data: { isVerified: true },
        });
        result = { message: 'User verified successfully' };
        await this.logAuditEvent(adminId, AdminActionType.USER_UPDATED, 'user', userId, {
          action: 'verified',
          reason,
        });
        break;

      default:
        throw new ForbiddenException('Invalid action');
    }

    return result;
  }

  async performBulkUserAction(bulkActionDto: BulkUserActionDto, adminId: string) {
    const { userIds, action, reason } = bulkActionDto;

    const results = [];
    const errors = [];

    for (const userId of userIds) {
      try {
        const result = await this.performUserAction(userId, { action, reason }, adminId);
        results.push({ userId, success: true, result });
      } catch (error) {
        errors.push({ userId, success: false, error: error.message });
      }
    }

    return {
      results,
      errors,
      summary: {
        total: userIds.length,
        successful: results.length,
        failed: errors.length,
      },
    };
  }

  async getUserAnalytics(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        behaviorData: true,
        reputation: true,
        level: true,
        _count: {
          select: {
            connections: true,
            connectedTo: true,
            activityParticipants: true,
            communityPosts: true,
            postLikes: true,
            postComments: true,
            hostedEvents: true,
            eventAttendances: true,
            sentVoiceMessages: true,
            receivedVoiceMessages: true,
            initiatedCalls: true,
            participatedCalls: true,
            sentimentAnalysis: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Calculate engagement metrics
    const totalConnections = user._count.connections + user._count.connectedTo;
    const totalActivities = user._count.activityParticipants;
    const totalPosts = user._count.communityPosts;
    const totalInteractions = user._count.postLikes + user._count.postComments;

    // Calculate diversity score (simplified)
    // Note: diversityScore field doesn't exist in the UserReputation model
    const diversityScore = 0;

    // Calculate activity level
    const daysSinceJoined = Math.floor((Date.now() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24));
    const activityLevel = daysSinceJoined > 0 ? totalActivities / daysSinceJoined : 0;

    return {
      userId: user.id,
      email: user.email,
      joinedAt: user.createdAt,
      daysSinceJoined,
      engagement: {
        totalConnections,
        totalActivities,
        totalPosts,
        totalInteractions,
        activityLevel: Math.round(activityLevel * 100) / 100,
      },
      reputation: {
        overallScore: user.reputation?.overallScore || 0,
        safetyScore: user.reputation?.safetyScore || 0,
        communicationScore: user.reputation?.communicationScore || 0,
        reliabilityScore: user.reputation?.reliabilityScore || 0,
        diversityScore,
      },
      level: {
        currentLevel: user.level?.currentLevel || 1,
        currentXP: user.level?.currentXP || 0,
        totalXP: user.level?.totalXP || 0,
        currentStreak: user.level?.currentStreak || 0,
        longestStreak: user.level?.longestStreak || 0,
      },
      behavior: user.behaviorData ? {
        successfulConnections: user.behaviorData.successfulConnections,
        conversationDuration: user.behaviorData.conversationDuration,
        meetingCompletion: user.behaviorData.meetingCompletion,
        messageCount: user.behaviorData.messageCount,
        activityParticipation: user.behaviorData.activityParticipation,
        averageConversationQuality: user.behaviorData.averageConversationQuality,
        responseTime: user.behaviorData.responseTime,
        engagementScore: user.behaviorData.engagementScore,
      } : null,
    };
  }

  async getUserConnectionGraph(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        connections: {
          include: {
            requester: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                location: true,
                politicalView: true,
                interests: true,
              },
            },
            receiver: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                location: true,
                politicalView: true,
                interests: true,
              },
            },
          },
        },
        connectedTo: {
          include: {
            requester: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                location: true,
                politicalView: true,
                interests: true,
              },
            },
            receiver: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                location: true,
                politicalView: true,
                interests: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Extract connected users from both connections (where user is requester) and connectedTo (where user is receiver)
    const connections = [
      // For connections where the user is the requester, we want the receiver
      ...user.connections.map(conn => ({
        id: conn.receiver.id,
        email: conn.receiver.email,
        firstName: conn.receiver.firstName,
        lastName: conn.receiver.lastName,
        location: conn.receiver.location,
        politicalView: conn.receiver.politicalView,
        interests: conn.receiver.interests,
        connectedAt: conn.createdAt,
        status: conn.status,
      })),
      // For connections where the user is the receiver, we want the requester
      ...user.connectedTo.map(conn => ({
        id: conn.requester.id,
        email: conn.requester.email,
        firstName: conn.requester.firstName,
        lastName: conn.requester.lastName,
        location: conn.requester.location,
        politicalView: conn.requester.politicalView,
        interests: conn.requester.interests,
        connectedAt: conn.createdAt,
        status: conn.status,
      })),
    ];

    return {
      userId: user.id,
      connections,
      totalConnections: connections.length,
      politicalDiversity: this.calculatePoliticalDiversity(connections),
      geographicDiversity: this.calculateGeographicDiversity(connections),
    };
  }

  private calculatePoliticalDiversity(connections: any[]) {
    const politicalViews = connections.map(conn => conn.politicalView);
    const uniqueViews = new Set(politicalViews);
    return {
      totalUniqueViews: uniqueViews.size,
      distribution: Array.from(uniqueViews).map(view => ({
        view,
        count: politicalViews.filter(v => v === view).length,
        percentage: Math.round((politicalViews.filter(v => v === view).length / politicalViews.length) * 100),
      })),
    };
  }

  private calculateGeographicDiversity(connections: any[]) {
    const locations = connections.map(conn => conn.location);
    const uniqueLocations = new Set(locations);
    return {
      totalUniqueLocations: uniqueLocations.size,
      distribution: Array.from(uniqueLocations).map(location => ({
        location,
        count: locations.filter(l => l === location).length,
        percentage: Math.round((locations.filter(l => l === location).length / locations.length) * 100),
      })),
    };
  }

  private async logAuditEvent(
    adminId: string,
    action: AdminActionType,
    resource: string,
    resourceId: string,
    details: any,
    ipAddress?: string,
    userAgent?: string,
    level: AuditLogLevel = AuditLogLevel.INFO,
  ) {
    await this.prisma.auditLog.create({
      data: {
        adminId,
        action,
        resource,
        resourceId,
        details,
        ipAddress,
        userAgent,
        level,
      },
    });
  }
}
