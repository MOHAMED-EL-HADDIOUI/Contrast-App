import { ApiProperty } from '@nestjs/swagger';
import { ReportType } from '@prisma/client';

export class UserSummaryDto {
  @ApiProperty({ example: 'user-id', description: 'User ID' })
  id: string;

  @ApiProperty({ example: 'johndoe', description: 'Username' })
  username: string;

  @ApiProperty({ example: 'John', description: 'First name' })
  firstName: string;

  @ApiProperty({ example: 'Doe', description: 'Last name' })
  lastName: string;
}

export class ReportResponseDto {
  @ApiProperty({ example: 'report-id', description: 'Report ID' })
  id: string;

  @ApiProperty({ type: UserSummaryDto, description: 'Reporter user' })
  reporter: UserSummaryDto;

  @ApiProperty({ type: UserSummaryDto, description: 'Reported user' })
  reported: UserSummaryDto;

  @ApiProperty({ enum: ReportType, example: ReportType.HARASSMENT, description: 'Report type' })
  type: ReportType;

  @ApiProperty({ example: 'This user sent inappropriate messages', description: 'Report description', nullable: true })
  description?: string;

  @ApiProperty({ example: 'PENDING', description: 'Report status' })
  status: string;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ example: '2023-01-01T00:00:00.000Z', description: 'Last update date' })
  updatedAt: Date;
}
