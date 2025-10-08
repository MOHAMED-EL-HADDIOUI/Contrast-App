import { Injectable, ExecutionContext, HttpException, HttpStatus } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Request } from 'express';

@Injectable()
export class CustomRateLimitGuard extends ThrottlerGuard {
  protected async handleRequest(
    context: ExecutionContext,
    limit: number,
    ttl: number,
  ): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const key = this.generateKey(context, request.ip);
    const ttlSeconds = Math.ceil(ttl / 1000);

    try {
      const totalHits = await this.storageService.increment(key, ttlSeconds);
      const hits = totalHits.totalHits;

      if (hits > limit) {
        throw new HttpException(
          {
            statusCode: HttpStatus.TOO_MANY_REQUESTS,
            message: 'Too many requests',
            retryAfter: ttlSeconds,
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      return true;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Rate limiting error',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  protected generateKey(context: ExecutionContext, ip: string): string {
    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user as { id?: string };
    const endpoint = request.route?.path || request.url;
    
    // Create more specific keys based on user and endpoint
    if (user?.id) {
      return `rate_limit:${user.id}:${endpoint}`;
    }
    
    return `rate_limit:${ip}:${endpoint}`;
  }
}
