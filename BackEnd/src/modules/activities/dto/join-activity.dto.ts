import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class JoinActivityDto {
  @ApiProperty({ example: 'activity-id', description: 'Activity ID' })
  @IsString()
  activityId: string;
}
