import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ example: 'uuid-refresh-token', description: 'Refresh token' })
  @IsString()
  refreshToken: string;
}
