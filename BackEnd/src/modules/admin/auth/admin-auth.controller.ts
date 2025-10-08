import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards, Request, Ip, Headers } from '@nestjs/common';
import { AdminAuthService } from '../auth/admin-auth.service';
import { AdminLoginDto, AdminCreateDto, AdminUpdateDto } from '../dto/admin.dto';
import { JwtAuthGuard } from '../../../modules/auth/guards/jwt-auth.guard';
import { AdminGuard } from '../../../modules/admin/guards/admin.guard';
import { SuperAdminGuard } from '../../../modules/admin/guards/admin.guard';

@Controller('admin/auth')
export class AdminAuthController {
  constructor(private readonly adminAuthService: AdminAuthService) {}

  @Post('login')
  async login(
    @Body() loginDto: AdminLoginDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
  ) {
    return this.adminAuthService.login(loginDto, ipAddress, userAgent);
  }

  @Post('create')
  @UseGuards(JwtAuthGuard, SuperAdminGuard)
  async createAdmin(
    @Body() createDto: AdminCreateDto,
    @Request() req: any,
  ) {
    return this.adminAuthService.createAdmin(createDto, req.user.sub);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getProfile(@Request() req: any) {
    return this.adminAuthService.getAdminProfile(req.user.sub);
  }

  @Get('admins')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async getAllAdmins() {
    return this.adminAuthService.getAllAdmins();
  }

  @Put(':adminId')
  @UseGuards(JwtAuthGuard, SuperAdminGuard)
  async updateAdmin(
    @Param('adminId') adminId: string,
    @Body() updateDto: AdminUpdateDto,
    @Request() req: any,
  ) {
    return this.adminAuthService.updateAdmin(adminId, updateDto, req.user.sub);
  }

  @Delete(':adminId')
  @UseGuards(JwtAuthGuard, SuperAdminGuard)
  async deleteAdmin(
    @Param('adminId') adminId: string,
    @Request() req: any,
  ) {
    return this.adminAuthService.deleteAdmin(adminId, req.user.sub);
  }

  @Post('2fa/enable')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async enable2FA(@Request() req: any) {
    return this.adminAuthService.enable2FA(req.user.sub);
  }

  @Post('2fa/disable')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async disable2FA(@Request() req: any) {
    return this.adminAuthService.disable2FA(req.user.sub);
  }
}
