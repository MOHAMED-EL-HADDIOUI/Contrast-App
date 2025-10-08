import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsDateString, IsBoolean, MinLength } from 'class-validator';
import { ActivityType } from '@prisma/client';

export class CreateActivityDto {
  @ApiProperty({ example: 'Weekly Book Club Meeting', description: 'Activity name' })
  @IsString()
  @MinLength(3)
  name: string;

  @ApiProperty({ example: 'Join us for our weekly book discussion', description: 'Activity description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: ActivityType, example: ActivityType.EDUCATION, description: 'Activity type' })
  @IsEnum(ActivityType)
  type: ActivityType;

  @ApiProperty({ example: 'New York, NY', description: 'Activity location', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ example: '2023-12-25T18:00:00.000Z', description: 'Activity date and time', required: false })
  @IsOptional()
  @IsDateString()
  date?: string;

  @ApiProperty({ example: true, description: 'Is activity public', required: false })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
