import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { ActivityType } from '@prisma/client';

export interface ActivityTemplateData {
  name: string;
  description: string;
  category: ActivityType;
  tags: string[];
  suggestedDuration?: number;
  suggestedLocation?: string;
  requirements: string[];
  materials: string[];
}

export interface ActivityData {
  name: string;
  description?: string;
  type: ActivityType;
  location?: string;
  date?: Date;
  isPublic: boolean;
  maxParticipants?: number;
  requirements?: string[];
  materials?: string[];
  recurring?: {
    frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';
    endDate?: Date;
  };
}

export interface ActivityParticipantData {
  userId: string;
  status: 'PENDING' | 'CONFIRMED' | 'WAITLIST' | 'CANCELLED';
}

export interface ActivityReviewData {
  rating: number; // 1-5 stars
  review: string;
}

export interface ActivityPhotoData {
  url: string;
  caption?: string;
  isPublic: boolean;
}

@Injectable()
export class ComprehensiveActivityService {
  private readonly logger = new Logger(ComprehensiveActivityService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  /**
   * Create activity from template
   */
  async createActivityFromTemplate(
    userId: string,
    templateId: string,
    customizations?: Partial<ActivityData>
  ) {
    try {
      const template = await this.prisma.activityTemplate.findUnique({
        where: { id: templateId },
      });

      if (!template) {
        throw new NotFoundException('Activity template not found');
      }

      const activityData: ActivityData = {
        name: customizations?.name || template.name,
        description: customizations?.description || template.description,
        type: customizations?.type || template.category,
        location: customizations?.location || template.suggestedLocation,
        date: customizations?.date,
        isPublic: customizations?.isPublic ?? true,
        maxParticipants: customizations?.maxParticipants,
        requirements: customizations?.requirements || template.requirements,
        materials: customizations?.materials || template.materials,
        recurring: customizations?.recurring,
      };

      return await this.createActivity(userId, activityData);
    } catch (error) {
      this.logger.error('Error creating activity from template:', error);
      throw error;
    }
  }

  /**
   * Create new activity
   */
  async createActivity(userId: string, activityData: ActivityData) {
    try {
      const activity = await this.prisma.activity.create({
        data: {
          name: activityData.name,
          description: activityData.description,
          type: activityData.type,
          location: activityData.location,
          date: activityData.date,
          isPublic: activityData.isPublic,
          createdBy: userId,
        },
      });

      // Create activity chat if it's a group activity
      if (activityData.maxParticipants && activityData.maxParticipants > 2) {
        await this.prisma.activityChat.create({
          data: {
            activityId: activity.id,
            isActive: true,
            allowAllMembers: true,
            allowGuests: false,
          },
        });
      }

      // Add creator as participant
      await this.prisma.activityParticipant.create({
        data: {
          activityId: activity.id,
          userId,
          status: 'CONFIRMED',
          confirmedAt: new Date(),
        },
      });

      // Handle recurring activities
      if (activityData.recurring) {
        await this.createRecurringActivities(activity.id, activityData.recurring);
      }

      // Update template popularity
      await this.updateTemplatePopularity(activityData.type);

      return activity;
    } catch (error) {
      this.logger.error('Error creating activity:', error);
      throw error;
    }
  }

  /**
   * Join activity
   */
  async joinActivity(userId: string, activityId: string) {
    try {
      const activity = await this.prisma.activity.findUnique({
        where: { id: activityId },
        include: {
          participants: true,
        },
      });

      if (!activity) {
        throw new NotFoundException('Activity not found');
      }

      // Check if user is already a participant
      const existingParticipant = activity.participants.find(p => p.userId === userId);
      if (existingParticipant) {
        throw new BadRequestException('User is already a participant');
      }

      // Check if activity is full
      const maxParticipants = await this.getActivityMaxParticipants(activityId);
      if (maxParticipants && activity.participants.length >= maxParticipants) {
        // Add to waitlist
        const waitlistPosition = await this.addToWaitlist(userId, activityId);
        return {
          status: 'WAITLIST',
          position: waitlistPosition,
          message: 'Activity is full. You have been added to the waitlist.',
        };
      }

      // Add as participant
      const participant = await this.prisma.activityParticipant.create({
        data: {
          activityId,
          userId,
          status: 'CONFIRMED',
          confirmedAt: new Date(),
        },
      });

      // Send notification to activity creator
      await this.notifyActivityUpdate(activity.createdBy, activityId, 'NEW_PARTICIPANT', userId);

      return {
        status: 'CONFIRMED',
        participant,
        message: 'Successfully joined the activity.',
      };
    } catch (error) {
      this.logger.error('Error joining activity:', error);
      throw error;
    }
  }

  /**
   * Leave activity
   */
  async leaveActivity(userId: string, activityId: string) {
    try {
      const participant = await this.prisma.activityParticipant.findUnique({
        where: {
          activityId_userId: {
            activityId,
            userId,
          },
        },
      });

      if (!participant) {
        throw new NotFoundException('User is not a participant in this activity');
      }

      // Don't allow creator to leave
      const activity = await this.prisma.activity.findUnique({
        where: { id: activityId },
      });

      if (activity?.createdBy === userId) {
        throw new BadRequestException('Activity creator cannot leave the activity');
      }

      // Remove participant
      await this.prisma.activityParticipant.delete({
        where: {
          activityId_userId: {
            activityId,
            userId,
          },
        },
      });

      // Check if someone can be moved from waitlist
      await this.processWaitlist(activityId);

      return { message: 'Successfully left the activity.' };
    } catch (error) {
      this.logger.error('Error leaving activity:', error);
      throw error;
    }
  }

  /**
   * Add activity review
   */
  async addActivityReview(
    userId: string,
    activityId: string,
    reviewData: ActivityReviewData
  ) {
    try {
      const participant = await this.prisma.activityParticipant.findUnique({
        where: {
          activityId_userId: {
            activityId,
            userId,
          },
        },
      });

      if (!participant) {
        throw new NotFoundException('User is not a participant in this activity');
      }

      if (participant.rating) {
        throw new BadRequestException('User has already reviewed this activity');
      }

      const updatedParticipant = await this.prisma.activityParticipant.update({
        where: {
          activityId_userId: {
            activityId,
            userId,
          },
        },
        data: {
          rating: reviewData.rating,
          review: reviewData.review,
          feedbackAt: new Date(),
        },
      });

      // Update activity average rating
      await this.updateActivityRating(activityId);

      return updatedParticipant;
    } catch (error) {
      this.logger.error('Error adding activity review:', error);
      throw error;
    }
  }

  /**
   * Upload activity photo
   */
  async uploadActivityPhoto(
    userId: string,
    activityId: string,
    photoData: ActivityPhotoData
  ) {
    try {
      const participant = await this.prisma.activityParticipant.findUnique({
        where: {
          activityId_userId: {
            activityId,
            userId,
          },
        },
      });

      if (!participant) {
        throw new NotFoundException('User is not a participant in this activity');
      }

      const photo = await this.prisma.activityPhoto.create({
        data: {
          activityId,
          userId,
          url: photoData.url,
          caption: photoData.caption,
          isPublic: photoData.isPublic,
        },
      });

      return photo;
    } catch (error) {
      this.logger.error('Error uploading activity photo:', error);
      throw error;
    }
  }

  /**
   * Get activity participants
   */
  async getActivityParticipants(activityId: string) {
    try {
      const participants = await this.prisma.activityParticipant.findMany({
        where: { activityId },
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
        orderBy: [
          { status: 'asc' },
          { joinedAt: 'asc' },
        ],
      });

      return participants;
    } catch (error) {
      this.logger.error('Error getting activity participants:', error);
      throw error;
    }
  }

  /**
   * Get activity waitlist
   */
  async getActivityWaitlist(activityId: string) {
    try {
      const waitlist = await this.prisma.activityWaitlist.findMany({
        where: { activityId },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              profileImage: true,
            },
          },
        },
        orderBy: { position: 'asc' },
      });

      return waitlist;
    } catch (error) {
      this.logger.error('Error getting activity waitlist:', error);
      throw error;
    }
  }

  /**
   * Get activity photos
   */
  async getActivityPhotos(activityId: string, userId?: string) {
    try {
      const photos = await this.prisma.activityPhoto.findMany({
        where: {
          activityId,
          OR: [
            { isPublic: true },
            { userId: userId },
          ],
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return photos;
    } catch (error) {
      this.logger.error('Error getting activity photos:', error);
      throw error;
    }
  }

  /**
   * Search activities
   */
  async searchActivities(
    filters: {
      query?: string;
      type?: ActivityType;
      location?: string;
      dateRange?: { start: Date; end: Date };
      maxParticipants?: number;
      isPublic?: boolean;
    },
    limit: number = 20,
    offset: number = 0
  ) {
    try {
      const where: any = {};

      if (filters.query) {
        where.OR = [
          { name: { contains: filters.query, mode: 'insensitive' } },
          { description: { contains: filters.query, mode: 'insensitive' } },
        ];
      }

      if (filters.type) {
        where.type = filters.type;
      }

      if (filters.location) {
        where.location = { contains: filters.location, mode: 'insensitive' };
      }

      if (filters.dateRange) {
        where.date = {
          gte: filters.dateRange.start,
          lte: filters.dateRange.end,
        };
      }

      if (filters.isPublic !== undefined) {
        where.isPublic = filters.isPublic;
      }

      const activities = await this.prisma.activity.findMany({
        where,
        include: {
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true,
                  profileImage: true,
                },
              },
            },
          },
          photos: {
            take: 3,
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      });

      // Add participant count and average rating
      const activitiesWithStats = await Promise.all(
        activities.map(async (activity) => {
          const participantCount = activity.participants.length;
          const averageRating = await this.getActivityAverageRating(activity.id);
          
          return {
            ...activity,
            participantCount,
            averageRating,
          };
        })
      );

      return activitiesWithStats;
    } catch (error) {
      this.logger.error('Error searching activities:', error);
      throw error;
    }
  }

  /**
   * Get recommended activities
   */
  async getRecommendedActivities(userId: string, limit: number = 10) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: {
          activities: {
            include: { activity: true },
          },
        },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Get user's activity types
      const userActivityTypes = user.activities.map(ua => ua.activity.type);
      
      // Find activities with similar types
      const recommendedActivities = await this.prisma.activity.findMany({
        where: {
          AND: [
            { isPublic: true },
            { type: { in: userActivityTypes } },
            { createdBy: { not: userId } },
            { participants: { none: { userId } } },
          ],
        },
        include: {
          participants: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true,
                  profileImage: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
      });

      return recommendedActivities;
    } catch (error) {
      this.logger.error('Error getting recommended activities:', error);
      throw error;
    }
  }

  /**
   * Get activity templates
   */
  async getActivityTemplates(category?: ActivityType, limit: number = 20) {
    try {
      const where: any = { isActive: true };
      
      if (category) {
        where.category = category;
      }

      const templates = await this.prisma.activityTemplate.findMany({
        where,
        orderBy: [
          { popularity: 'desc' },
          { averageRating: 'desc' },
        ],
        take: limit,
      });

      return templates;
    } catch (error) {
      this.logger.error('Error getting activity templates:', error);
      throw error;
    }
  }

  /**
   * Create activity template
   */
  async createActivityTemplate(templateData: ActivityTemplateData) {
    try {
      const template = await this.prisma.activityTemplate.create({
        data: {
          name: templateData.name,
          description: templateData.description,
          category: templateData.category,
          tags: templateData.tags,
          suggestedDuration: templateData.suggestedDuration,
          suggestedLocation: templateData.suggestedLocation,
          requirements: templateData.requirements,
          materials: templateData.materials,
        },
      });

      return template;
    } catch (error) {
      this.logger.error('Error creating activity template:', error);
      throw error;
    }
  }

  // Helper methods
  private async getActivityMaxParticipants(activityId: string): Promise<number | null> {
    // In a real implementation, this would be stored in the activity table
    return null; // No limit by default
  }

  private async addToWaitlist(userId: string, activityId: string): Promise<number> {
    const currentWaitlist = await this.prisma.activityWaitlist.findMany({
      where: { activityId },
      orderBy: { position: 'desc' },
    });

    const position = currentWaitlist.length + 1;

    await this.prisma.activityWaitlist.create({
      data: {
        activityId,
        userId,
        position,
      },
    });

    return position;
  }

  private async processWaitlist(activityId: string) {
    const activity = await this.prisma.activity.findUnique({
      where: { id: activityId },
      include: { participants: true },
    });

    if (!activity) return;

    const maxParticipants = await this.getActivityMaxParticipants(activityId);
    if (!maxParticipants) return;

    const currentParticipants = activity.participants.length;
    if (currentParticipants >= maxParticipants) return;

    // Get next person from waitlist
    const nextInWaitlist = await this.prisma.activityWaitlist.findFirst({
      where: { activityId },
      orderBy: { position: 'asc' },
    });

    if (!nextInWaitlist) return;

    // Move from waitlist to participants
    await this.prisma.activityParticipant.create({
      data: {
        activityId,
        userId: nextInWaitlist.userId,
        status: 'CONFIRMED',
        confirmedAt: new Date(),
      },
    });

    // Remove from waitlist
    await this.prisma.activityWaitlist.delete({
      where: { id: nextInWaitlist.id },
    });

    // Update waitlist positions
    await this.prisma.activityWaitlist.updateMany({
      where: {
        activityId,
        position: { gt: nextInWaitlist.position },
      },
      data: {
        position: { decrement: 1 },
      },
    });

    // Notify user they've been moved from waitlist
    await this.notifyActivityUpdate(nextInWaitlist.userId, activityId, 'WAITLIST_CONFIRMED');
  }

  private async updateActivityRating(activityId: string) {
    const participants = await this.prisma.activityParticipant.findMany({
      where: {
        activityId,
        rating: { not: null },
      },
    });

    if (participants.length === 0) return;

    const averageRating = participants.reduce((sum, p) => sum + (p.rating || 0), 0) / participants.length;

    // Update activity template average rating if applicable
    const activity = await this.prisma.activity.findUnique({
      where: { id: activityId },
    });

    if (activity) {
      await this.prisma.activityTemplate.updateMany({
        where: { category: activity.type },
        data: { averageRating },
      });
    }
  }

  private async getActivityAverageRating(activityId: string): Promise<number> {
    const result = await this.prisma.activityParticipant.aggregate({
      where: {
        activityId,
        rating: { not: null },
      },
      _avg: { rating: true },
    });

    return result._avg.rating || 0;
  }

  private async updateTemplatePopularity(activityType: ActivityType) {
    await this.prisma.activityTemplate.updateMany({
      where: { category: activityType },
      data: { popularity: { increment: 1 } },
    });
  }

  private async createRecurringActivities(originalActivityId: string, recurring: any) {
    // Implementation for creating recurring activities
    this.logger.log(`Creating recurring activities for ${originalActivityId}`);
  }

  private async notifyActivityUpdate(userId: string, activityId: string, type: string, data?: any) {
    // Implementation for sending activity update notifications
    this.logger.log(`Notifying user ${userId} about activity ${activityId}: ${type}`);
  }
}
