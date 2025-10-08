import { ApiProperty } from '@nestjs/swagger';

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

export class MessageResponseDto {
  @ApiProperty({ example: 'message-id', description: 'Message ID' })
  id: string;

  @ApiProperty({ type: UserSummaryDto, description: 'Sender user' })
  sender: UserSummaryDto;

  @ApiProperty({ type: UserSummaryDto, description: 'Receiver user' })
  receiver: UserSummaryDto;

  @ApiProperty({ example: 'Hello! How are you doing?', description: 'Message content' })
  content: string;

  @ApiProperty({ example: false, description: 'Is message read' })
  isRead: boolean;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Last update date' })
  updatedAt: Date;
}
