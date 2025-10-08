import { Controller, Get, UseGuards } from '@nestjs/common';
import { FinancialManagementService } from './financial-management.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { FinancialManagerGuard } from '../guards/admin.guard';

@Controller('admin/financial')
@UseGuards(JwtAuthGuard, FinancialManagerGuard)
export class FinancialManagementController {
  constructor(private readonly financialManagementService: FinancialManagementService) {}

  @Get('revenue')
  async getRevenueOverview() {
    return this.financialManagementService.getRevenueOverview();
  }

  @Get('subscriptions')
  async getSubscriptionMetrics() {
    return this.financialManagementService.getSubscriptionMetrics();
  }
}
