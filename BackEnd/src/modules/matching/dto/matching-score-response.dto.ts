import { ApiProperty } from '@nestjs/swagger';

export class MatchingScoreBreakdownDto {
  @ApiProperty({ example: 0.8, description: 'Demographic distance score' })
  demographicDistance: number;

  @ApiProperty({ example: 0.9, description: 'Age difference score' })
  ageDifference: number;

  @ApiProperty({ example: 0.7, description: 'Geographic difference score' })
  geographicDifference: number;

  @ApiProperty({ example: 0.6, description: 'Activity similarity score' })
  activitySimilarity: number;

  @ApiProperty({ example: 0.9, description: 'Safety score' })
  safetyScore: number;
}

export class MatchingScoreResponseDto {
  @ApiProperty({ example: 0.75, description: 'Total matching score' })
  totalScore: number;

  @ApiProperty({ type: MatchingScoreBreakdownDto, description: 'Score breakdown' })
  breakdown: MatchingScoreBreakdownDto;

  @ApiProperty({ 
    example: ['You have complementary political views', 'You share common interests'], 
    description: 'Match reasons' 
  })
  reasons: string[];
}
