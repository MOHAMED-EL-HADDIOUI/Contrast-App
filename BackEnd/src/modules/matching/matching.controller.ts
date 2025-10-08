import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

import { MatchingService } from './matching.service';
import { CreateMatchingProfileDto } from './dto/create-matching-profile.dto';
import { UpdateMatchingProfileDto } from './dto/update-matching-profile.dto';
import { MatchingScoreResponseDto } from './dto/matching-score-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Matching')
@Controller('matching')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MatchingController {
  constructor(private readonly matchingService: MatchingService) {}

  @Post('profile')
  @ApiOperation({ summary: 'Create matching profile' })
  @ApiResponse({ status: 201, description: 'Matching profile created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 409, description: 'Profile already exists' })
  async createMatchingProfile(@Request() req: any, @Body() createDto: CreateMatchingProfileDto) {
    return this.matchingService.createMatchingProfile(req.user.id, createDto);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update matching profile' })
  @ApiResponse({ status: 200, description: 'Matching profile updated successfully' })
  @ApiResponse({ status: 404, description: 'Matching profile not found' })
  async updateMatchingProfile(@Request() req: any, @Body() updateDto: UpdateMatchingProfileDto) {
    return this.matchingService.updateMatchingProfile(req.user.id, updateDto);
  }

  @Get('profile')
  @ApiOperation({ summary: 'Get matching profile' })
  @ApiResponse({ status: 200, description: 'Matching profile retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Matching profile not found' })
  async getMatchingProfile(@Request() req: any) {
    return this.matchingService.getMatchingProfile(req.user.id);
  }

  @Get('potential')
  @ApiOperation({ summary: 'Get potential matches' })
  @ApiQuery({ name: 'limit', description: 'Number of matches to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of matches to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Potential matches retrieved successfully' })
  async getPotentialMatches(
    @Request() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.matchingService.getPotentialMatches(req.user.id, limit, offset);
  }

  @Get('score/:otherUserId')
  @ApiOperation({ summary: 'Get match score with another user' })
  @ApiResponse({ status: 200, description: 'Match score calculated successfully', type: MatchingScoreResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getMatchScore(@Request() req: any, @Param('otherUserId') otherUserId: string) {
    return this.matchingService.getMatchScore(req.user.id, otherUserId);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get match history' })
  @ApiQuery({ name: 'limit', description: 'Number of matches to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of matches to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Match history retrieved successfully' })
  async getMatchHistory(
    @Request() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.matchingService.getMatchHistory(req.user.id, limit, offset);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get matching statistics' })
  @ApiResponse({ status: 200, description: 'Matching statistics retrieved successfully' })
  async getMatchingStats(@Request() req: any) {
    return this.matchingService.getMatchingStats(req.user.id);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh potential matches' })
  @ApiResponse({ status: 200, description: 'Matches refreshed successfully' })
  async refreshMatches(@Request() req: any) {
    await this.matchingService.refreshMatches(req.user.id);
    return { message: 'Matches refreshed successfully' };
  }
}
