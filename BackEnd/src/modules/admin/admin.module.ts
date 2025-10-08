import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/database/prisma.service';

import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { AdminAuthService } from './auth/admin-auth.service';
import { AdminAuthController } from './auth/admin-auth.controller';
import { UserManagementService } from './user-management/user-management.service';
import { UserManagementController } from './user-management/user-management.controller';
import { ContentModerationService } from './content-moderation/content-moderation.service';
import { ContentModerationController } from './content-moderation/content-moderation.controller';
import { AnalyticsService } from './analytics/analytics.service';
import { AnalyticsController } from './analytics/analytics.controller';
import { FinancialManagementService } from './financial-management/financial-management.service';
import { FinancialManagementController } from './financial-management/financial-management.controller';
import { CommunicationService } from './communication/communication.service';
import { CommunicationController } from './communication/communication.controller';
import { SecurityService } from './security/security.service';
import { SecurityController } from './security/security.controller';
import { SupportService } from './support/support.service';
import { SupportController } from './support/support.controller';
import { SystemConfigService } from './system-config/system-config.service';
import { SystemConfigController } from './system-config/system-config.controller';
import { TeamManagementService } from './team-management/team-management.service';
import { TeamManagementController } from './team-management/team-management.controller';
import { ReportingService } from './reporting/reporting.service';
import { ReportingController } from './reporting/reporting.controller';
import { AIManagementService } from './ai-management/ai-management.service';
import { AIManagementController } from './ai-management/ai-management.controller';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('jwt.secret'),
        signOptions: {
          expiresIn: configService.get('jwt.expiresIn'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [
    PrismaService,
    AdminService,
    AdminAuthService,
    UserManagementService,
    ContentModerationService,
    AnalyticsService,
    FinancialManagementService,
    CommunicationService,
    SecurityService,
    SupportService,
    SystemConfigService,
    TeamManagementService,
    ReportingService,
    AIManagementService,
  ],
  controllers: [
    AdminController,
    AdminAuthController,
    UserManagementController,
    ContentModerationController,
    AnalyticsController,
    FinancialManagementController,
    CommunicationController,
    SecurityController,
    SupportController,
    SystemConfigController,
    TeamManagementController,
    ReportingController,
    AIManagementController,
  ],
  exports: [
    AdminService,
    AdminAuthService,
    UserManagementService,
    ContentModerationService,
    AnalyticsService,
    FinancialManagementService,
    CommunicationService,
    SecurityService,
    SupportService,
    SystemConfigService,
    TeamManagementService,
    ReportingService,
    AIManagementService,
  ],
})
export class AdminModule {}
