import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/database/prisma.service';
import { RedisService } from '../common/redis/redis.service';

@Injectable()
export class HealthService {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  async detailed() {
    const checks = await Promise.allSettled([
      this.checkDatabase(),
      this.checkRedis(),
    ]);

    const database = checks[0].status === 'fulfilled' ? checks[0].value : { status: 'error', error: checks[0].reason };
    const redis = checks[1].status === 'fulfilled' ? checks[1].value : { status: 'error', error: checks[1].reason };

    const overallStatus = database.status === 'ok' && redis.status === 'ok' ? 'ok' : 'error';

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      services: {
        database,
        redis,
      },
    };
  }

  private async checkDatabase() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', message: 'Database connection successful' };
    } catch (error) {
      return { status: 'error', message: 'Database connection failed', error: error.message };
    }
  }

  private async checkRedis() {
    try {
      await this.redis.get('health-check');
      return { status: 'ok', message: 'Redis connection successful' };
    } catch (error) {
      return { status: 'error', message: 'Redis connection failed', error: error.message };
    }
  }
}
