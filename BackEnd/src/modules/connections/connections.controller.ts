import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

import { ConnectionsService } from './connections.service';
import { CreateConnectionDto } from './dto/create-connection.dto';
import { UpdateConnectionDto } from './dto/update-connection.dto';
import { ConnectionResponseDto } from './dto/connection-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Connections')
@Controller('connections')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ConnectionsController {
  constructor(private readonly connectionsService: ConnectionsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new connection request' })
  @ApiResponse({ status: 201, description: 'Connection request created successfully', type: ConnectionResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 409, description: 'Connection already exists' })
  async createConnection(@Request() req: any, @Body() createDto: CreateConnectionDto): Promise<ConnectionResponseDto> {
    return this.connectionsService.createConnection(req.user.id, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user connections' })
  @ApiQuery({ name: 'status', description: 'Filter by connection status', required: false })
  @ApiQuery({ name: 'limit', description: 'Number of connections to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of connections to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Connections retrieved successfully', type: [ConnectionResponseDto] })
  async getConnections(
    @Request() req: any,
    @Query('status') status?: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<ConnectionResponseDto[]> {
    return this.connectionsService.getConnections(req.user.id, status as any, limit, offset);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get connection statistics' })
  @ApiResponse({ status: 200, description: 'Connection statistics retrieved successfully' })
  async getConnectionStats(@Request() req: any) {
    return this.connectionsService.getConnectionStats(req.user.id);
  }

  @Get('mutual/:otherUserId')
  @ApiOperation({ summary: 'Get mutual connections with another user' })
  @ApiResponse({ status: 200, description: 'Mutual connections retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getMutualConnections(@Request() req: any, @Param('otherUserId') otherUserId: string) {
    return this.connectionsService.getMutualConnections(req.user.id, otherUserId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get connection by ID' })
  @ApiResponse({ status: 200, description: 'Connection retrieved successfully', type: ConnectionResponseDto })
  @ApiResponse({ status: 404, description: 'Connection not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getConnectionById(@Request() req: any, @Param('id') id: string): Promise<ConnectionResponseDto> {
    return this.connectionsService.getConnectionById(req.user.id, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update connection status' })
  @ApiResponse({ status: 200, description: 'Connection updated successfully', type: ConnectionResponseDto })
  @ApiResponse({ status: 404, description: 'Connection not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async updateConnection(
    @Request() req: any,
    @Param('id') id: string,
    @Body() updateDto: UpdateConnectionDto,
  ): Promise<ConnectionResponseDto> {
    return this.connectionsService.updateConnection(req.user.id, id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete connection' })
  @ApiResponse({ status: 200, description: 'Connection deleted successfully' })
  @ApiResponse({ status: 404, description: 'Connection not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async deleteConnection(@Request() req: any, @Param('id') id: string): Promise<{ message: string }> {
    await this.connectionsService.deleteConnection(req.user.id, id);
    return { message: 'Connection deleted successfully' };
  }
}
