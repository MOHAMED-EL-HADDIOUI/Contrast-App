import { Test, TestingModule } from '@nestjs/testing';
import { AIAssistantController } from './ai-assistant.controller';
import { AIAssistantService } from './ai-assistant.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Response } from 'express';

// Extend the AIAssistantService type to include healthCheck
interface MockAIAssistantService extends Partial<AIAssistantService> {
  processUserMessage: jest.Mock;
  streamUserMessage: jest.Mock;
  getConversationHistory: jest.Mock;
  resetConversation: jest.Mock;
  submitFeedback: jest.Mock;
  escalateToHuman: jest.Mock;
  healthCheck: jest.Mock;
}

// Mock AIAssistantService
const mockAIAssistantService: MockAIAssistantService = {
  processUserMessage: jest.fn(),
  streamUserMessage: jest.fn(),
  getConversationHistory: jest.fn(),
  resetConversation: jest.fn(),
  submitFeedback: jest.fn(),
  escalateToHuman: jest.fn(),
  healthCheck: jest.fn(),
};

// Mock JWT Guard
const mockJwtAuthGuard = {
  canActivate: jest.fn(() => true),
};

describe('AIAssistantController', () => {
  let controller: AIAssistantController;
  let service: AIAssistantService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AIAssistantController],
      providers: [
        {
          provide: AIAssistantService,
          useValue: mockAIAssistantService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .compile();

    controller = module.get<AIAssistantController>(AIAssistantController);
    service = module.get<AIAssistantService>(AIAssistantService);

    // Reset mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('chat', () => {
    it('should process chat message successfully', async () => {
      const mockRequest = {
        user: { sub: 'user1' },
      };

      const mockResponse = {
        message: 'Hello! How can I help you?',
        sources: ['About Contrast'],
        suggestions: ['What activities can I do?'],
        conversationId: 'conv1',
        messageId: 'msg1',
      };

      mockAIAssistantService.processUserMessage.mockResolvedValueOnce(mockResponse);

      const chatDto = {
        message: 'Hello',
        conversationId: 'conv1',
        context: {},
      };

      const result = await controller.chat(chatDto, mockRequest);

      expect(result).toEqual(mockResponse);
      expect(service.processUserMessage).toHaveBeenCalledWith(
        'Hello',
        'user1',
        'conv1'
      );
    });
  });

  describe('streamChat', () => {
    it('should stream chat response', async () => {
      const mockRequest = {
        user: { sub: 'user1' },
      };

      const mockResponse = {
        setHeader: jest.fn(),
        write: jest.fn(),
        end: jest.fn(),
      } as unknown as Response;

      const mockStreamChunks = [
        { content: 'Hello', done: false, messageId: 'msg1' },
        { content: ' there!', done: false, messageId: 'msg1' },
        { content: '', done: true, messageId: 'msg1' },
      ];

      const mockStream = {
        [Symbol.asyncIterator]: async function* () {
          for (const chunk of mockStreamChunks) {
            yield chunk;
          }
        },
      };

      mockAIAssistantService.streamUserMessage.mockReturnValueOnce(mockStream);

      const streamDto = {
        message: 'Hello',
        conversationId: 'conv1',
      };

      await controller.streamChat(streamDto, mockRequest, mockResponse);

      expect(mockResponse.setHeader).toHaveBeenCalledWith('Content-Type', 'text/event-stream');
      expect(mockResponse.setHeader).toHaveBeenCalledWith('Cache-Control', 'no-cache');
      expect(mockResponse.setHeader).toHaveBeenCalledWith('Connection', 'keep-alive');
      expect(mockResponse.write).toHaveBeenCalledWith('data: [DONE]\n\n');
      expect(mockResponse.end).toHaveBeenCalled();
    });

    it('should handle streaming errors', async () => {
      const mockRequest = {
        user: { sub: 'user1' },
      };

      const mockResponse = {
        setHeader: jest.fn(),
        write: jest.fn(),
        end: jest.fn(),
      } as unknown as Response;

      mockAIAssistantService.streamUserMessage.mockRejectedValueOnce(
        new Error('Streaming error')
      );

      const streamDto = {
        message: 'Hello',
        conversationId: 'conv1',
      };

      await controller.streamChat(streamDto, mockRequest, mockResponse);

      expect(mockResponse.write).toHaveBeenCalledWith(
        expect.stringContaining('Sorry, I encountered an error')
      );
      expect(mockResponse.end).toHaveBeenCalled();
    });
  });

  describe('getSuggestions', () => {
    it('should return contextual suggestions', async () => {
      const mockRequest = {
        user: { sub: 'user1' },
      };

      const result = await controller.getSuggestions(mockRequest);

      expect(result).toEqual({
        suggestions: expect.arrayContaining([
          expect.any(String),
        ]),
      });
    });
  });

  describe('submitFeedback', () => {
    it('should submit feedback successfully', async () => {
      const mockRequest = {
        user: { sub: 'user1' },
      };

      mockAIAssistantService.submitFeedback.mockResolvedValueOnce(undefined);

      const feedbackDto = {
        conversationId: 'conv1',
        messageId: 'msg1',
        helpful: true,
        feedback: 'Great response!',
      };

      const result = await controller.submitFeedback(feedbackDto, mockRequest);

      expect(result).toEqual({ message: 'Thank you for your feedback!' });
      expect(service.submitFeedback).toHaveBeenCalledWith(
        'conv1',
        'msg1',
        true,
        'Great response!'
      );
    });
  });

  describe('escalateToHuman', () => {
    it('should escalate to human support successfully', async () => {
      const mockRequest = {
        user: { sub: 'user1' },
      };

      mockAIAssistantService.escalateToHuman.mockResolvedValueOnce(undefined);

      const escalateDto = {
        conversationId: 'conv1',
        reason: 'User needs help with account',
      };

      const result = await controller.escalateToHuman(escalateDto, mockRequest);

      expect(result).toEqual({
        message: 'Your conversation has been escalated to our support team. They will respond within 24 hours.',
      });
      expect(service.escalateToHuman).toHaveBeenCalledWith(
        'conv1',
        'user1',
        'User needs help with account'
      );
    });
  });

  describe('getConversationHistory', () => {
    it('should return conversation history', async () => {
      const mockRequest = {
        user: { sub: 'user1' },
      };

      const mockMessages = [
        {
          id: 'msg1',
          role: 'user' as const,
          content: 'Hello',
          timestamp: new Date(),
        },
        {
          id: 'msg2',
          role: 'assistant' as const,
          content: 'Hi there!',
          timestamp: new Date(),
          sources: ['About Contrast'],
          suggestions: ['What can I help with?'],
        },
      ];

      mockAIAssistantService.getConversationHistory.mockResolvedValueOnce(mockMessages);

      const params = { conversationId: 'conv1' };

      const result = await controller.getConversationHistory(params, mockRequest);

      expect(result).toEqual({ messages: mockMessages });
      expect(service.getConversationHistory).toHaveBeenCalledWith('conv1', 'user1');
    });
  });

  describe('resetConversation', () => {
    it('should reset conversation successfully', async () => {
      const mockRequest = {
        user: { sub: 'user1' },
      };

      mockAIAssistantService.resetConversation.mockResolvedValueOnce(undefined);

      const params = { conversationId: 'conv1' };

      const result = await controller.resetConversation(params, mockRequest);

      expect(result).toEqual({ message: 'Conversation reset successfully' });
      expect(service.resetConversation).toHaveBeenCalledWith('conv1', 'user1');
    });
  });

  describe('healthCheck', () => {
    it('should return health status', async () => {
      const mockHealthStatus = {
        ollama: true,
        rag: true,
        database: true,
      };

      mockAIAssistantService.healthCheck.mockResolvedValueOnce(mockHealthStatus);

      const result = await controller.healthCheck();

      expect(result).toEqual({
        ollama: true,
        rag: true,
        database: true,
        overall: true,
      });
    });

    it('should return false overall when any service is unhealthy', async () => {
      const mockHealthStatus = {
        ollama: false,
        rag: true,
        database: true,
      };

      mockAIAssistantService.healthCheck.mockResolvedValueOnce(mockHealthStatus);

      const result = await controller.healthCheck();

      expect(result).toEqual({
        ollama: false,
        rag: true,
        database: true,
        overall: false,
      });
    });
  });
});
