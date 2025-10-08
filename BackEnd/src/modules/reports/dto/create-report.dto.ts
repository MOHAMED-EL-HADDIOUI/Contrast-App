import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, MinLength } from 'class-validator';
import { ReportType } from '@prisma/client';

export class CreateReportDto {
  @ApiProperty({ example: 'user-id', description: 'Reported user ID' })
  @IsString()
  reportedId: string;

  @ApiProperty({ enum: ReportType, example: ReportType.HARASSMENT, description: 'Report type' })
  @IsEnum(ReportType)
  type: ReportType;

  @ApiProperty({ example: 'This user sent inappropriate messages', description: 'Report description', required: false })
  @IsOptional()
  @IsString()
  @MinLength(10)
  description?: string;
}
