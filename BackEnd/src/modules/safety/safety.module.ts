import { Module } from '@nestjs/common';
import { SafetyTrustService } from './safety-trust.service';
import { SafetyController } from './safety.controller';
import { PrismaModule } from '../../common/database/database.module';
import { RedisModule } from '../../common/redis/redis.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [PrismaModule, RedisModule, NotificationsModule],
  providers: [SafetyTrustService],
  controllers: [SafetyController],
  exports: [SafetyTrustService],
})
export class SafetyModule {}
