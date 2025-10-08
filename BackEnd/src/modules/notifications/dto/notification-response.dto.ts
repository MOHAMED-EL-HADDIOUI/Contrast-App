import { ApiProperty } from '@nestjs/swagger';
import { NotificationType } from '@prisma/client';

export class NotificationResponseDto {
  @ApiProperty({ example: 'notification-id', description: 'Notification ID' })
  id: string;

  @ApiProperty({ enum: NotificationType, example: NotificationType.NEW_MATCH, description: 'Notification type' })
  type: NotificationType;

  @ApiProperty({ example: 'New Match Found!', description: 'Notification title' })
  title: string;

  @ApiProperty({ example: 'You have a new potential match', description: 'Notification message' })
  message: string;

  @ApiProperty({ example: { matchUserId: 'user-id', matchScore: 0.85 }, description: 'Additional notification data', nullable: true })
  data?: any;

  @ApiProperty({ example: false, description: 'Is notification read' })
  isRead: boolean;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Creation date' })
  createdAt: Date;
}
