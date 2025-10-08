import { IsString, IsOptional, IsBoolean, IsUUID, MinLength, MaxLength } from 'class-validator';

export class ChatMessageDto {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  message: string;

  @IsOptional()
  @IsUUID()
  conversationId?: string;

  @IsOptional()
  context?: Record<string, any>;
}

export class StreamChatMessageDto {
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  message: string;

  @IsOptional()
  @IsUUID()
  conversationId?: string;
}

export class FeedbackDto {
  @IsUUID()
  conversationId: string;

  @IsUUID()
  messageId: string;

  @IsBoolean()
  helpful: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  feedback?: string;
}

export class EscalateDto {
  @IsUUID()
  conversationId: string;

  @IsString()
  @MinLength(10)
  @MaxLength(500)
  reason: string;
}

export class ConversationHistoryDto {
  @IsUUID()
  conversationId: string;
}

export class ResetConversationDto {
  @IsUUID()
  conversationId: string;
}

export class ChatResponseDto {
  message: string;
  sources: string[];
  suggestions: string[];
  conversationId: string;
  messageId: string;
}

export class StreamResponseDto {
  content: string;
  done: boolean;
  messageId?: string;
}

export class ConversationHistoryResponseDto {
  messages: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    sources?: string[];
    suggestions?: string[];
  }>;
}

export class HealthCheckResponseDto {
  ollama: boolean;
  rag: boolean;
  database: boolean;
  overall: boolean;
}
