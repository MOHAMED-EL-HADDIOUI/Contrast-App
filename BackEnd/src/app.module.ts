import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerModuleOptions } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';

// Core modules
import { PrismaModule } from './common/database/database.module';
import { RedisModule } from './common/redis/redis.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { MatchingModule } from './modules/matching/matching.module';
import { ActivitiesModule } from './modules/activities/activities.module';
import { ConnectionsModule } from './modules/connections/connections.module';
import { MessagesModule } from './modules/messages/messages.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReportsModule } from './modules/reports/reports.module';
import { WebSocketModule } from './modules/websocket/websocket.module';
import { HealthModule } from './health/health.module';

// New advanced feature modules
import { SafetyModule } from './modules/safety/safety.module';
import { PrivacyModule } from './modules/privacy/privacy.module';
import { GamificationModule } from './modules/gamification/gamification.module';
import { CommunityModule } from './modules/community/community.module';
import { CommunicationModule } from './modules/communication/communication.module';
import { PersonalizationModule } from './modules/personalization/personalization.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';

// Admin module
import { AdminModule } from './modules/admin/admin.module';

// AI Assistant module
import { AIAssistantModule } from './modules/ai-assistant/ai-assistant.module';

// Common modules
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

// Configuration
import { configuration } from './config/configuration';
import { validationSchema } from './config/validation.schema';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema,
      validationOptions: {
        allowUnknown: true,
        abortEarly: true,
      },
    }),

    // Rate limiting
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => [
        {
          ttl: configService.get<number>('RATE_LIMIT_TTL', 60),
          limit: configService.get<number>('RATE_LIMIT_LIMIT', 100),
        },
      ],
      inject: [ConfigService],
    }),

    // Task scheduling
    ScheduleModule.forRoot(),

    // Core modules
    PrismaModule,
    RedisModule,

    // Core feature modules
    AuthModule,
    UsersModule,
    MatchingModule,
    ActivitiesModule,
    ConnectionsModule,
    MessagesModule,
    NotificationsModule,
    ReportsModule,
    WebSocketModule,
    HealthModule,

    // Advanced feature modules
    SafetyModule,
    PrivacyModule,
    GamificationModule,
    CommunityModule,
    CommunicationModule,
    PersonalizationModule,
    AnalyticsModule,

    // Admin module
    AdminModule,

    // AI Assistant module
    AIAssistantModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
  ],
})
export class AppModule {}
