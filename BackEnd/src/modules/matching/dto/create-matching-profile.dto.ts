import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsArray, IsNumber, IsString, IsBoolean, Min, Max } from 'class-validator';
import { ActivityType } from '@prisma/client';

export class CreateMatchingProfileDto {
  @ApiProperty({ example: [25, 35], description: 'Preferred age range [min, max]', required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @Min(18, { each: true })
  @Max(100, { each: true })
  ageRange?: number[];

  @ApiProperty({ example: 50, description: 'Location radius in km', required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(1000)
  locationRadius?: number;

  @ApiProperty({ example: 'opposite', description: 'Political preference: opposite, similar, any', required: false })
  @IsOptional()
  @IsString()
  politicalPreference?: string;

  @ApiProperty({ example: 0.3, description: 'Activity weight (0-1)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  activityWeight?: number;

  @ApiProperty({ example: 0.3, description: 'Demographic weight (0-1)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  demographicWeight?: number;

  @ApiProperty({ example: 0.2, description: 'Age weight (0-1)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  ageWeight?: number;

  @ApiProperty({ example: 0.2, description: 'Location weight (0-1)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  locationWeight?: number;

  @ApiProperty({ example: 0.7, description: 'Safety threshold (0-1)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  safetyThreshold?: number;

  @ApiProperty({ example: true, description: 'Allow messages from matches', required: false })
  @IsOptional()
  @IsBoolean()
  allowMessages?: boolean;

  @ApiProperty({ example: false, description: 'Show location to matches', required: false })
  @IsOptional()
  @IsBoolean()
  showLocation?: boolean;

  @ApiProperty({ example: true, description: 'Show political view to matches', required: false })
  @IsOptional()
  @IsBoolean()
  showPoliticalView?: boolean;

  @ApiProperty({ example: [ActivityType.SPORTS, ActivityType.MUSIC], description: 'Preferred activity types', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preferredActivities?: ActivityType[];

  @ApiProperty({ example: ['user-id-1', 'user-id-2'], description: 'Blocked user IDs', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  blockedUsers?: string[];
}
