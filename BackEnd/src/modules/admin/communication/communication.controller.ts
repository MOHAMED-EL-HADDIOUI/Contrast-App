import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { CommunicationService } from './communication.service';
import { EmailCampaignDto, MassNotificationDto } from '../dto/admin.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { MarketingManagerGuard } from '../guards/admin.guard';

@Controller('admin/communication')
@UseGuards(JwtAuthGuard, MarketingManagerGuard)
export class CommunicationController {
  constructor(private readonly communicationService: CommunicationService) {}

  @Post('email-campaign')
  async createEmailCampaign(@Body() campaignDto: EmailCampaignDto) {
    return this.communicationService.createEmailCampaign(campaignDto);
  }

  @Post('mass-notification')
  async sendMassNotification(@Body() notificationDto: MassNotificationDto) {
    return this.communicationService.sendMassNotification(notificationDto);
  }
}
