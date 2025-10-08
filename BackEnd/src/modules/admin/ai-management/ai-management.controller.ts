import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { AIManagementService } from './ai-management.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { DeveloperGuard } from '../guards/admin.guard';

@Controller('admin/ai')
@UseGuards(JwtAuthGuard, DeveloperGuard)
export class AIManagementController {
  constructor(private readonly aiManagementService: AIManagementService) {}

  @Get('metrics')
  async getAIAlgorithmMetrics() {
    return this.aiManagementService.getAIAlgorithmMetrics();
  }

  @Put('algorithm')
  async updateAIAlgorithm(@Body() algorithmDto: any) {
    return this.aiManagementService.updateAIAlgorithm(algorithmDto);
  }
}
