import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

import { ActivitiesService } from './activities.service';
import { CreateActivityDto } from './dto/create-activity.dto';
import { UpdateActivityDto } from './dto/update-activity.dto';
import { ActivityResponseDto } from './dto/activity-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Activities')
@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new activity' })
  @ApiResponse({ status: 201, description: 'Activity created successfully', type: ActivityResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async createActivity(@Request() req: any, @Body() createDto: CreateActivityDto): Promise<ActivityResponseDto> {
    return this.activitiesService.createActivity(req.user.id, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get public activities' })
  @ApiQuery({ name: 'type', description: 'Filter by activity type', required: false })
  @ApiQuery({ name: 'location', description: 'Filter by location', required: false })
  @ApiQuery({ name: 'limit', description: 'Number of activities to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of activities to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Activities retrieved successfully', type: [ActivityResponseDto] })
  async getActivities(
    @Query('type') type?: string,
    @Query('location') location?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ActivityResponseDto[]> {
    return this.activitiesService.getActivities(type, location, limit, offset);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search activities' })
  @ApiQuery({ name: 'q', description: 'Search query', required: true })
  @ApiQuery({ name: 'type', description: 'Filter by activity type', required: false })
  @ApiQuery({ name: 'location', description: 'Filter by location', required: false })
  @ApiQuery({ name: 'limit', description: 'Number of activities to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of activities to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Search results', type: [ActivityResponseDto] })
  async searchActivities(
    @Query('q') query: string,
    @Query('type') type?: string,
    @Query('location') location?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ActivityResponseDto[]> {
    return this.activitiesService.searchActivities(query, type, location, limit, offset);
  }

  @Get('my-activities')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user activities' })
  @ApiQuery({ name: 'limit', description: 'Number of activities to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of activities to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'User activities retrieved successfully', type: [ActivityResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUserActivities(
    @Request() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ActivityResponseDto[]> {
    return this.activitiesService.getUserActivities(req.user.id, limit, offset);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get activity by ID' })
  @ApiResponse({ status: 200, description: 'Activity retrieved successfully', type: ActivityResponseDto })
  @ApiResponse({ status: 404, description: 'Activity not found' })
  async getActivityById(@Param('id') id: string): Promise<ActivityResponseDto> {
    return this.activitiesService.getActivityById(id);
  }

  @Get(':id/participants')
  @ApiOperation({ summary: 'Get activity participants' })
  @ApiResponse({ status: 200, description: 'Activity participants retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Activity not found' })
  async getActivityParticipants(@Param('id') id: string) {
    return this.activitiesService.getActivityParticipants(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update activity' })
  @ApiResponse({ status: 200, description: 'Activity updated successfully', type: ActivityResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Activity not found' })
  async updateActivity(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateDto: UpdateActivityDto,
  ): Promise<ActivityResponseDto> {
    return this.activitiesService.updateActivity(req.user.id, id, updateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete activity' })
  @ApiResponse({ status: 200, description: 'Activity deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Activity not found' })
  async deleteActivity(@Request() req: any, @Param('id') id: string): Promise<void> {
    return this.activitiesService.deleteActivity(req.user.id, id);
  }

  @Post(':id/join')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Join activity' })
  @ApiResponse({ status: 200, description: 'Successfully joined activity' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Activity not found' })
  @ApiResponse({ status: 409, description: 'Already part of activity' })
  async joinActivity(@Request() req: any, @Param('id') id: string): Promise<{ message: string }> {
    await this.activitiesService.joinActivity(req.user.id, id);
    return { message: 'Successfully joined activity' };
  }

  @Post(':id/leave')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Leave activity' })
  @ApiResponse({ status: 200, description: 'Successfully left activity' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Not part of activity' })
  async leaveActivity(@Request() req: any, @Param('id') id: string): Promise<{ message: string }> {
    await this.activitiesService.leaveActivity(req.user.id, id);
    return { message: 'Successfully left activity' };
  }
}
