import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class UpdateReportDto {
  @ApiProperty({ example: 'RESOLVED', description: 'Report status', required: false })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ example: 'Additional notes about the report', description: 'Additional notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
