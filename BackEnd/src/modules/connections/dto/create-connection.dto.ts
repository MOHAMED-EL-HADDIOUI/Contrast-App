import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, MinLength } from 'class-validator';

export class CreateConnectionDto {
  @ApiProperty({ example: 'user-id', description: 'Receiver user ID' })
  @IsString()
  receiverId: string;

  @ApiProperty({ example: 'Hi! I think we have a lot in common and would love to connect.', description: 'Connection request message', required: false })
  @IsOptional()
  @IsString()
  @MinLength(10)
  message?: string;
}
