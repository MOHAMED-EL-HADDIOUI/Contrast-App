import { Module } from '@nestjs/common';
import { PrismaModule } from '../../common/database/database.module';
import { RedisModule } from '../../common/redis/redis.module';

@Module({
  imports: [PrismaModule, RedisModule],
  providers: [],
  controllers: [],
  exports: [],
})
export class PersonalizationModule {}
