import { ApiProperty } from '@nestjs/swagger';
import { ConnectionStatus } from '@prisma/client';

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

export class ConnectionResponseDto {
  @ApiProperty({ example: 'connection-id', description: 'Connection ID' })
  id: string;

  @ApiProperty({ type: UserSummaryDto, description: 'Requester user' })
  requester: UserSummaryDto;

  @ApiProperty({ type: UserSummaryDto, description: 'Receiver user' })
  receiver: UserSummaryDto;

  @ApiProperty({ enum: ConnectionStatus, example: ConnectionStatus.PENDING, description: 'Connection status' })
  status: ConnectionStatus;

  @ApiProperty({ example: 'Hi! I think we have a lot in common.', description: 'Connection request message', nullable: true })
  message?: string;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Last update date' })
  updatedAt: Date;
}
