import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PrivacyService } from './privacy.service';
import {
  PrivacySettingsDto,
  BlockedUserDto,
  MutedUserDto,
  DataExportDto,
  AnonymousModeDto,
} from './dto/privacy.dto';

@ApiTags('Privacy Controls')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('privacy')
export class PrivacyController {
  constructor(private readonly privacyService: PrivacyService) {}

  @Get('settings')
  @ApiOperation({ summary: 'Get privacy settings' })
  @ApiResponse({ status: 200, description: 'Privacy settings retrieved' })
  async getPrivacySettings(@Request() req) {
    return await this.privacyService.getPrivacySettings(req.user.id);
  }

  @Put('settings')
  @ApiOperation({ summary: 'Update privacy settings' })
  @ApiResponse({ status: 200, description: 'Privacy settings updated' })
  async updatePrivacySettings(@Request() req, @Body() settingsData: PrivacySettingsDto) {
    return await this.privacyService.updatePrivacySettings(req.user.id, settingsData);
  }

  @Post('block')
  @ApiOperation({ summary: 'Block a user' })
  @ApiResponse({ status: 201, description: 'User blocked successfully' })
  async blockUser(@Request() req, @Body() blockData: BlockedUserDto) {
    return await this.privacyService.blockUser(req.user.id, blockData);
  }

  @Delete('block/:userId')
  @ApiOperation({ summary: 'Unblock a user' })
  @ApiResponse({ status: 200, description: 'User unblocked successfully' })
  async unblockUser(@Request() req, @Param('userId') userId: string) {
    return await this.privacyService.unblockUser(req.user.id, userId);
  }

  @Get('blocked')
  @ApiOperation({ summary: 'Get blocked users' })
  @ApiResponse({ status: 200, description: 'Blocked users retrieved' })
  async getBlockedUsers(@Request() req) {
    return await this.privacyService.getBlockedUsers(req.user.id);
  }

  @Post('mute')
  @ApiOperation({ summary: 'Mute a user' })
  @ApiResponse({ status: 201, description: 'User muted successfully' })
  async muteUser(@Request() req, @Body() muteData: MutedUserDto) {
    return await this.privacyService.muteUser(req.user.id, muteData);
  }

  @Delete('mute/:userId')
  @ApiOperation({ summary: 'Unmute a user' })
  @ApiResponse({ status: 200, description: 'User unmuted successfully' })
  async unmuteUser(@Request() req, @Param('userId') userId: string) {
    return await this.privacyService.unmuteUser(req.user.id, userId);
  }

  @Get('muted')
  @ApiOperation({ summary: 'Get muted users' })
  @ApiResponse({ status: 200, description: 'Muted users retrieved' })
  async getMutedUsers(@Request() req) {
    return await this.privacyService.getMutedUsers(req.user.id);
  }

  @Post('anonymous/enable')
  @ApiOperation({ summary: 'Enable anonymous mode' })
  @ApiResponse({ status: 200, description: 'Anonymous mode enabled' })
  async enableAnonymousMode(@Request() req, @Body() anonymousData: AnonymousModeDto) {
    return await this.privacyService.enableAnonymousMode(req.user.id, anonymousData.duration);
  }

  @Post('anonymous/disable')
  @ApiOperation({ summary: 'Disable anonymous mode' })
  @ApiResponse({ status: 200, description: 'Anonymous mode disabled' })
  async disableAnonymousMode(@Request() req) {
    return await this.privacyService.disableAnonymousMode(req.user.id);
  }

  @Post('export')
  @ApiOperation({ summary: 'Export user data' })
  @ApiResponse({ status: 200, description: 'Data export initiated' })
  async exportUserData(@Request() req, @Body() exportData: DataExportDto) {
    return await this.privacyService.exportUserData(req.user.id, exportData);
  }

  @Post('delete-account')
  @ApiOperation({ summary: 'Delete user account' })
  @ApiResponse({ status: 200, description: 'Account deletion initiated' })
  async deleteUserAccount(@Request() req, @Body() body: { confirmationToken: string }) {
    return await this.privacyService.deleteUserAccount(req.user.id, body.confirmationToken);
  }

  @Get('visibility/:userId')
  @ApiOperation({ summary: 'Get user visibility settings' })
  @ApiResponse({ status: 200, description: 'Visibility settings retrieved' })
  async getUserVisibility(@Request() req, @Param('userId') userId: string) {
    return await this.privacyService.getUserVisibility(userId, req.user.id);
  }
}
