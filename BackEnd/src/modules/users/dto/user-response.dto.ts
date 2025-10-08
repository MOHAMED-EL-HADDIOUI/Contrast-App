import { ApiProperty } from '@nestjs/swagger';
import { PoliticalView } from '@prisma/client';

export class UserResponseDto {
  @ApiProperty({ example: 'user-id', description: 'User ID' })
  id: string;

  @ApiProperty({ example: 'john@example.com', description: 'User email' })
  email: string;

  @ApiProperty({ example: 'johndoe', description: 'Username' })
  username: string;

  @ApiProperty({ example: 'John', description: 'First name' })
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'Last name' })
  lastName: string;

  @ApiProperty({ example: '1990-01-01T00:00:00.000Z', description: 'Date of birth' })
  dateOfBirth: Date;

  @ApiProperty({ example: 'New York, NY', description: 'Location' })
  location: string;

  @ApiProperty({ enum: PoliticalView, example: PoliticalView.LIBERAL, description: 'Political view' })
  politicalView: PoliticalView;

  @ApiProperty({ example: ['technology', 'music', 'travel'], description: 'User interests' })
  interests: string[];

  @ApiProperty({ example: 'Software engineer with passion for AI', description: 'User background', nullable: true })
  background?: string;

  @ApiProperty({ example: 'I love connecting with people from different backgrounds', description: 'User bio', nullable: true })
  bio?: string;

  @ApiProperty({ example: 'https://example.com/profile.jpg', description: 'Profile image URL', nullable: true })
  profileImage?: string;

  @ApiProperty({ example: true, description: 'Is user verified' })
  isVerified: boolean;

  @ApiProperty({ example: true, description: 'Is user active' })
  isActive: boolean;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Last active timestamp' })
  lastActive: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Account creation date' })
  createdAt: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Last update date' })
  updatedAt: Date;
}
