import { Module } from '@nestjs/common';
import { MatchingController } from './matching.controller';
import { MatchingService } from './matching.service';
import { MatchingAlgorithmService } from './matching-algorithm.service';

@Module({
  controllers: [MatchingController],
  providers: [MatchingService, MatchingAlgorithmService],
  exports: [MatchingService, MatchingAlgorithmService],
})
export class MatchingModule {}
