import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SafetyTrustService } from './safety-trust.service';
import {
  IdentityVerificationDto,
  BackgroundCheckDto,
  TrustedContactDto,
  SafetyCheckInDto,
  EmergencyAlertDto,
} from './dto/safety.dto';

@ApiTags('Safety & Trust')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('safety')
export class SafetyController {
  constructor(private readonly safetyService: SafetyTrustService) {}

  @Post('verification')
  @ApiOperation({ summary: 'Initiate identity verification' })
  @ApiResponse({ status: 201, description: 'Verification initiated successfully' })
  async initiateVerification(@Request() req, @Body() verificationData: IdentityVerificationDto) {
    return await this.safetyService.initiateIdentityVerification(req.user.id, verificationData);
  }

  @Get('verification/status')
  @ApiOperation({ summary: 'Get verification status' })
  @ApiResponse({ status: 200, description: 'Verification status retrieved' })
  async getVerificationStatus(@Request() req) {
    return await this.safetyService.getVerificationStatus(req.user.id);
  }

  @Post('background-check')
  @ApiOperation({ summary: 'Initiate background check' })
  @ApiResponse({ status: 201, description: 'Background check initiated successfully' })
  async initiateBackgroundCheck(@Request() req, @Body() checkData: BackgroundCheckDto) {
    return await this.safetyService.initiateBackgroundCheck(req.user.id, checkData);
  }

  @Get('background-check/status')
  @ApiOperation({ summary: 'Get background check status' })
  @ApiResponse({ status: 200, description: 'Background check status retrieved' })
  async getBackgroundCheckStatus(@Request() req) {
    return await this.safetyService.getBackgroundCheckStatus(req.user.id);
  }

  @Post('trusted-contacts')
  @ApiOperation({ summary: 'Add trusted contact' })
  @ApiResponse({ status: 201, description: 'Trusted contact added successfully' })
  async addTrustedContact(@Request() req, @Body() contactData: TrustedContactDto) {
    return await this.safetyService.addTrustedContact(req.user.id, contactData);
  }

  @Get('trusted-contacts')
  @ApiOperation({ summary: 'Get trusted contacts' })
  @ApiResponse({ status: 200, description: 'Trusted contacts retrieved' })
  async getTrustedContacts(@Request() req) {
    return await this.safetyService.getTrustedContacts(req.user.id);
  }

  @Delete('trusted-contacts/:contactId')
  @ApiOperation({ summary: 'Remove trusted contact' })
  @ApiResponse({ status: 200, description: 'Trusted contact removed successfully' })
  async removeTrustedContact(@Request() req, @Param('contactId') contactId: string) {
    // Implementation for removing trusted contact
    return { message: 'Trusted contact removed' };
  }

  @Post('check-in')
  @ApiOperation({ summary: 'Create safety check-in' })
  @ApiResponse({ status: 201, description: 'Safety check-in created successfully' })
  async createSafetyCheckIn(@Request() req, @Body() checkInData: SafetyCheckInDto) {
    return await this.safetyService.createSafetyCheckIn(req.user.id, checkInData);
  }

  @Put('check-in/:checkInId/complete')
  @ApiOperation({ summary: 'Complete safety check-in' })
  @ApiResponse({ status: 200, description: 'Safety check-in completed successfully' })
  async completeSafetyCheckIn(@Param('checkInId') checkInId: string) {
    return await this.safetyService.completeSafetyCheckIn(checkInId);
  }

  @Get('check-ins')
  @ApiOperation({ summary: 'Get safety check-ins' })
  @ApiResponse({ status: 200, description: 'Safety check-ins retrieved' })
  async getSafetyCheckIns(@Request() req) {
    return await this.safetyService.getSafetyCheckIns(req.user.id);
  }

  @Post('emergency')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Trigger emergency alert' })
  @ApiResponse({ status: 200, description: 'Emergency alert triggered successfully' })
  async triggerEmergencyAlert(@Request() req, @Body() alertData: EmergencyAlertDto) {
    return await this.safetyService.triggerEmergencyAlert(req.user.id, alertData.type);
  }

  @Get('safety-score')
  @ApiOperation({ summary: 'Get user safety score' })
  @ApiResponse({ status: 200, description: 'Safety score retrieved' })
  async getSafetyScore(@Request() req) {
    const score = await this.safetyService.getUserSafetyScore(req.user.id);
    return { userId: req.user.id, safetyScore: score };
  }
}
