import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { TeamManagementService } from './team-management.service';
import { AdminCreateDto } from '../dto/admin.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { SuperAdminGuard } from '../guards/admin.guard';

@Controller('admin/team')
@UseGuards(JwtAuthGuard, SuperAdminGuard)
export class TeamManagementController {
  constructor(private readonly teamManagementService: TeamManagementService) {}

  @Get('members')
  async getTeamMembers() {
    return this.teamManagementService.getTeamMembers();
  }

  @Post('members')
  async createTeamMember(@Body() memberDto: AdminCreateDto) {
    return this.teamManagementService.createTeamMember(memberDto);
  }
}
