import { IsEmail, IsString, IsOptional, IsObject, IsArray, IsEnum, IsBoolean, MinLength } from 'class-validator';
import { UserRole } from '@prisma/client';

export class AdminLoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional()
  @IsString()
  twoFactorCode?: string;
}

export class AdminCreateDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsEnum(UserRole)
  role: UserRole;

  @IsObject()
  @IsOptional()
  permissions?: Record<string, any>;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  ipWhitelist?: string[];
}

export class AdminUpdateDto {
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @IsObject()
  @IsOptional()
  permissions?: Record<string, any>;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  ipWhitelist?: string[];

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class AdminProfileDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  permissions: Record<string, any>;
  twoFactorEnabled: boolean;
  lastLoginAt: Date | null;
  loginCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export class AdminAuthResponseDto {
  accessToken: string;
  admin: AdminProfileDto;
}

// User Management DTOs
export class UserSearchDto {
  @IsString()
  @IsOptional()
  query?: string;

  @IsString()
  @IsOptional()
  role?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsString()
  @IsOptional()
  politicalView?: string;

  @IsOptional()
  @IsString()
  dateFrom?: string;

  @IsOptional()
  @IsString()
  dateTo?: string;

  @IsOptional()
  page?: number = 1;

  @IsOptional()
  limit?: number = 20;
}

export class UserActionDto {
  @IsString()
  action: string; // 'suspend', 'unsuspend', 'ban', 'delete', 'verify'

  @IsString()
  @IsOptional()
  reason?: string;

  @IsString()
  @IsOptional()
  duration?: string; // For temporary suspensions
}

export class BulkUserActionDto {
  @IsArray()
  @IsString({ each: true })
  userIds: string[];

  @IsString()
  action: string;

  @IsString()
  @IsOptional()
  reason?: string;
}

// Content Moderation DTOs
export class ModerationActionDto {
  @IsString()
  contentType: string; // 'message', 'profile', 'activity', 'photo'

  @IsString()
  contentId: string;

  @IsString()
  action: string; // 'approve', 'reject', 'remove', 'warn', 'ban'

  @IsString()
  reason: string;

  @IsString()
  @IsOptional()
  severity?: string; // 'low', 'medium', 'high', 'critical'

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}

export class ContentSearchDto {
  @IsString()
  @IsOptional()
  contentType?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  query?: string;

  @IsOptional()
  page?: number = 1;

  @IsOptional()
  limit?: number = 20;
}

// Support Ticket DTOs
export class CreateTicketDto {
  @IsString()
  subject: string;

  @IsString()
  description: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  @IsOptional()
  priority?: string;

  @IsString()
  @IsOptional()
  userId?: string;

  @IsString()
  userEmail: string;

  @IsString()
  userName: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  attachments?: string[];
}

export class TicketMessageDto {
  @IsString()
  content: string;

  @IsBoolean()
  @IsOptional()
  isInternal?: boolean;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  attachments?: string[];
}

export class TicketUpdateDto {
  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  priority?: string;

  @IsString()
  @IsOptional()
  assignedTo?: string;

  @IsString()
  @IsOptional()
  resolution?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}

// Analytics DTOs
export class AnalyticsQueryDto {
  @IsString()
  @IsOptional()
  metricName?: string;

  @IsString()
  @IsOptional()
  dateFrom?: string;

  @IsString()
  @IsOptional()
  dateTo?: string;

  @IsString()
  @IsOptional()
  period?: string; // 'daily', 'weekly', 'monthly'

  @IsString()
  @IsOptional()
  segment?: string;
}

// Financial Management DTOs
export class FinancialReportDto {
  @IsString()
  @IsOptional()
  reportType?: string; // 'revenue', 'subscriptions', 'marketplace', 'refunds'

  @IsString()
  @IsOptional()
  dateFrom?: string;

  @IsString()
  @IsOptional()
  dateTo?: string;

  @IsString()
  @IsOptional()
  format?: string; // 'json', 'csv', 'pdf'
}

// Communication DTOs
export class EmailCampaignDto {
  @IsString()
  name: string;

  @IsString()
  subject: string;

  @IsString()
  content: string;

  @IsString()
  @IsOptional()
  template?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  targetSegments?: string[];

  @IsString()
  @IsOptional()
  scheduledAt?: string;
}

export class MassNotificationDto {
  @IsString()
  type: string; // 'email', 'push', 'sms', 'in_app'

  @IsString()
  title: string;

  @IsString()
  content: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  targetSegments?: string[];

  @IsString()
  @IsOptional()
  scheduledAt?: string;
}

// System Configuration DTOs
export class SystemConfigDto {
  @IsString()
  key: string;

  @IsObject()
  value: any;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  category?: string;
}

export class FeatureFlagDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsOptional()
  rolloutPercentage?: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  targetSegments?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  excludeSegments?: string[];

  @IsString()
  @IsOptional()
  abTestVariant?: string;

  @IsOptional()
  abTestWeight?: number;

  @IsString()
  @IsOptional()
  startDate?: string;

  @IsString()
  @IsOptional()
  endDate?: string;
}

// Reporting DTOs
export class CustomReportDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsObject()
  config: {
    metrics: string[];
    filters: Record<string, any>;
    dateRange: {
      from: string;
      to: string;
    };
    groupBy?: string;
    format: string;
  };

  @IsString()
  @IsOptional()
  schedule?: string; // Cron expression for scheduled reports
}

export class ExportDataDto {
  @IsString()
  dataType: string; // 'users', 'activities', 'analytics', 'financial'

  @IsString()
  @IsOptional()
  format?: string; // 'csv', 'json', 'excel', 'pdf'

  @IsObject()
  @IsOptional()
  filters?: Record<string, any>;

  @IsString()
  @IsOptional()
  dateFrom?: string;

  @IsString()
  @IsOptional()
  dateTo?: string;
}
