import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';
import { NotificationType } from '@prisma/client';

export class CreateNotificationDto {
  @ApiProperty({ example: 'user-id', description: 'User ID' })
  @IsString()
  userId: string;

  @ApiProperty({ enum: NotificationType, example: NotificationType.NEW_MATCH, description: 'Notification type' })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty({ example: 'New Match Found!', description: 'Notification title' })
  @IsString()
  title: string;

  @ApiProperty({ example: 'You have a new potential match', description: 'Notification message' })
  @IsString()
  message: string;

  @ApiProperty({ example: { matchUserId: 'user-id', matchScore: 0.85 }, description: 'Additional notification data', required: false })
  @IsOptional()
  @IsObject()
  data?: any;
}
