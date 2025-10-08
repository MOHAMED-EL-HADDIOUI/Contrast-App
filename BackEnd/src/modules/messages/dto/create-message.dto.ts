import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateMessageDto {
  @ApiProperty({ example: 'user-id', description: 'Receiver user ID' })
  @IsString()
  receiverId: string;

  @ApiProperty({ example: 'Hello! How are you doing?', description: 'Message content' })
  @IsString()
  @MinLength(1)
  content: string;
}
