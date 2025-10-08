import { IsString, IsEmail, IsOptional, IsBoolean, IsNumber, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class IdentityVerificationDto {
  @ApiProperty({ enum: ['passport', 'drivers_license', 'national_id'] })
  @IsEnum(['passport', 'drivers_license', 'national_id'])
  documentType: 'passport' | 'drivers_license' | 'national_id';

  @ApiProperty()
  @IsString()
  documentUrl: string;

  @ApiProperty()
  @IsString()
  selfieUrl: string;
}

export class BackgroundCheckDto {
  @ApiProperty({ type: [String], enum: ['criminal', 'employment', 'education'] })
  @IsArray()
  @IsEnum(['criminal', 'employment', 'education'], { each: true })
  checkTypes: ('criminal' | 'employment' | 'education')[];

  @ApiProperty()
  @IsBoolean()
  consent: boolean;
}

export class TrustedContactPermissionsDto {
  @ApiProperty()
  @IsBoolean()
  canReceiveAlerts: boolean;

  @ApiProperty()
  @IsBoolean()
  canViewLocation: boolean;

  @ApiProperty()
  @IsBoolean()
  canViewActivities: boolean;
}

export class TrustedContactDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ enum: ['family', 'friend', 'colleague', 'other'] })
  @IsEnum(['family', 'friend', 'colleague', 'other'])
  relationship: 'family' | 'friend' | 'colleague' | 'other';

  @ApiProperty({ type: TrustedContactPermissionsDto })
  @ValidateNested()
  @Type(() => TrustedContactPermissionsDto)
  permissions: TrustedContactPermissionsDto;
}

export class SafetyCheckInDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  activityId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  expectedDuration?: number;
}

export class EmergencyAlertDto {
  @ApiProperty({ enum: ['OVERDUE_CHECKIN', 'EMERGENCY_TRIGGERED', 'SUSPICIOUS_ACTIVITY', 'REPORT_RECEIVED'] })
  @IsEnum(['OVERDUE_CHECKIN', 'EMERGENCY_TRIGGERED', 'SUSPICIOUS_ACTIVITY', 'REPORT_RECEIVED'])
  type: 'OVERDUE_CHECKIN' | 'EMERGENCY_TRIGGERED' | 'SUSPICIOUS_ACTIVITY' | 'REPORT_RECEIVED';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  message?: string;
}
