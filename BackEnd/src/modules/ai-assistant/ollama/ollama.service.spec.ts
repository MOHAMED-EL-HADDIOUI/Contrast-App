import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { OllamaService } from './ollama.service';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('OllamaService', () => {
  let service: OllamaService;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OllamaService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config = {
                OLLAMA_MODEL: 'deepseek-r1:1.5b',
                OLLAMA_BASE_URL: 'http://localhost:11434',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<OllamaService>(OllamaService);
    configService = module.get<ConfigService>(ConfigService);

    // Reset mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('listModels', () => {
    it('should return list of models', async () => {
      const mockModels = [
        { name: 'deepseek-r1:1.5b', modified_at: '2024-01-01', size: 1000000 },
      ];

      mockedAxios.get.mockResolvedValueOnce({
        data: { models: mockModels },
      });

      const result = await service.listModels();

      expect(result).toEqual(mockModels);
      expect(mockedAxios.get).toHaveBeenCalledWith('/api/tags');
    });

    it('should handle errors gracefully', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

      await expect(service.listModels()).rejects.toThrow('Network error');
    });
  });

  describe('pullModel', () => {
    it('should pull model successfully', async () => {
      mockedAxios.post.mockResolvedValueOnce({
        data: { status: 'success' },
      });

      await service.pullModel();

      expect(mockedAxios.post).toHaveBeenCalledWith('/api/pull', {
        name: 'deepseek-r1:1.5b',
        stream: false,
      });
    });

    it('should handle pull errors', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('Pull failed'));

      await expect(service.pullModel()).rejects.toThrow('Pull failed');
    });
  });

  describe('generateResponse', () => {
    it('should generate response successfully', async () => {
      const mockResponse = {
        model: 'deepseek-r1:1.5b',
        created_at: '2024-01-01T00:00:00Z',
        message: {
          role: 'assistant',
          content: 'Hello! How can I help you?',
        },
        done: true,
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: mockResponse,
      });

      const messages = [
        { role: 'user' as const, content: 'Hello' },
      ];

      const result = await service.generateResponse(messages);

      expect(result).toEqual(mockResponse);
      expect(mockedAxios.post).toHaveBeenCalledWith('/api/chat', {
        model: 'deepseek-r1:1.5b',
        messages,
        stream: false,
        options: {
          temperature: 0.7,
          num_predict: 512,
          context: undefined,
        },
      });
    });

    it('should handle custom options', async () => {
      const mockResponse = {
        model: 'deepseek-r1:1.5b',
        created_at: '2024-01-01T00:00:00Z',
        message: {
          role: 'assistant',
          content: 'Short response',
        },
        done: true,
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: mockResponse,
      });

      const messages = [
        { role: 'user' as const, content: 'Hello' },
      ];

      const options = {
        temperature: 0.5,
        maxTokens: 100,
        context: [1, 2, 3],
      };

      await service.generateResponse(messages, options);

      expect(mockedAxios.post).toHaveBeenCalledWith('/api/chat', {
        model: 'deepseek-r1:1.5b',
        messages,
        stream: false,
        options: {
          temperature: 0.5,
          num_predict: 100,
          context: [1, 2, 3],
        },
      });
    });
  });

  describe('generateStreamResponse', () => {
    it('should generate streaming response', async () => {
      const mockStreamData = [
        { content: 'Hello', done: false },
        { content: ' there!', done: false },
        { content: '', done: true },
      ];

      const mockStream = {
        [Symbol.asyncIterator]: async function* () {
          for (const chunk of mockStreamData) {
            yield { data: JSON.stringify(chunk) + '\n' };
          }
        },
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: mockStream,
      });

      const messages = [
        { role: 'user' as const, content: 'Hello' },
      ];

      const chunks: any[] = [];
      for await (const chunk of service.generateStreamResponse(messages)) {
        chunks.push(chunk);
      }

      expect(chunks).toHaveLength(3);
      expect(chunks[0]).toEqual({ content: 'Hello', done: false });
      expect(chunks[1]).toEqual({ content: ' there!', done: false });
      expect(chunks[2]).toEqual({ content: '', done: true });
    });
  });

  describe('getEmbedding', () => {
    it('should get embedding successfully', async () => {
      const mockEmbedding = [0.1, 0.2, 0.3, 0.4, 0.5];

      mockedAxios.post.mockResolvedValueOnce({
        data: { data: [{ embedding: mockEmbedding }] },
      });

      const result = await service.getEmbedding('test text');

      expect(result).toEqual(mockEmbedding);
      expect(mockedAxios.post).toHaveBeenCalledWith('/api/embeddings', {
        model: 'deepseek-r1:1.5b',
        prompt: 'test text',
      });
    });
  });

  describe('healthCheck', () => {
    it('should return true when healthy', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: { models: [] },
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

  describe('getFallbackResponse', () => {
    it('should return a fallback response', () => {
      const response = service.getFallbackResponse('test query');

      expect(response).toBeDefined();
      expect(typeof response).toBe('string');
      expect(response.length).toBeGreaterThan(0);
    });

    it('should return different responses for different queries', () => {
      const response1 = service.getFallbackResponse('query 1');
      const response2 = service.getFallbackResponse('query 2');

      // Should be one of the predefined responses
      const fallbackResponses = [
        "I'm currently experiencing technical difficulties, but I'm here to help! Please try again in a moment, or contact our support team for immediate assistance.",
        "I'm temporarily unavailable, but our support team is standing by to help you. You can reach them through the support section.",
        "I'm having trouble connecting right now, but I can still provide some basic help. What would you like to know about Contrast?",
      ];

      expect(fallbackResponses).toContain(response1);
      expect(fallbackResponses).toContain(response2);
    });
  });
});
