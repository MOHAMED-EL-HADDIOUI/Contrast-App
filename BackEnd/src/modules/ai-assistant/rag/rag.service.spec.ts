import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../common/database/prisma.service';
import { RAGService } from './rag.service';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock PrismaService
const mockPrismaService = {
  knowledgeBaseArticle: {
    upsert: jest.fn(),
    findMany: jest.fn(),
  },
  user: {
    findUnique: jest.fn(),
  },
  userBehaviorData: {
    upsert: jest.fn(),
  },
  activityParticipant: {
    findMany: jest.fn(),
  },
};

describe('RAGService', () => {
  let service: RAGService;
  let prismaService: PrismaService;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RAGService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config = {
                WEAVIATE_URL: 'http://localhost:8080',
                WEAVIATE_API_KEY: 'test-key',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<RAGService>(RAGService);
    prismaService = module.get<PrismaService>(PrismaService);
    configService = module.get<ConfigService>(ConfigService);

    // Reset mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('splitIntoChunks', () => {
    it('should split text into appropriate chunks', () => {
      const longText = 'This is a very long text that should be split into multiple chunks. '.repeat(20);
      
      // Access private method for testing
      const chunks = (service as any).splitIntoChunks(longText);

      expect(chunks).toBeDefined();
      expect(Array.isArray(chunks)).toBe(true);
      expect(chunks.length).toBeGreaterThan(1);
      
      // Each chunk should be within size limit
      chunks.forEach(chunk => {
        expect(chunk.length).toBeLessThanOrEqual(512);
      });
    });

    it('should handle short text', () => {
      const shortText = 'This is a short text.';
      
      const chunks = (service as any).splitIntoChunks(shortText);

      expect(chunks).toHaveLength(1);
      expect(chunks[0]).toBe(shortText);
    });

    it('should handle empty text', () => {
      const emptyText = '';
      
      const chunks = (service as any).splitIntoChunks(emptyText);

      expect(chunks).toHaveLength(0);
    });
  });

  describe('generateEmbedding', () => {
    it('should generate embedding successfully', async () => {
      const mockEmbedding = new Array(384).fill(0.1);

      mockedAxios.post.mockResolvedValueOnce({
        data: { data: [{ embedding: mockEmbedding }] },
      });

      const result = await (service as any).generateEmbedding('test text');

      expect(result).toEqual(mockEmbedding);
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:8080/v1/embeddings',
        {
          input: 'test text',
          model: 'sentence-transformers/all-MiniLM-L6-v2',
        },
        {
          headers: {
            'Authorization': 'Bearer test-key',
          },
        }
      );
    });

    it('should use fallback embedding on error', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('API error'));

      const result = await (service as any).generateEmbedding('test text');

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(384);
    });
  });

  describe('detectQueryIntent', () => {
    it('should detect explanation intent', () => {
      const intent = (service as any).detectQueryIntent('How does Contrast work?');
      
      expect(intent.category).toBe('user_guides');
      expect(intent.intent).toBe('explanation');
    });

    it('should detect support intent', () => {
      const intent = (service as any).detectQueryIntent('I have a problem with my account');
      
      expect(intent.category).toBe('troubleshooting');
      expect(intent.intent).toBe('support');
    });

    it('should detect safety intent', () => {
      const intent = (service as any).detectQueryIntent('Is Contrast safe to use?');
      
      expect(intent.category).toBe('policies');
      expect(intent.intent).toBe('safety');
    });

    it('should detect feature intent', () => {
      const intent = (service as any).detectQueryIntent('How does matching work?');
      
      expect(intent.category).toBe('features');
      expect(intent.intent).toBe('feature');
    });

    it('should default to general intent', () => {
      const intent = (service as any).detectQueryIntent('Random question');
      
      expect(intent.category).toBe('faqs');
      expect(intent.intent).toBe('general');
    });
  });

  describe('calculateRelevance', () => {
    it('should calculate high relevance', () => {
      const relevance = (service as any).calculateRelevance(0.9);
      
      expect(relevance).toBe('high');
    });

    it('should calculate medium relevance', () => {
      const relevance = (service as any).calculateRelevance(0.6);
      
      expect(relevance).toBe('medium');
    });

    it('should calculate low relevance', () => {
      const relevance = (service as any).calculateRelevance(0.3);
      
      expect(relevance).toBe('low');
    });
  });

  describe('semanticSearch', () => {
    it('should perform semantic search successfully', async () => {
      const mockResults = {
        data: {
          Get: {
            DocumentChunk: [
              {
                content: 'Test content',
                source: 'test.md',
                category: 'test',
                title: 'Test Title',
                tags: ['test'],
                chunkIndex: 0,
                lastUpdated: '2024-01-01T00:00:00Z',
                _additional: {
                  distance: 0.2,
                },
              },
            ],
          },
        },
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: mockResults,
      });

      const queryEmbedding = new Array(384).fill(0.1);
      const results = await (service as any).semanticSearch(queryEmbedding, 5, 0.7);

      expect(results).toHaveLength(1);
      expect(results[0].chunk.content).toBe('Test content');
      expect(results[0].score).toBe(0.8); // 1 - 0.2
      expect(results[0].relevance).toBe('high');
    });

    it('should handle empty results', async () => {
      const mockResults = {
        data: {
          Get: {
            DocumentChunk: [],
          },
        },
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: mockResults,
      });

      const queryEmbedding = new Array(384).fill(0.1);
      const results = await (service as any).semanticSearch(queryEmbedding, 5, 0.7);

      expect(results).toHaveLength(0);
    });

    it('should handle API errors', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('API error'));

      const queryEmbedding = new Array(384).fill(0.1);
      const results = await (service as any).semanticSearch(queryEmbedding, 5, 0.7);

      expect(results).toHaveLength(0);
    });
  });

  describe('keywordSearch', () => {
    it('should perform keyword search successfully', async () => {
      const mockResults = {
        data: {
          Get: {
            DocumentChunk: [
              {
                content: 'Test content about matching',
                source: 'test.md',
                category: 'test',
                title: 'Test Title',
                tags: ['test'],
                chunkIndex: 0,
                lastUpdated: '2024-01-01T00:00:00Z',
                _additional: {
                  score: 0.8,
                },
              },
            ],
          },
        },
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: mockResults,
      });

      const results = await (service as any).keywordSearch('matching', 5);

      expect(results).toHaveLength(1);
      expect(results[0].chunk.content).toBe('Test content about matching');
      expect(results[0].score).toBe(0.8);
      expect(results[0].relevance).toBe('high');
    });
  });

  describe('combineAndRerankResults', () => {
    it('should combine and rerank results', () => {
      const semanticResults = [
        {
          chunk: { content: 'Semantic result', metadata: {} },
          score: 0.8,
          relevance: 'high' as const,
        },
      ];

      const keywordResults = [
        {
          chunk: { content: 'Keyword result', metadata: {} },
          score: 0.6,
          relevance: 'medium' as const,
        },
      ];

      const combined = (service as any).combineAndRerankResults(
        semanticResults,
        keywordResults,
        5
      );

      expect(combined).toHaveLength(2);
      expect(combined[0].score).toBeGreaterThanOrEqual(combined[1].score);
    });

    it('should remove duplicates', () => {
      const semanticResults = [
        {
          chunk: { content: 'Same content', metadata: {} },
          score: 0.8,
          relevance: 'high' as const,
        },
      ];

      const keywordResults = [
        {
          chunk: { content: 'Same content', metadata: {} },
          score: 0.6,
          relevance: 'medium' as const,
        },
      ];

      const combined = (service as any).combineAndRerankResults(
        semanticResults,
        keywordResults,
        5
      );

      expect(combined).toHaveLength(1);
    });
  });

  describe('enhanceUserContext', () => {
    it('should enhance user context with profile data', async () => {
      const mockUser = {
        id: 'user1',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        politicalView: 'MODERATE',
        interests: ['hiking', 'cooking'],
        location: 'New York',
        createdAt: new Date('2024-01-01'),
      };

      const mockActivity = [
        {
          activity: {
            title: 'Hiking Trip',
            category: 'OUTDOOR',
            createdAt: new Date('2024-01-15'),
          },
        },
      ];

      mockPrismaService.user.findUnique.mockResolvedValueOnce(mockUser);
      mockPrismaService.activityParticipant.findMany.mockResolvedValueOnce(mockActivity);

      const userContext = {
        userId: 'user1',
        profile: mockUser,
      };

      const enhanced = await (service as any).enhanceUserContext(userContext);

      expect(enhanced.profile).toEqual(mockUser);
      expect(enhanced.recentActivity).toEqual(mockActivity);
    });

    it('should handle missing user', async () => {
      mockPrismaService.user.findUnique.mockResolvedValueOnce(null);

      const userContext = {
        userId: 'nonexistent',
      };

      const enhanced = await (service as any).enhanceUserContext(userContext);

      expect(enhanced).toEqual(userContext);
    });
  });

  describe('healthCheck', () => {
    it('should return true when healthy', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: { version: '1.0.0' },
      });

      const result = await service.healthCheck();

      expect(result).toBe(true);
    });

    it('should return false when unhealthy', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Connection failed'));

      const result = await service.healthCheck();

      expect(result).toBe(false);
    });
  });
});
