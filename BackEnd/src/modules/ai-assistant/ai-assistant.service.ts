import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { OllamaService } from './ollama/ollama.service';
import { OllamaMessage} from './ollama/ollama.interface';

import { RAGService, QueryContext } from './rag/rag.service';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: string[];
  suggestions?: string[];
}

export interface ConversationContext {
  conversationId: string;
  userId: string;
  messages: ChatMessage[];
  userProfile?: any;
  recentActivity?: any[];
}

export interface AssistantResponse {
  message: string;
  sources: string[];
  suggestions: string[];
  conversationId: string;
  messageId: string;
}

@Injectable()
export class AIAssistantService {
  private readonly logger = new Logger(AIAssistantService.name);
  private readonly maxConversationHistory = 10;
  private readonly assistantName = 'Iris';

  constructor(
    private prisma: PrismaService,
    private ollamaService: OllamaService,
    private ragService: RAGService,
  ) {}

  async processUserMessage(
    message: string,
    userId: string,
    conversationId?: string
  ): Promise<AssistantResponse> {
    try {
      // Get or create conversation
      const conversation = await this.getOrCreateConversation(conversationId, userId);
      
      // Build context using RAG
      const context = await this.ragService.buildContextForQuery(message, {
        userId,
        conversationHistory: conversation.messages.slice(-5), // Last 5 messages
      });

      // Generate response using Ollama
      const response = await this.generateContextualResponse(message, context, conversation);
      
      // Save the conversation
      await this.saveConversation(conversation.conversationId, userId, [
        ...conversation.messages,
        {
          id: `user_${Date.now()}`,
          role: 'user' as const,
          content: message,
          timestamp: new Date(),
        },
        {
          id: response.messageId,
          role: 'assistant' as const,
          content: response.message,
          timestamp: new Date(),
          sources: response.sources,
          suggestions: response.suggestions,
        },
      ]);

      return response;
    } catch (error) {
      this.logger.error(`Failed to process user message: ${error.message}`);
      
      // Return fallback response
      return {
        message: this.ollamaService.getFallbackResponse(message),
        sources: [],
        suggestions: this.getFallbackSuggestions(),
        conversationId: conversationId || `conv_${Date.now()}`,
        messageId: `msg_${Date.now()}`,
      };
    }
  }

  async *streamUserMessage(
    message: string,
    userId: string,
    conversationId?: string
  ): AsyncGenerator<{ content: string; done: boolean; messageId?: string }, void, unknown> {
    try {
      // Get or create conversation
      const conversation = await this.getOrCreateConversation(conversationId, userId);
      
      // Build context using RAG
      const context = await this.ragService.buildContextForQuery(message, {
        userId,
        conversationHistory: conversation.messages.slice(-5),
      });

      // Generate streaming response
      const messageId = `msg_${Date.now()}`;
      let fullResponse = '';
      const sources: string[] = [];
      const suggestions: string[] = [];

      // Build system prompt
      const systemPrompt = this.buildSystemPrompt(context, conversation);
      
      // Stream response from Ollama
      for await (const chunk of this.ollamaService.generateStreamResponse([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message },
      ])) {
        if (chunk.message?.content) {
          fullResponse += chunk.message.content;
          yield {
            content: chunk.message.content,
            done: false,
            messageId,
          };
        }
        
        if (chunk.done) {
          // Extract sources and suggestions from response
          const { cleanResponse, extractedSources, extractedSuggestions } = this.extractMetadata(fullResponse);
          
          // Save the conversation
          await this.saveConversation(conversation.conversationId, userId, [
            ...conversation.messages,
            {
              id: `user_${Date.now()}`,
              role: 'user' as const,
              content: message,
              timestamp: new Date(),
            },
            {
              id: messageId,
              role: 'assistant' as const,
              content: cleanResponse,
              timestamp: new Date(),
              sources: extractedSources,
              suggestions: extractedSuggestions,
            },
          ]);

          yield {
            content: '',
            done: true,
            messageId,
          };
        }
      }
    } catch (error) {
      this.logger.error(`Failed to stream user message: ${error.message}`);
      
      yield {
        content: this.ollamaService.getFallbackResponse(message),
        done: true,
        messageId: `msg_${Date.now()}`,
      };
    }
  }

  async getConversationHistory(
    conversationId: string,
    userId: string
  ): Promise<ChatMessage[]> {
    try {
      const conversation = await this.prisma.conversation.findFirst({
        where: {
          id: conversationId,
          userId,
        },
        orderBy: { createdAt: 'asc' },
      });

      if (!conversation) {
        return [];
      }

      return JSON.parse(JSON.stringify(conversation.messages)) as ChatMessage[];
    } catch (error) {
      this.logger.error(`Failed to get conversation history: ${error.message}`);
      return [];
    }
  }

  async resetConversation(conversationId: string, userId: string): Promise<void> {
    try {
      await this.prisma.conversation.updateMany({
        where: {
          id: conversationId,
          userId,
        },
        data: {
          messages: [],
          updatedAt: new Date(),
        },
      });
    } catch (error) {
      this.logger.error(`Failed to reset conversation: ${error.message}`);
      throw error;
    }
  }

  async submitFeedback(
    conversationId: string,
    messageId: string,
    helpful: boolean,
    userId: string,
    feedback?: string
  ): Promise<void> {
    try {
      await this.prisma.assistantFeedback.create({
        data: {
          conversationId,
          messageId,
          helpful,
          userId,
          feedback,
          createdAt: new Date(),
        },
      });
    } catch (error) {
      this.logger.error(`Failed to submit feedback: ${error.message}`);
      throw error;
    }
  }

  async escalateToHuman(
    conversationId: string,
    userId: string,
    reason: string
  ): Promise<void> {
    try {
      // Create support ticket
      await this.prisma.supportTicket.create({
        data: {
          ticketNumber: `AI-${Date.now()}`,
          subject: 'AI Assistant Escalation',
          description: `Escalated from AI Assistant conversation ${conversationId}. Reason: ${reason}`,
          category: 'GENERAL_INQUIRY',
          priority: 'MEDIUM',
          userId,
          userEmail: '', // Will be filled from user data
          userName: '', // Will be filled from user data
          tags: ['ai-escalation'],
        },
      });

      // Log escalation
      this.logger.log(`Conversation ${conversationId} escalated to human support. Reason: ${reason}`);
    } catch (error) {
      this.logger.error(`Failed to escalate to human: ${error.message}`);
      throw error;
    }
  }

  private async getOrCreateConversation(
    conversationId: string | undefined,
    userId: string
  ): Promise<ConversationContext> {
    if (conversationId) {
      const existing = await this.prisma.conversation.findFirst({
        where: { id: conversationId, userId },
      });

      if (existing) {
        return {
          conversationId: existing.id,
          userId: existing.userId,
          messages: JSON.parse(JSON.stringify(existing.messages)) as ChatMessage[],
        };
      }
    }

    // Create new conversation
    const newConversation = await this.prisma.conversation.create({
      data: {
        userId,
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    return {
      conversationId: newConversation.id,
      userId: newConversation.userId,
      messages: [],
    };
  }

  private async generateContextualResponse(
    message: string,
    context: QueryContext,
    conversation: ConversationContext
  ): Promise<AssistantResponse> {
    const systemPrompt = this.buildSystemPrompt(context, conversation);
    
    const ollamaMessages: OllamaMessage[] = [
      { role: 'system', content: systemPrompt },
      ...conversation.messages.slice(-this.maxConversationHistory).map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
      { role: 'user', content: message },
    ];

    const response = await this.ollamaService.generateResponse(ollamaMessages);
    const { cleanResponse, extractedSources, extractedSuggestions } = this.extractMetadata(response.message.content);

    return {
      message: cleanResponse,
      sources: extractedSources,
      suggestions: extractedSuggestions,
      conversationId: conversation.conversationId,
      messageId: `msg_${Date.now()}`,
    };
  }

  private buildSystemPrompt(context: QueryContext, conversation: ConversationContext): string {
    const retrievedKnowledge = context.retrievedChunks
      .map(chunk => `Source: ${chunk.metadata.title}\nContent: ${chunk.content}`)
      .join('\n\n');

    const userInfo = context.userContext?.profile ? `
User Information:
- Name: ${context.userContext.profile.firstName} ${context.userContext.profile.lastName}
- Account Age: ${this.calculateAccountAge(context.userContext.profile.createdAt)}
- Interests: ${context.userContext.profile.interests?.join(', ') || 'Not specified'}
- Location: ${context.userContext.profile.location || 'Not specified'}
` : '';

    const conversationHistory = conversation.messages
      .slice(-5)
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n');

    return `You are ${this.assistantName}, the friendly AI assistant for Contrast, an inverse social network that connects people across differences through shared activities.

Context: ${retrievedKnowledge}

${userInfo}

Conversation History:
${conversationHistory}

Guidelines:
1. Be warm, empathetic, and encouraging
2. Explain Contrast's mission positively - we connect people across differences through shared activities
3. Use the retrieved context to provide accurate information
4. If unsure, admit it and offer to connect with support
5. Celebrate diversity and bridge-building
6. Keep responses concise (2-3 paragraphs max)
7. Use simple, inclusive language
8. Suggest actionable next steps
9. Never make assumptions about user demographics
10. Prioritize safety and privacy
11. Always end with a helpful suggestion or question

Remember: Contrast intentionally matches people who are different from each other but share common interests. This helps break down barriers and build understanding through positive shared experiences.`;
  }

  private extractMetadata(response: string): {
    cleanResponse: string;
    extractedSources: string[];
    extractedSuggestions: string[];
  } {
    // Extract sources (marked with [Source: ...])
    const sourceMatches = response.match(/\[Source: ([^\]]+)\]/g);
    const extractedSources = sourceMatches ? sourceMatches.map(match => 
      match.replace(/\[Source: |\]/g, '')
    ) : [];

    // Extract suggestions (marked with [Suggestion: ...])
    const suggestionMatches = response.match(/\[Suggestion: ([^\]]+)\]/g);
    const extractedSuggestions = suggestionMatches ? suggestionMatches.map(match => 
      match.replace(/\[Suggestion: |\]/g, '')
    ) : [];

    // Clean response by removing metadata markers
    const cleanResponse = response
      .replace(/\[Source: [^\]]+\]/g, '')
      .replace(/\[Suggestion: [^\]]+\]/g, '')
      .trim();

    return {
      cleanResponse,
      extractedSources,
      extractedSuggestions,
    };
  }

  private async saveConversation(
    conversationId: string,
    userId: string,
    messages: ChatMessage[]
  ): Promise<void> {
    try {
      await this.prisma.conversation.upsert({
        where: { id: conversationId },
        update: {
          messages: messages as any,
          updatedAt: new Date(),
        },
        create: {
          id: conversationId,
          userId,
          messages: messages as any,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
    } catch (error) {
      this.logger.error(`Failed to save conversation: ${error.message}`);
      throw error;
    }
  }

  private calculateAccountAge(createdAt: Date): string {
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays < 1) return 'Less than a day';
    if (diffInDays < 7) return `${diffInDays} days`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months`;
    return `${Math.floor(diffInDays / 365)} years`;
  }

  private getFallbackSuggestions(): string[] {
    return [
      "How does Contrast's matching work?",
      "What activities can I do?",
      "How do I stay safe on Contrast?",
      "Contact support",
    ];
  }

  async healthCheck(): Promise<{
    ollama: boolean;
    rag: boolean;
    database: boolean;
  }> {
    const [ollama, rag, database] = await Promise.all([
      this.ollamaService.healthCheck(),
      this.ragService.healthCheck(),
      this.checkDatabaseHealth(),
    ]);

    return { ollama, rag, database };
  }

  private async checkDatabaseHealth(): Promise<boolean> {
    try {
      await this.prisma.user.count();
      return true;
    } catch (error) {
      return false;
    }
  }
}
