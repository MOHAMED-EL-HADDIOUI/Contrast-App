import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsQueryDto } from '../dto/admin.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AnalystGuard } from '../guards/admin.guard';

@Controller('admin/analytics')
@UseGuards(JwtAuthGuard, AnalystGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  async getPlatformOverview() {
    return this.analyticsService.getPlatformOverview();
  }

  @Get('user-growth')
  async getUserGrowthMetrics(@Query() queryDto: AnalyticsQueryDto) {
    return this.analyticsService.getUserGrowthMetrics(queryDto);
  }

  @Get('engagement')
  async getEngagementMetrics(@Query() queryDto: AnalyticsQueryDto) {
    return this.analyticsService.getEngagementMetrics(queryDto);
  }

  @Get('diversity')
  async getDiversityMetrics() {
    return this.analyticsService.getDiversityMetrics();
  }

  @Get('revenue')
  async getRevenueMetrics(@Query() queryDto: AnalyticsQueryDto) {
    return this.analyticsService.getRevenueMetrics(queryDto);
  }

  @Get('content-moderation')
  async getContentModerationMetrics(@Query() queryDto: AnalyticsQueryDto) {
    return this.analyticsService.getContentModerationMetrics(queryDto);
  }

  @Get('support')
  async getSupportMetrics(@Query() queryDto: AnalyticsQueryDto) {
    return this.analyticsService.getSupportMetrics(queryDto);
  }
}
