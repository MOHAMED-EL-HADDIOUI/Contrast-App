import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { SystemConfigService } from './system-config.service';
import { SystemConfigDto } from '../dto/admin.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { DeveloperGuard } from '../guards/admin.guard';

@Controller('admin/system-config')
@UseGuards(JwtAuthGuard, DeveloperGuard)
export class SystemConfigController {
  constructor(private readonly systemConfigService: SystemConfigService) {}

  @Get()
  async getSystemConfig() {
    return this.systemConfigService.getSystemConfig();
  }

  @Put()
  async updateSystemConfig(@Body() configDto: SystemConfigDto) {
    return this.systemConfigService.updateSystemConfig(configDto);
  }
}
