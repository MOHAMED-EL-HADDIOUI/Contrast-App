import { ApiProperty } from '@nestjs/swagger';
import { ActivityType } from '@prisma/client';

export class UserSummaryDto {
  @ApiProperty({ example: 'user-id', description: 'User ID' })
  id: string;

  @ApiProperty({ example: 'johndoe', description: 'Username' })
  username: string;

  @ApiProperty({ example: 'John', description: 'First name' })
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'Last name' })
  lastName: string;

  @ApiProperty({ example: 'https://example.com/profile.jpg', description: 'Profile image URL', nullable: true })
  profileImage?: string;

  @ApiProperty({ example: true, description: 'Is user verified' })
  isVerified: boolean;
}

export class ActivityResponseDto {
  @ApiProperty({ example: 'activity-id', description: 'Activity ID' })
  id: string;

  @ApiProperty({ example: 'Weekly Book Club Meeting', description: 'Activity name' })
  name: string;

  @ApiProperty({ example: 'Join us for our weekly book discussion', description: 'Activity description', nullable: true })
  description?: string;

  @ApiProperty({ enum: ActivityType, example: ActivityType.EDUCATION, description: 'Activity type' })
  type: ActivityType;

  @ApiProperty({ example: 'New York, NY', description: 'Activity location', nullable: true })
  location?: string;

  @ApiProperty({ example: '2023-12-25T18:00:00.000Z', description: 'Activity date and time', nullable: true })
  date?: Date;

  @ApiProperty({ example: true, description: 'Is activity public' })
  isPublic: boolean;

  @ApiProperty({ example: 'user-id', description: 'Creator user ID' })
  createdBy: string;

  @ApiProperty({ type: [UserSummaryDto], description: 'Activity participants' })
  participants: UserSummaryDto[];

  @ApiProperty({ example: 5, description: 'Number of participants' })
  participantCount: number;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Last update date' })
  updatedAt: Date;
}
