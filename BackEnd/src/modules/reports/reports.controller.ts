import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { ReportResponseDto } from './dto/report-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ReportType } from '@prisma/client';

@ApiTags('Reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new report' })
  @ApiResponse({ status: 201, description: 'Report created successfully', type: ReportResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 409, description: 'Report already exists' })
  async createReport(@Request() req: any, @Body() createDto: CreateReportDto): Promise<ReportResponseDto> {
    return this.reportsService.createReport(req.user.id, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get reports (admin only)' })
  @ApiQuery({ name: 'userId', description: 'Filter by user ID', required: false })
  @ApiQuery({ name: 'status', description: 'Filter by status', required: false })
  @ApiQuery({ name: 'type', description: 'Filter by report type', required: false })
  @ApiQuery({ name: 'limit', description: 'Number of reports to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of reports to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Reports retrieved successfully', type: [ReportResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getReports(
    @Request() req: any,
    @Query('userId') userId?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ReportResponseDto[]> {
    const reportType = type ? type as ReportType : undefined;
    return this.reportsService.getReports(userId, status, reportType, limit, offset);
  }

  @Get('my-reports')
  @ApiOperation({ summary: 'Get reports made by current user' })
  @ApiQuery({ name: 'limit', description: 'Number of reports to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of reports to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'User reports retrieved successfully', type: [ReportResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMyReports(
    @Request() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ReportResponseDto[]> {
    return this.reportsService.getReports(req.user.id, undefined, undefined, limit, offset);
  }

  @Get('reports-about-me')
  @ApiOperation({ summary: 'Get reports about current user' })
  @ApiQuery({ name: 'limit', description: 'Number of reports to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of reports to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Reports about user retrieved successfully', type: [ReportResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getReportsAboutMe(
    @Request() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ReportResponseDto[]> {
    return this.reportsService.getReportsByUser(req.user.id, limit, offset);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get report statistics (admin only)' })
  @ApiResponse({ status: 200, description: 'Report statistics retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getReportStats(@Request() req: any) {
    return this.reportsService.getReportStats();
  }

  @Get('my-stats')
  @ApiOperation({ summary: 'Get current user report statistics' })
  @ApiResponse({ status: 200, description: 'User report statistics retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUserReportStats(@Request() req: any) {
    return this.reportsService.getUserReportStats(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get report by ID' })
  @ApiResponse({ status: 200, description: 'Report retrieved successfully', type: ReportResponseDto })
  @ApiResponse({ status: 404, description: 'Report not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getReportById(@Param('id') id: string): Promise<ReportResponseDto> {
    return this.reportsService.getReportById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update report (admin only)' })
  @ApiResponse({ status: 200, description: 'Report updated successfully', type: ReportResponseDto })
  @ApiResponse({ status: 404, description: 'Report not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateReport(
    @Param('id') id: string,
    @Body() updateDto: UpdateReportDto,
  ): Promise<ReportResponseDto> {
    return this.reportsService.updateReport(id, updateDto);
  }

  @Put(':id/resolve')
  @ApiOperation({ summary: 'Resolve report (admin only)' })
  @ApiResponse({ status: 200, description: 'Report resolved successfully', type: ReportResponseDto })
  @ApiResponse({ status: 404, description: 'Report not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async resolveReport(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: { action: string },
  ): Promise<ReportResponseDto> {
    return this.reportsService.resolveReport(id, body.action, req.user.id);
  }
}
