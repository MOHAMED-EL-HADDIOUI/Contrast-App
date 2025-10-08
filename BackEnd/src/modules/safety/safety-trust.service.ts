import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/database/prisma.service';
import { RedisService } from '../../common/redis/redis.service';
import { NotificationsService } from '../notifications/notifications.service';

export interface IdentityVerificationRequest {
  documentType: 'passport' | 'drivers_license' | 'national_id';
  documentUrl: string;
  selfieUrl: string;
}

export interface BackgroundCheckRequest {
  checkTypes: ('criminal' | 'employment' | 'education')[];
  consent: boolean;
}

export interface TrustedContactData {
  name: string;
  email: string;
  phone?: string;
  relationship: 'family' | 'friend' | 'colleague' | 'other';
  permissions: {
    canReceiveAlerts: boolean;
    canViewLocation: boolean;
    canViewActivities: boolean;
  };
}

export interface SafetyCheckInData {
  activityId?: string;
  location?: string;
  expectedDuration?: number; // minutes
}

export interface SafetyAlert {
  type: 'OVERDUE_CHECKIN' | 'EMERGENCY_TRIGGERED' | 'SUSPICIOUS_ACTIVITY' | 'REPORT_RECEIVED';
  userId: string;
  message: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  data?: any;
}

@Injectable()
export class SafetyTrustService {
  private readonly logger = new Logger(SafetyTrustService.name);

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private configService: ConfigService,
    private notificationService: NotificationsService,
  ) {}

  /**
   * Initiate identity verification process
   */
  async initiateIdentityVerification(
    userId: string,
    verificationData: IdentityVerificationRequest
  ) {
    try {
      // Check if user already has verification
      const existingVerification = await this.prisma.identityVerification.findUnique({
        where: { userId },
      });

      if (existingVerification && existingVerification.status === 'VERIFIED') {
        throw new BadRequestException('User is already verified');
      }

      // Create or update verification record
      const verification = await this.prisma.identityVerification.upsert({
        where: { userId },
        update: {
          documentType: verificationData.documentType,
          documentUrl: verificationData.documentUrl,
          selfieUrl: verificationData.selfieUrl,
          status: 'PENDING',
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        },
        create: {
          userId,
          documentType: verificationData.documentType,
          documentUrl: verificationData.documentUrl,
          selfieUrl: verificationData.selfieUrl,
          status: 'PENDING',
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });

      // Process verification asynchronously
      this.processIdentityVerification(verification.id);

      return verification;
    } catch (error) {
      this.logger.error('Error initiating identity verification:', error);
      throw error;
    }
  }

  /**
   * Process identity verification using AI/ML
   */
  private async processIdentityVerification(verificationId: string) {
    try {
      const verification = await this.prisma.identityVerification.findUnique({
        where: { id: verificationId },
      });

      if (!verification) return;

      // Simulate AI verification process
      const verificationScore = await this.performAIVerification(
        verification.documentUrl,
        verification.selfieUrl
      );

      // Update verification status
      await this.prisma.identityVerification.update({
        where: { id: verificationId },
        data: {
          verificationScore,
          status: verificationScore > 0.8 ? 'VERIFIED' : 'REJECTED',
          verifiedAt: verificationScore > 0.8 ? new Date() : null,
          rejectionReason: verificationScore <= 0.8 ? 'Low verification score' : null,
        },
      });

      // Update user verification status
      if (verificationScore > 0.8) {
        await this.prisma.user.update({
          where: { id: verification.userId },
          data: { isVerified: true },
        });

        // Send verification success notification
        await this.notificationService.createNotification({
          userId: verification.userId,
          type: 'VERIFICATION_REQUIRED',
          title: 'Identity Verified!',
          message: 'Your identity has been successfully verified.',
        });
      } else {
        // Send verification failure notification
        await this.notificationService.createNotification({
          userId: verification.userId,
          type: 'VERIFICATION_REQUIRED',
          title: 'Verification Failed',
          message: 'Your identity verification was unsuccessful. Please try again.',
        });
      }
    } catch (error) {
      this.logger.error('Error processing identity verification:', error);
    }
  }

  /**
   * Simulate AI verification process
   */
  private async performAIVerification(documentUrl: string, selfieUrl: string): Promise<number> {
    // In a real implementation, this would use AI services like:
    // - AWS Rekognition for face comparison
    // - Google Vision API for document analysis
    // - Azure Cognitive Services for identity verification
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulate verification score (80% success rate)
    return Math.random() > 0.2 ? 0.85 + Math.random() * 0.15 : 0.3 + Math.random() * 0.4;
  }

  /**
   * Initiate background check
   */
  async initiateBackgroundCheck(userId: string, checkData: BackgroundCheckRequest) {
    try {
      if (!checkData.consent) {
        throw new BadRequestException('Consent is required for background check');
      }

      // Check if user already has background check
      const existingCheck = await this.prisma.backgroundCheck.findUnique({
        where: { userId },
      });

      if (existingCheck && existingCheck.status === 'CLEAR') {
        throw new BadRequestException('User already has a clear background check');
      }

      // Create background check record
      const backgroundCheck = await this.prisma.backgroundCheck.upsert({
        where: { userId },
        update: {
          criminalCheck: checkData.checkTypes.includes('criminal'),
          employmentCheck: checkData.checkTypes.includes('employment'),
          educationCheck: checkData.checkTypes.includes('education'),
          status: 'PENDING',
        },
        create: {
          userId,
          criminalCheck: checkData.checkTypes.includes('criminal'),
          employmentCheck: checkData.checkTypes.includes('employment'),
          educationCheck: checkData.checkTypes.includes('education'),
          status: 'PENDING',
        },
      });

      // Process background check asynchronously
      this.processBackgroundCheck(backgroundCheck.id);

      return backgroundCheck;
    } catch (error) {
      this.logger.error('Error initiating background check:', error);
      throw error;
    }
  }

  /**
   * Process background check
   */
  private async processBackgroundCheck(checkId: string) {
    try {
      const backgroundCheck = await this.prisma.backgroundCheck.findUnique({
        where: { id: checkId },
      });

      if (!backgroundCheck) return;

      // Simulate background check processing
      const checkScore = await this.performBackgroundCheck(
        backgroundCheck.userId,
        {
          criminal: backgroundCheck.criminalCheck,
          employment: backgroundCheck.employmentCheck,
          education: backgroundCheck.educationCheck,
        }
      );

      // Update background check status
      await this.prisma.backgroundCheck.update({
        where: { id: checkId },
        data: {
          score: checkScore,
          status: checkScore > 0.7 ? 'CLEAR' : 'FLAGGED',
          details: { score: checkScore, timestamp: new Date() },
        },
      });

      // Update user reputation
      await this.updateUserReputation(backgroundCheck.userId, checkScore);
    } catch (error) {
      this.logger.error('Error processing background check:', error);
    }
  }

  /**
   * Simulate background check process
   */
  private async performBackgroundCheck(userId: string, checkTypes: any): Promise<number> {
    // In a real implementation, this would integrate with:
    // - Criminal background check services
    // - Employment verification services
    // - Education verification services
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Simulate check results (90% clear rate)
    return Math.random() > 0.1 ? 0.8 + Math.random() * 0.2 : 0.2 + Math.random() * 0.5;
  }

  /**
   * Add trusted contact
   */
  async addTrustedContact(userId: string, contactData: TrustedContactData) {
    try {
      const trustedContact = await this.prisma.trustedContact.create({
        data: {
          userId,
          name: contactData.name,
          email: contactData.email,
          phone: contactData.phone,
          relationship: contactData.relationship,
          canReceiveAlerts: contactData.permissions.canReceiveAlerts,
          canViewLocation: contactData.permissions.canViewLocation,
          canViewActivities: contactData.permissions.canViewActivities,
        },
      });

      // Send verification email to trusted contact
      await this.sendTrustedContactVerification(trustedContact);

      return trustedContact;
    } catch (error) {
      this.logger.error('Error adding trusted contact:', error);
      throw error;
    }
  }

  /**
   * Send verification email to trusted contact
   */
  private async sendTrustedContactVerification(contact: any) {
    // In a real implementation, this would send an email
    this.logger.log(`Sending verification email to ${contact.email}`);
  }

  /**
   * Create safety check-in
   */
  async createSafetyCheckIn(userId: string, checkInData: SafetyCheckInData) {
    try {
      const checkIn = await this.prisma.safetyCheckIn.create({
        data: {
          userId,
          activityId: checkInData.activityId,
          location: checkInData.location,
          expectedDuration: checkInData.expectedDuration,
          status: 'ACTIVE',
        },
      });

      // Schedule automatic check-out reminder
      if (checkInData.expectedDuration) {
        this.scheduleCheckOutReminder(checkIn.id, checkInData.expectedDuration);
      }

      return checkIn;
    } catch (error) {
      this.logger.error('Error creating safety check-in:', error);
      throw error;
    }
  }

  /**
   * Complete safety check-in
   */
  async completeSafetyCheckIn(checkInId: string) {
    try {
      const checkIn = await this.prisma.safetyCheckIn.findUnique({
        where: { id: checkInId },
      });

      if (!checkIn) {
        throw new NotFoundException('Safety check-in not found');
      }

      const updatedCheckIn = await this.prisma.safetyCheckIn.update({
        where: { id: checkInId },
        data: {
          status: 'COMPLETED',
          checkOutTime: new Date(),
          actualDuration: Math.floor(
            (Date.now() - checkIn.checkInTime.getTime()) / (1000 * 60)
          ),
        },
      });

      return updatedCheckIn;
    } catch (error) {
      this.logger.error('Error completing safety check-in:', error);
      throw error;
    }
  }

  /**
   * Trigger emergency alert
   */
  async triggerEmergencyAlert(userId: string, emergencyType: string) {
    try {
      // Get user's trusted contacts
      const trustedContacts = await this.prisma.trustedContact.findMany({
        where: {
          userId,
          isActive: true,
          canReceiveAlerts: true,
        },
      });

      // Get user's current safety check-in
      const activeCheckIn = await this.prisma.safetyCheckIn.findFirst({
        where: {
          userId,
          status: 'ACTIVE',
        },
        orderBy: { checkInTime: 'desc' },
      });

      // Create emergency alert
      const alert: SafetyAlert = {
        type: 'EMERGENCY_TRIGGERED',
        userId,
        message: `Emergency alert triggered: ${emergencyType}`,
        severity: 'CRITICAL',
        data: {
          emergencyType,
          checkInId: activeCheckIn?.id,
          location: activeCheckIn?.location,
          timestamp: new Date(),
        },
      };

      // Send notifications to trusted contacts
      for (const contact of trustedContacts) {
        await this.sendEmergencyNotification(contact, alert);
      }

      // Update safety check-in status
      if (activeCheckIn) {
        await this.prisma.safetyCheckIn.update({
          where: { id: activeCheckIn.id },
          data: {
            emergencyTriggered: true,
            emergencyContactsNotified: true,
          },
        });
      }

      // Log emergency alert
      this.logger.warn(`Emergency alert triggered for user ${userId}: ${emergencyType}`);

      return alert;
    } catch (error) {
      this.logger.error('Error triggering emergency alert:', error);
      throw error;
    }
  }

  /**
   * Send emergency notification to trusted contact
   */
  private async sendEmergencyNotification(contact: any, alert: SafetyAlert) {
    // In a real implementation, this would send SMS/email
    this.logger.log(`Sending emergency notification to ${contact.email}: ${alert.message}`);
  }

  /**
   * Update user reputation score
   */
  async updateUserReputation(userId: string, score: number) {
    try {
      const reputation = await this.prisma.userReputation.upsert({
        where: { userId },
        update: {
          overallScore: score,
          safetyScore: score,
          lastUpdated: new Date(),
        },
        create: {
          userId,
          overallScore: score,
          safetyScore: score,
          lastUpdated: new Date(),
        },
      });

      return reputation;
    } catch (error) {
      this.logger.error('Error updating user reputation:', error);
      throw error;
    }
  }

  /**
   * Get user safety score
   */
  async getUserSafetyScore(userId: string): Promise<number> {
    try {
      const reputation = await this.prisma.userReputation.findUnique({
        where: { userId },
      });

      return reputation?.safetyScore || 0.5;
    } catch (error) {
      this.logger.error('Error getting user safety score:', error);
      return 0.5;
    }
  }

  /**
   * Schedule check-out reminder
   */
  private scheduleCheckOutReminder(checkInId: string, expectedDuration: number) {
    // In a real implementation, this would use a job queue
    setTimeout(async () => {
      try {
        const checkIn = await this.prisma.safetyCheckIn.findUnique({
          where: { id: checkInId },
        });

        if (checkIn && checkIn.status === 'ACTIVE') {
          // Send reminder notification
          await this.notificationService.createNotification({
            userId: checkIn.userId,
            type: 'SAFETY_ALERT',
            title: 'Check-in Reminder',
            message: 'Your expected check-in time has passed. Please check in or extend your time.',
          });

          // Update status to overdue
          await this.prisma.safetyCheckIn.update({
            where: { id: checkInId },
            data: { status: 'OVERDUE' },
          });
        }
      } catch (error) {
        this.logger.error('Error in check-out reminder:', error);
      }
    }, expectedDuration * 60 * 1000); // Convert minutes to milliseconds
  }

  /**
   * Get user's trusted contacts
   */
  async getTrustedContacts(userId: string) {
    return await this.prisma.trustedContact.findMany({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get user's safety check-ins
   */
  async getSafetyCheckIns(userId: string, limit: number = 10) {
    return await this.prisma.safetyCheckIn.findMany({
      where: { userId },
      orderBy: { checkInTime: 'desc' },
      take: limit,
    });
  }

  /**
   * Get user's verification status
   */
  async getVerificationStatus(userId: string) {
    return await this.prisma.identityVerification.findUnique({
      where: { userId },
    });
  }

  /**
   * Get user's background check status
   */
  async getBackgroundCheckStatus(userId: string) {
    return await this.prisma.backgroundCheck.findUnique({
      where: { userId },
    });
  }
}
