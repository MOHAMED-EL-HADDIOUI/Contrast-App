import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Messages')
@Controller('messages')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @ApiOperation({ summary: 'Send a message' })
  @ApiResponse({ status: 201, description: 'Message sent successfully', type: MessageResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createMessage(@Request() req: any, @Body() createDto: CreateMessageDto): Promise<MessageResponseDto> {
    return this.messagesService.createMessage({
      senderId: req.user.id,
      receiverId: createDto.receiverId,
      content: createDto.content,
    });
  }

  @Get('conversations')
  @ApiOperation({ summary: 'Get user conversations' })
  @ApiQuery({ name: 'limit', description: 'Number of conversations to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of conversations to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Conversations retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getConversations(
    @Request() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.messagesService.getConversations(req.user.id, limit, offset);
  }

  @Get('conversation/:otherUserId')
  @ApiOperation({ summary: 'Get messages with a specific user' })
  @ApiQuery({ name: 'limit', description: 'Number of messages to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of messages to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Messages retrieved successfully', type: [MessageResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMessages(
    @Request() req: any,
    @Param('otherUserId') otherUserId: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<MessageResponseDto[]> {
    return this.messagesService.getMessages(req.user.id, otherUserId, limit, offset);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search messages' })
  @ApiQuery({ name: 'q', description: 'Search query', required: true })
  @ApiQuery({ name: 'limit', description: 'Number of messages to return', required: false, type: Number })
  @ApiQuery({ name: 'offset', description: 'Number of messages to skip', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Search results', type: [MessageResponseDto] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async searchMessages(
    @Request() req: any,
    @Query('q') query: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ): Promise<MessageResponseDto[]> {
    return this.messagesService.searchMessages(req.user.id, query, limit, offset);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread message count' })
  @ApiResponse({ status: 200, description: 'Unread count retrieved successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUnreadCount(@Request() req: any) {
    const count = await this.messagesService.getUnreadCount(req.user.id);
    return { unreadCount: count };
  }

  @Put(':id/read')
  @ApiOperation({ summary: 'Mark message as read' })
  @ApiResponse({ status: 200, description: 'Message marked as read' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async markAsRead(@Request() req: any, @Param('id') id: string): Promise<{ message: string }> {
    await this.messagesService.markAsRead(id, req.user.id);
    return { message: 'Message marked as read' };
  }

  @Put('conversation/:otherUserId/read')
  @ApiOperation({ summary: 'Mark conversation as read' })
  @ApiResponse({ status: 200, description: 'Conversation marked as read' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async markConversationAsRead(
    @Request() req: any,
    @Param('otherUserId') otherUserId: string,
  ): Promise<{ message: string }> {
    await this.messagesService.markConversationAsRead(req.user.id, otherUserId);
    return { message: 'Conversation marked as read' };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete message' })
  @ApiResponse({ status: 200, description: 'Message deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Message not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async deleteMessage(@Request() req: any, @Param('id') id: string): Promise<{ message: string }> {
    await this.messagesService.deleteMessage(id, req.user.id);
    return { message: 'Message deleted successfully' };
  }
}
