import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { UserManagementService } from './user-management.service';
import { UserSearchDto, UserActionDto, BulkUserActionDto } from '../dto/admin.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../guards/admin.guard';

@Controller('admin/users')
@UseGuards(JwtAuthGuard, AdminGuard)
export class UserManagementController {
  constructor(private readonly userManagementService: UserManagementService) {}

  @Get('search')
  async searchUsers(@Query() searchDto: UserSearchDto) {
    return this.userManagementService.searchUsers(searchDto);
  }

  @Get(':userId')
  async getUserById(@Param('userId') userId: string) {
    return this.userManagementService.getUserById(userId);
  }

  @Get(':userId/analytics')
  async getUserAnalytics(@Param('userId') userId: string) {
    return this.userManagementService.getUserAnalytics(userId);
  }

  @Get(':userId/connections')
  async getUserConnectionGraph(@Param('userId') userId: string) {
    return this.userManagementService.getUserConnectionGraph(userId);
  }

  @Post(':userId/action')
  async performUserAction(
    @Param('userId') userId: string,
    @Body() actionDto: UserActionDto,
    @Request() req: any,
  ) {
    return this.userManagementService.performUserAction(userId, actionDto, req.user.sub);
  }

  @Post('bulk-action')
  async performBulkUserAction(
    @Body() bulkActionDto: BulkUserActionDto,
    @Request() req: any,
  ) {
    return this.userManagementService.performBulkUserAction(bulkActionDto, req.user.sub);
  }
}
