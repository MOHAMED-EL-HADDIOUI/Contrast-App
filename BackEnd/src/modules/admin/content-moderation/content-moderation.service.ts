import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../common/database/prisma.service';
import { ModerationActionDto, ContentSearchDto } from '../dto/admin.dto';
import { AdminActionType, AuditLogLevel } from '@prisma/client';

@Injectable()
export class ContentModerationService {
  constructor(private prisma: PrismaService) {}

  async getModerationQueue(searchDto: ContentSearchDto) {
    const { contentType, status, query, page = 1, limit = 20 } = searchDto;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (contentType) {
      where.contentType = contentType;
    }

    if (status) {
      where.status = status;
    }

    if (query) {
      where.OR = [
        { reason: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    const [reports, total] = await Promise.all([
      this.prisma.userReport.findMany({
        where,
        skip,
        take: limit,
        include: {
          reporter: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          reportedUser: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.userReport.count({ where }),
    ]);

    return {
      reports,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async performModerationAction(actionDto: ModerationActionDto, adminId: string) {
    const { contentType, contentId, action, reason, severity, metadata } = actionDto;

    // Create moderation action record
    const moderationAction = await this.prisma.moderationAction.create({
      data: {
        adminId,
        contentType,
        contentId,
        action,
        reason,
        severity: severity || 'medium',
        metadata: metadata || {},
      },
    } as any);

    // Log audit event
    await this.logAuditEvent(adminId, AdminActionType.CONTENT_MODERATED, contentType, contentId, {
      action,
      reason,
      severity,
    });

    // Perform the actual moderation action based on content type
    switch (contentType) {
      case 'message':
        await this.moderateMessage(contentId, action);
        break;
      case 'profile':
        await this.moderateProfile(contentId, action);
        break;
      case 'activity':
        await this.moderateActivity(contentId, action);
        break;
      case 'photo':
        await this.moderatePhoto(contentId, action);
        break;
      default:
        throw new NotFoundException('Invalid content type');
    }

    return moderationAction;
  }

  async getModerationHistory(contentId: string) {
    return this.prisma.moderationAction.findMany({
      where: { contentId },
      include: {
        admin: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getModerationStats() {
    const [
      totalActions,
      actionsByType,
      actionsBySeverity,
      recentActions,
    ] = await Promise.all([
      this.prisma.moderationAction.count(),
      this.prisma.moderationAction.groupBy({
        by: ['contentType'],
        _count: { id: true },
      }),
      this.prisma.moderationAction.groupBy({
        by: ['severity'],
        _count: { id: true },
      }),
      this.prisma.moderationAction.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          admin: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      }),
    ]);

    return {
      totalActions,
      actionsByType: actionsByType.map(item => ({
        contentType: item.contentType,
        count: item._count.id,
      })),
      actionsBySeverity: actionsBySeverity.map(item => ({
        severity: item.severity,
        count: item._count.id,
      })),
      recentActions,
    };
  }

  private async moderateMessage(messageId: string, action: string) {
    switch (action) {
      case 'remove':
        // Since Message model doesn't have isDeleted/deletedAt fields,
        // we'll implement a soft delete by updating the content
        await this.prisma.message.update({
          where: { id: messageId },
          data: { 
            content: '[Message removed by moderation]',
            updatedAt: new Date()
          },
        });
        break;
      case 'warn':
        // Could implement a warning system
        break;
      case 'ban':
        // Could implement temporary message restrictions
        break;
    }
  }

  private async moderateProfile(userId: string, action: string) {
    switch (action) {
      case 'suspend':
        await this.prisma.user.update({
          where: { id: userId },
          data: { isActive: false },
        });
        break;
      case 'ban':
        await this.prisma.user.update({
          where: { id: userId },
          data: { isActive: false },
        });
        break;
    }
  }

  private async moderateActivity(activityId: string, action: string) {
    switch (action) {
      case 'remove':
        // Since Activity model doesn't have isActive field,
        // we'll mark it as not public instead
        await this.prisma.activity.update({
          where: { id: activityId },
          data: { isPublic: false },
        });
        break;
      case 'approve':
        // Since Activity model doesn't have isApproved field,
        // we'll assume public activities are approved
        await this.prisma.activity.update({
          where: { id: activityId },
          data: { isPublic: true },
        });
        break;
    }
  }

  private async moderatePhoto(photoId: string, action: string) {
    switch (action) {
      case 'remove':
        await this.prisma.activityPhoto.update({
          where: { id: photoId },
          data: { isPublic: false },
        });
        break;
    }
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


