import { Controller, Get, UseGuards } from '@nestjs/common';
import { SecurityService } from './security.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../guards/admin.guard';

@Controller('admin/security')
@UseGuards(JwtAuthGuard, AdminGuard)
export class SecurityController {
  constructor(private readonly securityService: SecurityService) {}

  @Get('overview')
  async getSecurityOverview() {
    return this.securityService.getSecurityOverview();
  }

  @Get('audit-logs')
  async getAuditLogs() {
    return this.securityService.getAuditLogs();
  }
}
