import { IsString, IsBoolean, IsOptional, IsNumber, IsEnum, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PrivacySettingsDto {
  @ApiProperty({ enum: ['PUBLIC', 'FRIENDS_ONLY', 'PRIVATE'] })
  @IsEnum(['PUBLIC', 'FRIENDS_ONLY', 'PRIVATE'])
  profileVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';

  @ApiProperty({ enum: ['EXACT', 'APPROXIMATE', 'HIDDEN'] })
  @IsEnum(['EXACT', 'APPROXIMATE', 'HIDDEN'])
  locationVisibility: 'EXACT' | 'APPROXIMATE' | 'HIDDEN';

  @ApiProperty({ enum: ['PUBLIC', 'FRIENDS_ONLY', 'PRIVATE'] })
  @IsEnum(['PUBLIC', 'FRIENDS_ONLY', 'PRIVATE'])
  activityVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';

  @ApiProperty()
  @IsBoolean()
  showAge: boolean;

  @ApiProperty()
  @IsBoolean()
  showLocation: boolean;

  @ApiProperty()
  @IsBoolean()
  showPoliticalView: boolean;

  @ApiProperty()
  @IsBoolean()
  showInterests: boolean;

  @ApiProperty()
  @IsBoolean()
  allowMessages: boolean;

  @ApiProperty()
  @IsBoolean()
  allowConnectionRequests: boolean;

  @ApiProperty()
  @IsBoolean()
  allowActivityInvites: boolean;

  @ApiProperty()
  @IsBoolean()
  dataPortability: boolean;

  @ApiProperty()
  @IsBoolean()
  rightToBeForgotten: boolean;

  @ApiProperty()
  @IsBoolean()
  analyticsOptIn: boolean;

  @ApiProperty()
  @IsBoolean()
  anonymousMode: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  anonymousDuration?: number;
}

export class BlockedUserDto {
  @ApiProperty()
  @IsString()
  blockedUserId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class MutedUserDto {
  @ApiProperty()
  @IsString()
  mutedUserId: string;

  @ApiProperty({ enum: ['MESSAGES', 'NOTIFICATIONS', 'ALL'] })
  @IsEnum(['MESSAGES', 'NOTIFICATIONS', 'ALL'])
  muteType: 'MESSAGES' | 'NOTIFICATIONS' | 'ALL';

  @ApiProperty({ required: false })
  @IsOptional()
  expiresAt?: Date;
}

export class DataExportDto {
  @ApiProperty({ enum: ['JSON', 'PDF', 'CSV'] })
  @IsEnum(['JSON', 'PDF', 'CSV'])
  format: 'JSON' | 'PDF' | 'CSV';

  @ApiProperty()
  @IsBoolean()
  includeMessages: boolean;

  @ApiProperty()
  @IsBoolean()
  includeActivities: boolean;

  @ApiProperty()
  @IsBoolean()
  includeConnections: boolean;

  @ApiProperty()
  @IsBoolean()
  includeAnalytics: boolean;
}

export class AnonymousModeDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  duration?: number;
}
