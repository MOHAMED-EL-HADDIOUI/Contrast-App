import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ContentModerationService } from './content-moderation.service';
import { ModerationActionDto, ContentSearchDto } from '../dto/admin.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { ContentModeratorGuard } from '../guards/admin.guard';

@Controller('admin/moderation')
@UseGuards(JwtAuthGuard, ContentModeratorGuard)
export class ContentModerationController {
  constructor(private readonly contentModerationService: ContentModerationService) {}

  @Get('queue')
  async getModerationQueue(@Query() searchDto: ContentSearchDto) {
    return this.contentModerationService.getModerationQueue(searchDto);
  }

  @Post('action')
  async performModerationAction(
    @Body() actionDto: ModerationActionDto,
    @Request() req: any,
  ) {
    return this.contentModerationService.performModerationAction(actionDto, req.user.sub);
  }

  @Get('history/:contentId')
  async getModerationHistory(@Param('contentId') contentId: string) {
    return this.contentModerationService.getModerationHistory(contentId);
  }

  @Get('stats')
  async getModerationStats() {
    return this.contentModerationService.getModerationStats();
  }
}
