import { 
  Controller, 
  Post, 
  Get, 
  Delete, 
  Body, 
  Param, 
  UseGuards, 
  Request,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { AIAssistantService } from './ai-assistant.service';
import { 
  ChatMessageDto, 
  StreamChatMessageDto, 
  FeedbackDto, 
  EscalateDto,
  ConversationHistoryDto,
  ResetConversationDto,
  ChatResponseDto,
  StreamResponseDto,
  ConversationHistoryResponseDto,
  HealthCheckResponseDto,
} from './dto/ai-assistant.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('ai-assistant')
@UseGuards(JwtAuthGuard)
export class AIAssistantController {
  constructor(private readonly aiAssistantService: AIAssistantService) {}

  @Post('chat')
  async chat(
    @Body() chatDto: ChatMessageDto,
    @Request() req: any,
  ): Promise<ChatResponseDto> {
    return this.aiAssistantService.processUserMessage(
      chatDto.message,
      req.user.sub,
      chatDto.conversationId,
    );
  }

  @Post('chat/stream')
  async streamChat(
    @Body() streamDto: StreamChatMessageDto,
    @Request() req: any,
    @Res() res: Response,
  ): Promise<void> {
    // Set headers for Server-Sent Events
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Cache-Control');

    try {
      for await (const chunk of this.aiAssistantService.streamUserMessage(
        streamDto.message,
        req.user.sub,
        streamDto.conversationId,
      )) {
        const data = JSON.stringify(chunk);
        res.write(`data: ${data}\n\n`);
        
        if (chunk.done) {
          break;
        }
      }
      
      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error) {
      res.write(`data: ${JSON.stringify({ 
        content: 'Sorry, I encountered an error. Please try again.', 
        done: true 
      })}\n\n`);
      res.end();
    }
  }

  @Get('suggestions')
  async getSuggestions(@Request() req: any): Promise<{ suggestions: string[] }> {
    // Return contextual suggestions based on user state
    const suggestions = [
      "How does Contrast's matching work?",
      "What activities can I do?",
      "How do I stay safe on Contrast?",
      "What are the premium features?",
      "How do I report inappropriate content?",
      "Can I change my matching preferences?",
    ];

    return { suggestions };
  }

  @Post('feedback')
  async submitFeedback(
    @Body() feedbackDto: FeedbackDto,
    @Request() req: any,
  ): Promise<{ message: string }> {
    await this.aiAssistantService.submitFeedback(
      feedbackDto.conversationId,
      feedbackDto.messageId,
      feedbackDto.helpful,
      req.user.sub,
      feedbackDto.feedback,
    );

    return { message: 'Thank you for your feedback!' };
  }

  @Post('escalate')
  async escalateToHuman(
    @Body() escalateDto: EscalateDto,
    @Request() req: any,
  ): Promise<{ message: string }> {
    await this.aiAssistantService.escalateToHuman(
      escalateDto.conversationId,
      req.user.sub,
      escalateDto.reason,
    );

    return { 
      message: 'Your conversation has been escalated to our support team. They will respond within 24 hours.' 
    };
  }

  @Get('conversation/:conversationId')
  async getConversationHistory(
    @Param() params: ConversationHistoryDto,
    @Request() req: any,
  ): Promise<ConversationHistoryResponseDto> {
    const messages = await this.aiAssistantService.getConversationHistory(
      params.conversationId,
      req.user.sub,
    );

    return { messages };
  }

  @Delete('conversation/:conversationId')
  async resetConversation(
    @Param() params: ResetConversationDto,
    @Request() req: any,
  ): Promise<{ message: string }> {
    await this.aiAssistantService.resetConversation(
      params.conversationId,
      req.user.sub,
    );

    return { message: 'Conversation reset successfully' };
  }

  @Get('health')
  async healthCheck(): Promise<HealthCheckResponseDto> {
    const health = await this.aiAssistantService.healthCheck();
    
    return {
      ...health,
      overall: health.ollama && health.rag && health.database,
    };
  }
}
