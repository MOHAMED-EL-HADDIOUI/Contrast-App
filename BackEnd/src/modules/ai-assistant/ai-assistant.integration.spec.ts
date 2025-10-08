import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../../common/database/database.module';
import { AIAssistantModule } from './ai-assistant.module';
import { AIAssistantController } from './ai-assistant.controller';
import { AIAssistantService } from './ai-assistant.service';
import { OllamaService } from './ollama/ollama.service';
import { RAGService } from './rag/rag.service';
import { ContextualAssistanceService } from './contextual-assistance/contextual-assistance.service';
import * as request from 'supertest';

describe('AIAssistant Integration Tests', () => {
  let app: INestApplication;
  let service: AIAssistantService;
  let ollamaService: OllamaService;
  let ragService: RAGService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        PrismaModule,
        AIAssistantModule,
      ],
    })
      .overrideProvider(OllamaService)
      .useValue({
        generateResponse: jest.fn(),
        generateStreamResponse: jest.fn(),
        getFallbackResponse: jest.fn(),
        healthCheck: jest.fn(),
      })
      .overrideProvider(RAGService)
      .useValue({
        buildContextForQuery: jest.fn(),
        healthCheck: jest.fn(),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    service = moduleFixture.get<AIAssistantService>(AIAssistantService);
    ollamaService = moduleFixture.get<OllamaService>(OllamaService);
    ragService = moduleFixture.get<RAGService>(RAGService);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Health Check Endpoint', () => {
    it('should return health status', async () => {
      (ollamaService.healthCheck as jest.Mock).mockResolvedValue(true);
      (ragService.healthCheck as jest.Mock).mockResolvedValue(true);

      const response = await request(app.getHttpServer())
        .get('/ai-assistant/health')
        .expect(200);

      expect(response.body).toEqual({
        ollama: true,
        rag: true,
        database: true,
        overall: true,
      });
    });

    it('should return false overall when services are unhealthy', async () => {
      (ollamaService.healthCheck as jest.Mock).mockResolvedValue(false);
      (ragService.healthCheck as jest.Mock).mockResolvedValue(true);

      const response = await request(app.getHttpServer())
        .get('/ai-assistant/health')
        .expect(200);

      expect(response.body.overall).toBe(false);
    });
  });

  describe('Chat Endpoint', () => {
    it('should process chat message', async () => {
      const mockResponse = {
        message: {
          content: 'Hello! How can I help you?',
        },
      };

      const mockContext = {
        retrievedChunks: [],
        userContext: { userId: 'user1' },
      };

      (ragService.buildContextForQuery as jest.Mock).mockResolvedValue(mockContext);
      (ollamaService.generateResponse as jest.Mock).mockResolvedValue(mockResponse);

      const response = await request(app.getHttpServer())
        .post('/ai-assistant/chat')
        .send({
          message: 'Hello',
          conversationId: 'conv1',
        })
        .set('Authorization', 'Bearer test-token')
        .expect(201);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('sources');
      expect(response.body).toHaveProperty('suggestions');
      expect(response.body).toHaveProperty('conversationId');
      expect(response.body).toHaveProperty('messageId');
    });

    it('should handle chat errors gracefully', async () => {
      (ragService.buildContextForQuery as jest.Mock).mockRejectedValue(
        new Error('RAG service error')
      );
      (ollamaService.getFallbackResponse as jest.Mock).mockReturnValue(
        'Sorry, I encountered an error.'
      );

      const response = await request(app.getHttpServer())
        .post('/ai-assistant/chat')
        .send({
          message: 'Hello',
        })
        .set('Authorization', 'Bearer test-token')
        .expect(201);

      expect(response.body.message).toBe('Sorry, I encountered an error.');
    });
  });

  describe('Suggestions Endpoint', () => {
    it('should return contextual suggestions', async () => {
      const response = await request(app.getHttpServer())
        .get('/ai-assistant/suggestions')
        .set('Authorization', 'Bearer test-token')
        .expect(200);

      expect(response.body).toHaveProperty('suggestions');
      expect(Array.isArray(response.body.suggestions)).toBe(true);
      expect(response.body.suggestions.length).toBeGreaterThan(0);
    });
  });

  describe('Feedback Endpoint', () => {
    it('should submit feedback successfully', async () => {
      const response = await request(app.getHttpServer())
        .post('/ai-assistant/feedback')
        .send({
          conversationId: 'conv1',
          messageId: 'msg1',
          helpful: true,
          feedback: 'Great response!',
        })
        .set('Authorization', 'Bearer test-token')
        .expect(201);

      expect(response.body).toEqual({
        message: 'Thank you for your feedback!',
      });
    });

    it('should handle feedback without optional field', async () => {
      const response = await request(app.getHttpServer())
        .post('/ai-assistant/feedback')
        .send({
          conversationId: 'conv1',
          messageId: 'msg1',
          helpful: false,
        })
        .set('Authorization', 'Bearer test-token')
        .expect(201);

      expect(response.body).toEqual({
        message: 'Thank you for your feedback!',
      });
    });
  });

  describe('Escalate Endpoint', () => {
    it('should escalate to human support', async () => {
      const response = await request(app.getHttpServer())
        .post('/ai-assistant/escalate')
        .send({
          conversationId: 'conv1',
          reason: 'User needs help with account',
        })
        .set('Authorization', 'Bearer test-token')
        .expect(201);

      expect(response.body).toEqual({
        message: 'Your conversation has been escalated to our support team. They will respond within 24 hours.',
      });
    });
  });

  describe('Conversation History Endpoint', () => {
    it('should return conversation history', async () => {
      const response = await request(app.getHttpServer())
        .get('/ai-assistant/conversation/conv1')
        .set('Authorization', 'Bearer test-token')
        .expect(200);

      expect(response.body).toHaveProperty('messages');
      expect(Array.isArray(response.body.messages)).toBe(true);
    });
  });

  describe('Reset Conversation Endpoint', () => {
    it('should reset conversation', async () => {
      const response = await request(app.getHttpServer())
        .delete('/ai-assistant/conversation/conv1')
        .set('Authorization', 'Bearer test-token')
        .expect(200);

      expect(response.body).toEqual({
        message: 'Conversation reset successfully',
      });
    });
  });

  describe('Validation Tests', () => {
    it('should validate chat message DTO', async () => {
      const response = await request(app.getHttpServer())
        .post('/ai-assistant/chat')
        .send({
          message: '', // Empty message should fail validation
        })
        .set('Authorization', 'Bearer test-token')
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should validate feedback DTO', async () => {
      const response = await request(app.getHttpServer())
        .post('/ai-assistant/feedback')
        .send({
          conversationId: 'conv1',
          messageId: 'msg1',
          helpful: 'invalid', // Should be boolean
        })
        .set('Authorization', 'Bearer test-token')
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should validate escalate DTO', async () => {
      const response = await request(app.getHttpServer())
        .post('/ai-assistant/escalate')
        .send({
          conversationId: 'conv1',
          reason: 'Short', // Should be at least 10 characters
        })
        .set('Authorization', 'Bearer test-token')
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
  });

  describe('Authentication Tests', () => {
    it('should require authentication for chat endpoint', async () => {
      await request(app.getHttpServer())
        .post('/ai-assistant/chat')
        .send({
          message: 'Hello',
        })
        .expect(401);
    });

    it('should require authentication for suggestions endpoint', async () => {
      await request(app.getHttpServer())
        .get('/ai-assistant/suggestions')
        .expect(401);
    });

    it('should require authentication for feedback endpoint', async () => {
      await request(app.getHttpServer())
        .post('/ai-assistant/feedback')
        .send({
          conversationId: 'conv1',
          messageId: 'msg1',
          helpful: true,
        })
        .expect(401);
    });
  });

  describe('Error Handling Tests', () => {
    it('should handle service errors gracefully', async () => {
      (service.processUserMessage as jest.Mock).mockRejectedValue(
        new Error('Service error')
      );

      const response = await request(app.getHttpServer())
        .post('/ai-assistant/chat')
        .send({
          message: 'Hello',
        })
        .set('Authorization', 'Bearer test-token')
        .expect(201); // Should return fallback response, not error

      expect(response.body.message).toContain('Sorry');
    });

    it('should handle database errors gracefully', async () => {
      (service.getConversationHistory as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app.getHttpServer())
        .get('/ai-assistant/conversation/conv1')
        .set('Authorization', 'Bearer test-token')
        .expect(200);

      expect(response.body.messages).toEqual([]);
    });
  });
});
