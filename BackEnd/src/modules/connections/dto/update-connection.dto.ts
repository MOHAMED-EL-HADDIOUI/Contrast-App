import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { ConnectionStatus } from '@prisma/client';

export class UpdateConnectionDto {
  @ApiProperty({ enum: ConnectionStatus, example: ConnectionStatus.ACCEPTED, description: 'Connection status' })
  @IsEnum(ConnectionStatus)
  status: ConnectionStatus;
}
