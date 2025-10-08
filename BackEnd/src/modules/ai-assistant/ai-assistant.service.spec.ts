import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../common/database/prisma.service';
import { OllamaService } from './ollama/ollama.service';
import { RAGService } from './rag/rag.service';
import { AIAssistantService } from './ai-assistant.service';

// Mock services
const mockOllamaService = {
  generateResponse: jest.fn(),
  generateStreamResponse: jest.fn(),
  getFallbackResponse: jest.fn(),
  healthCheck: jest.fn(),
};

const mockRAGService = {
  buildContextForQuery: jest.fn(),
  healthCheck: jest.fn(),
};

const mockPrismaService = {
  conversation: {
    findFirst: jest.fn(),
    upsert: jest.fn(),
    updateMany: jest.fn(),
  },
  assistantFeedback: {
    create: jest.fn(),
  },
  supportTicket: {
    create: jest.fn(),
  },
  user: {
    findUnique: jest.fn(),
    count: jest.fn(),
  },
};

describe('AIAssistantService', () => {
  let service: AIAssistantService;
  let ollamaService: OllamaService;
  let ragService: RAGService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AIAssistantService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: OllamaService,
          useValue: mockOllamaService,
        },
        {
          provide: RAGService,
          useValue: mockRAGService,
        },
      ],
    }).compile();

    service = module.get<AIAssistantService>(AIAssistantService);
    ollamaService = module.get<OllamaService>(OllamaService);
    ragService = module.get<RAGService>(RAGService);
    prismaService = module.get<PrismaService>(PrismaService);

    // Reset mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processUserMessage', () => {
    it('should process user message successfully', async () => {
      const mockConversation = {
        conversationId: 'conv1',
        userId: 'user1',
        messages: [],
      };

      const mockContext = {
        retrievedChunks: [
          {
            id: 'chunk1',
            content: 'Test content',
            metadata: {
              source: 'test.md',
              category: 'test',
              title: 'Test Title',
              lastUpdated: new Date(),
              tags: ['test'],
            },
          },
        ],
        userContext: {
          userId: 'user1',
          profile: { firstName: 'John' },
        },
      };

      const mockOllamaResponse = {
        message: {
          content: 'Hello John! How can I help you?',
        },
      };

      mockPrismaService.conversation.findFirst.mockResolvedValueOnce(null);
      mockPrismaService.conversation.upsert.mockResolvedValueOnce({
        id: 'conv1',
        userId: 'user1',
        messages: [],
      });
      mockRAGService.buildContextForQuery.mockResolvedValueOnce(mockContext);
      mockOllamaService.generateResponse.mockResolvedValueOnce(mockOllamaResponse);

      const result = await service.processUserMessage(
        'Hello',
        'user1',
        'conv1'
      );

      expect(result).toBeDefined();
      expect(result.message).toBe('Hello John! How can I help you?');
      expect(result.conversationId).toBe('conv1');
      expect(result.messageId).toBeDefined();
    });

    it('should handle errors and return fallback response', async () => {
      mockPrismaService.conversation.findFirst.mockRejectedValueOnce(
        new Error('Database error')
      );
      mockOllamaService.getFallbackResponse.mockReturnValueOnce(
        'Sorry, I encountered an error.'
      );

      const result = await service.processUserMessage(
        'Hello',
        'user1',
        'conv1'
      );

      expect(result.message).toBe('Sorry, I encountered an error.');
      expect(result.sources).toEqual([]);
      expect(result.suggestions).toBeDefined();
    });
  });

  describe('streamUserMessage', () => {
    it('should stream user message successfully', async () => {
      const mockConversation = {
        conversationId: 'conv1',
        userId: 'user1',
        messages: [],
      };

      const mockContext = {
        retrievedChunks: [],
        userContext: { userId: 'user1' },
      };

      const mockStreamChunks = [
        { message: { content: 'Hello' }, done: false },
        { message: { content: ' there!' }, done: false },
        { done: true },
      ];

      mockPrismaService.conversation.findFirst.mockResolvedValueOnce(null);
      mockPrismaService.conversation.upsert.mockResolvedValueOnce({
        id: 'conv1',
        userId: 'user1',
        messages: [],
      });
      mockRAGService.buildContextForQuery.mockResolvedValueOnce(mockContext);

      const mockStream = {
        [Symbol.asyncIterator]: async function* () {
          for (const chunk of mockStreamChunks) {
            yield chunk;
          }
        },
      };

      mockOllamaService.generateStreamResponse.mockReturnValueOnce(mockStream);

      const chunks: any[] = [];
      for await (const chunk of service.streamUserMessage(
        'Hello',
        'user1',
        'conv1'
      )) {
        chunks.push(chunk);
      }

      expect(chunks).toHaveLength(3);
      expect(chunks[0].content).toBe('Hello');
      expect(chunks[1].content).toBe(' there!');
      expect(chunks[2].done).toBe(true);
    });
  });

  describe('getConversationHistory', () => {
    it('should return conversation history', async () => {
      const mockMessages = [
        {
          id: 'msg1',
          role: 'user',
          content: 'Hello',
          timestamp: new Date(),
        },
        {
          id: 'msg2',
          role: 'assistant',
          content: 'Hi there!',
          timestamp: new Date(),
        },
      ];

      mockPrismaService.conversation.findFirst.mockResolvedValueOnce({
        id: 'conv1',
        userId: 'user1',
        messages: mockMessages,
      });

      const result = await service.getConversationHistory('conv1', 'user1');

      expect(result).toEqual(mockMessages);
    });

    it('should return empty array for non-existent conversation', async () => {
      mockPrismaService.conversation.findFirst.mockResolvedValueOnce(null);

      const result = await service.getConversationHistory('conv1', 'user1');

      expect(result).toEqual([]);
    });
  });

  describe('resetConversation', () => {
    it('should reset conversation successfully', async () => {
      mockPrismaService.conversation.updateMany.mockResolvedValueOnce({
        count: 1,
      });

      await service.resetConversation('conv1', 'user1');

      expect(mockPrismaService.conversation.updateMany).toHaveBeenCalledWith({
        where: {
          id: 'conv1',
          userId: 'user1',
        },
        data: {
          messages: [],
          updatedAt: expect.any(Date),
        },
      });
    });
  });

  describe('submitFeedback', () => {
    it('should submit feedback successfully', async () => {
      mockPrismaService.assistantFeedback.create.mockResolvedValueOnce({
        id: 'feedback1',
        conversationId: 'conv1',
        messageId: 'msg1',
        helpful: true,
        feedback: 'Great response!',
        createdAt: new Date(),
      });

      await service.submitFeedback('conv1', 'msg1', true, 'Great response!');

      expect(mockPrismaService.assistantFeedback.create).toHaveBeenCalledWith({
        data: {
          conversationId: 'conv1',
          messageId: 'msg1',
          helpful: true,
          feedback: 'Great response!',
          createdAt: expect.any(Date),
        },
      });
    });
  });

  describe('escalateToHuman', () => {
    it('should escalate to human support successfully', async () => {
      mockPrismaService.supportTicket.create.mockResolvedValueOnce({
        id: 'ticket1',
        ticketNumber: 'AI-1234567890',
        subject: 'AI Assistant Escalation',
        description: 'Escalated from AI Assistant conversation conv1. Reason: User needs help',
        category: 'GENERAL_INQUIRY',
        priority: 'MEDIUM',
        userId: 'user1',
        userEmail: '',
        userName: '',
        tags: ['ai-escalation'],
      });

      await service.escalateToHuman('conv1', 'user1', 'User needs help');

      expect(mockPrismaService.supportTicket.create).toHaveBeenCalledWith({
        data: {
          ticketNumber: expect.stringMatching(/^AI-\d+$/),
          subject: 'AI Assistant Escalation',
          description: 'Escalated from AI Assistant conversation conv1. Reason: User needs help',
          category: 'GENERAL_INQUIRY',
          priority: 'MEDIUM',
          userId: 'user1',
          userEmail: '',
          userName: '',
          tags: ['ai-escalation'],
        },
      });
    });
  });

  describe('buildSystemPrompt', () => {
    it('should build system prompt with context', () => {
      const mockContext = {
        retrievedChunks: [
          {
            id: 'chunk1',
            content: 'Contrast is a social platform',
            metadata: {
              source: 'about.md',
              category: 'platform_info',
              title: 'About Contrast',
              lastUpdated: new Date(),
              tags: ['platform'],
            },
          },
        ],
        userContext: {
          userId: 'user1',
          profile: {
            firstName: 'John',
            lastName: 'Doe',
            createdAt: new Date('2024-01-01'),
          },
        },
      };

      const mockConversation = {
        conversationId: 'conv1',
        userId: 'user1',
        messages: [
          {
            id: 'msg1',
            role: 'user',
            content: 'Hello',
            timestamp: new Date(),
          },
        ],
      };

      const prompt = (service as any).buildSystemPrompt(mockContext, mockConversation);

      expect(prompt).toContain('Iris');
      expect(prompt).toContain('Contrast');
      expect(prompt).toContain('John');
      expect(prompt).toContain('Contrast is a social platform');
    });
  });

  describe('extractMetadata', () => {
    it('should extract sources and suggestions from response', () => {
      const response = 'Hello! [Source: About Contrast] This is helpful. [Suggestion: Try this feature]';

      const result = (service as any).extractMetadata(response);

      expect(result.cleanResponse).toBe('Hello! This is helpful.');
      expect(result.extractedSources).toEqual(['About Contrast']);
      expect(result.extractedSuggestions).toEqual(['Try this feature']);
    });

    it('should handle response without metadata', () => {
      const response = 'Hello! This is a simple response.';

      const result = (service as any).extractMetadata(response);

      expect(result.cleanResponse).toBe('Hello! This is a simple response.');
      expect(result.extractedSources).toEqual([]);
      expect(result.extractedSuggestions).toEqual([]);
    });
  });

  describe('calculateAccountAge', () => {
    it('should calculate account age correctly', () => {
      const createdAt = new Date('2024-01-01');
      const age = (service as any).calculateAccountAge(createdAt);

      expect(age).toBeDefined();
      expect(typeof age).toBe('string');
    });

    it('should handle recent accounts', () => {
      const createdAt = new Date();
      const age = (service as any).calculateAccountAge(createdAt);

      expect(age).toBe('Less than a day');
    });
  });

  describe('healthCheck', () => {
    it('should return health status of all services', async () => {
      mockOllamaService.healthCheck.mockResolvedValueOnce(true);
      mockRAGService.healthCheck.mockResolvedValueOnce(true);
      mockPrismaService.user.count.mockResolvedValueOnce(10);

      const result = await service.healthCheck();

      expect(result).toEqual({
        ollama: true,
        rag: true,
        database: true,
      });
    });

    it('should handle service failures', async () => {
      mockOllamaService.healthCheck.mockResolvedValueOnce(false);
      mockRAGService.healthCheck.mockResolvedValueOnce(true);
      mockPrismaService.user.count.mockResolvedValueOnce(10);

      const result = await service.healthCheck();

      expect(result).toEqual({
        ollama: false,
        rag: true,
        database: true,
      });
    });
  });
});
