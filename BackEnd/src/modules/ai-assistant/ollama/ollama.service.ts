import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { OllamaMessage, OllamaResponse, OllamaStreamResponse } from '../ollama/ollama.interface';

@Injectable()
export class OllamaService implements OnModuleInit {
  private readonly logger = new Logger(OllamaService.name);
  private readonly httpClient: AxiosInstance;
  private readonly modelName: string;
  private readonly baseUrl: string;
  private readonly isEnabled: boolean;
  private isModelLoaded = false;

  constructor(private configService: ConfigService) {
    const ollamaConfig = this.configService.get('ollama');
    this.isEnabled = ollamaConfig?.enabled ?? false;
    this.modelName = ollamaConfig?.model || 'deepseek-r1:1.5b';
    this.baseUrl = ollamaConfig?.baseUrl || 'http://localhost:11434';
    
    this.httpClient = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async onModuleInit() {
    if (this.isEnabled) {
      await this.ensureModelLoaded();
    } else {
      this.logger.log('Ollama service is disabled');
    }
  }

  async ensureModelLoaded(): Promise<void> {
    if (!this.isEnabled) {
      this.logger.log('Ollama service is disabled, skipping model loading');
      return;
    }
    
    try {
      // Check if model is available
      const models = await this.listModels();
      const modelExists = models.some(model => model.name === this.modelName);
      
      if (!modelExists) {
        this.logger.log(`Model ${this.modelName} not found. Pulling model...`);
        await this.pullModel();
      }
      
      // Warm up the model with a simple request
      await this.generateResponse([
        { role: 'user', content: 'Hello' }
      ], { stream: false });
      
      this.isModelLoaded = true;
      this.logger.log(`Ollama model ${this.modelName} is ready`);
    } catch (error) {
      this.logger.error(`Failed to initialize Ollama model: ${error.message}`);
      this.logger.log('Continuing without Ollama service');
    }
  }

  async listModels(): Promise<Array<{ name: string; modified_at: string; size: number }>> {
    if (!this.isEnabled) {
      return [];
    }
    
    try {
      const response = await this.httpClient.get('/api/tags');
      return response.data.models || [];
    } catch (error) {
      this.logger.error(`Failed to list models: ${error.message}`);
      throw error;
    }
  }

  async pullModel(): Promise<void> {
    if (!this.isEnabled) {
      return;
    }
    
    try {
      this.logger.log(`Pulling model ${this.modelName}...`);
      const response = await this.httpClient.post('/api/pull', {
        name: this.modelName,
        stream: false,
      });
      
      this.logger.log(`Model ${this.modelName} pulled successfully`);
    } catch (error) {
      this.logger.error(`Failed to pull model: ${error.message}`);
      throw error;
    }
  }

  async generateResponse(
    messages: OllamaMessage[],
    options: {
      stream?: boolean;
      temperature?: number;
      maxTokens?: number;
      context?: number[];
    } = {}
  ): Promise<OllamaResponse> {
    if (!this.isEnabled) {
      return {
        model: this.modelName,
        created_at: new Date().toISOString(),
        message: {
          role: 'assistant',
          content: this.getFallbackResponse('AI service is currently disabled')
        },
        done: true,
        total_duration: 0,
        load_duration: 0,
        prompt_eval_count: 0,
        prompt_eval_duration: 0,
        eval_count: 0,
        eval_duration: 0
      };
    }
    
    if (!this.isModelLoaded) {
      await this.ensureModelLoaded();
    }

    try {
      const requestBody = {
        model: this.modelName,
        messages,
        stream: false,
        options: {
          temperature: options.temperature || 0.7,
          num_predict: options.maxTokens || 512,
          context: options.context,
        },
      };

      const response = await this.httpClient.post('/api/chat', requestBody);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to generate response: ${error.message}`);
      // Return fallback response instead of throwing error
      return {
        model: this.modelName,
        created_at: new Date().toISOString(),
        message: {
          role: 'assistant',
          content: this.getFallbackResponse(messages[messages.length - 1]?.content || 'Unknown error occurred')
        },
        done: true,
        total_duration: 0,
        load_duration: 0,
        prompt_eval_count: 0,
        prompt_eval_duration: 0,
        eval_count: 0,
        eval_duration: 0
      };
    }
  }

  async *generateStreamResponse(
    messages: OllamaMessage[],
    options: {
      temperature?: number;
      maxTokens?: number;
      context?: number[];
    } = {}
  ): AsyncGenerator<OllamaStreamResponse, void, unknown> {
    if (!this.isEnabled) {
      yield {
        model: this.modelName,
        created_at: new Date().toISOString(),
        message: {
          role: 'assistant',
          content: this.getFallbackResponse('AI service is currently disabled')
        },
        done: true
      };
      return;
    }
    
    if (!this.isModelLoaded) {
      await this.ensureModelLoaded();
    }

    try {
      const requestBody = {
        model: this.modelName,
        messages,
        stream: true,
        options: {
          temperature: options.temperature || 0.7,
          num_predict: options.maxTokens || 512,
          context: options.context,
        },
      };

      const response = await this.httpClient.post('/api/chat', requestBody, {
        responseType: 'stream',
      });

      for await (const chunk of this.parseStreamResponse(response.data)) {
        yield chunk;
      }
    } catch (error) {
      this.logger.error(`Failed to generate stream response: ${error.message}`);
      // Yield fallback response
      yield {
        model: this.modelName,
        created_at: new Date().toISOString(),
        message: {
          role: 'assistant',
          content: this.getFallbackResponse(messages[messages.length - 1]?.content || 'Unknown error occurred')
        },
        done: true
      };
    }
  }

  private async *parseStreamResponse(stream: any): AsyncGenerator<OllamaStreamResponse, void, unknown> {
    const decoder = new TextDecoder();
    let buffer = '';

    for await (const chunk of stream) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.trim()) {
          try {
            const data = JSON.parse(line);
            yield data;
          } catch (error) {
            this.logger.warn(`Failed to parse stream chunk: ${line}`);
          }
        }
      }
    }
  }

  async getModelInfo(): Promise<any> {
    if (!this.isEnabled) {
      return {};
    }
    
    try {
      const response = await this.httpClient.post('/api/show', {
        name: this.modelName,
      });
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to get model info: ${error.message}`);
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    if (!this.isEnabled) {
      return true; // Return true when disabled
    }
    
    try {
      await this.httpClient.get('/api/tags');
      return true;
    } catch (error) {
      this.logger.error(`Ollama health check failed: ${error.message}`);
      return false;
    }
  }

  async getEmbedding(text: string): Promise<number[]> {
    if (!this.isEnabled) {
      // Return empty array when disabled
      return [];
    }
    
    try {
      const response = await this.httpClient.post('/api/embeddings', {
        model: this.modelName,
        prompt: text,
      });
      return response.data.embedding;
    } catch (error) {
      this.logger.error(`Failed to get embedding: ${error.message}`);
      throw error;
    }
  }

  // Fallback response when Ollama is unavailable
  getFallbackResponse(userQuery: string): string {
    const fallbackResponses = [
      "I'm currently experiencing technical difficulties, but I'm here to help! Please try again in a moment, or contact our support team for immediate assistance.",
      "I'm temporarily unavailable, but our support team is standing by to help you. You can reach them through the support section.",
      "I'm having trouble connecting right now, but I can still provide some basic help. What would you like to know about Contrast?",
    ];
    
    return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
  }
}