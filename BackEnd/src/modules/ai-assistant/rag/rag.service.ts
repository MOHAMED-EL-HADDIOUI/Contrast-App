import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../common/database/prisma.service';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface DocumentChunk {
  id: string;
  content: string;
  metadata: {
    source: string;
    category: string;
    title: string;
    lastUpdated: Date;
    tags: string[];
  };
  embedding?: number[];
}

export interface SearchResult {
  chunk: DocumentChunk;
  score: number;
  relevance: 'high' | 'medium' | 'low';
}

export interface QueryContext {
  retrievedChunks: DocumentChunk[];
  userContext?: {
    userId: string;
    profile?: any;
    recentActivity?: any[];
    conversationHistory?: any[];
  };
}

@Injectable()
export class RAGService {
  private readonly logger = new Logger(RAGService.name);
  private readonly weaviateUrl: string;
  private readonly weaviateApiKey?: string;
  private readonly chunkSize = 512;
  private readonly chunkOverlap = 50;
  private readonly maxRetrievedChunks = 5;

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {
    this.weaviateUrl = this.configService.get('WEAVIATE_URL', 'http://localhost:8080');
    this.weaviateApiKey = this.configService.get('WEAVIATE_API_KEY');
  }

  async processDocument(
    content: string,
    metadata: {
      source: string;
      category: string;
      title: string;
      tags?: string[];
    }
  ): Promise<void> {
    try {
      // Split document into chunks
      const chunks = this.splitIntoChunks(content);
      
      // Generate embeddings for each chunk
      const chunksWithEmbeddings = await Promise.all(
        chunks.map(async (chunk, index) => {
          const embedding = await this.generateEmbedding(chunk);
          return {
            content: chunk,
            metadata: {
              ...metadata,
              chunkIndex: index,
              lastUpdated: new Date(),
            },
            embedding,
          };
        })
      );

      // Store in vector database
      await this.storeChunksInVectorDB(chunksWithEmbeddings);
      
      // Store metadata in PostgreSQL
      await this.storeDocumentMetadata(metadata, chunksWithEmbeddings.length);
      
      this.logger.log(`Processed document: ${metadata.title} (${chunksWithEmbeddings.length} chunks)`);
    } catch (error) {
      this.logger.error(`Failed to process document: ${error.message}`);
      throw error;
    }
  }

  async searchRelevantChunks(
    query: string,
    options: {
      category?: string;
      limit?: number;
      threshold?: number;
    } = {}
  ): Promise<SearchResult[]> {
    try {
      const limit = options.limit || this.maxRetrievedChunks;
      const threshold = options.threshold || 0.7;

      // Generate query embedding
      const queryEmbedding = await this.generateEmbedding(query);

      // Perform semantic search
      const semanticResults = await this.semanticSearch(queryEmbedding, limit, threshold);
      
      // Perform keyword search
      const keywordResults = await this.keywordSearch(query, limit);
      
      // Combine and re-rank results
      const combinedResults = this.combineAndRerankResults(semanticResults, keywordResults, limit);
      
      return combinedResults;
    } catch (error) {
      this.logger.error(`Failed to search relevant chunks: ${error.message}`);
      throw error;
    }
  }

  async buildContextForQuery(
    query: string,
    userContext?: {
      userId: string;
      profile?: any;
      recentActivity?: any[];
      conversationHistory?: any[];
    }
  ): Promise<QueryContext> {
    try {
      // Detect query intent
      const intent = this.detectQueryIntent(query);
      
      // Search for relevant chunks based on intent
      const retrievedChunks = await this.searchRelevantChunks(query, {
        category: intent.category,
        limit: this.maxRetrievedChunks,
      });

      // Enhance context with user-specific information
      let enhancedUserContext = userContext;
      if (userContext?.userId) {
        enhancedUserContext = await this.enhanceUserContext(userContext);
      }

      return {
        retrievedChunks: retrievedChunks.map(result => result.chunk),
        userContext: enhancedUserContext,
      };
    } catch (error) {
      this.logger.error(`Failed to build context: ${error.message}`);
      throw error;
    }
  }

  private splitIntoChunks(content: string): string[] {
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const chunks: string[] = [];
    let currentChunk = '';
    
    for (const sentence of sentences) {
      const trimmedSentence = sentence.trim();
      if (!trimmedSentence) continue;
      
      const potentialChunk = currentChunk + (currentChunk ? '. ' : '') + trimmedSentence + '.';
      
      if (potentialChunk.length <= this.chunkSize) {
        currentChunk = potentialChunk;
      } else {
        if (currentChunk) {
          chunks.push(currentChunk);
        }
        currentChunk = trimmedSentence + '.';
      }
    }
    
    if (currentChunk) {
      chunks.push(currentChunk);
    }
    
    return chunks;
  }

  private async generateEmbedding(text: string): Promise<number[]> {
    try {
      // Use sentence-transformers model via Ollama or direct API
      const response = await axios.post(`${this.weaviateUrl}/v1/embeddings`, {
        input: text,
        model: 'sentence-transformers/all-MiniLM-L6-v2',
      }, {
        headers: {
          'Authorization': this.weaviateApiKey ? `Bearer ${this.weaviateApiKey}` : undefined,
        },
      });
      
      return response.data.data[0].embedding;
    } catch (error) {
      this.logger.error(`Failed to generate embedding: ${error.message}`);
      // Fallback to simple text hashing for basic similarity
      return this.fallbackEmbedding(text);
    }
  }

  private fallbackEmbedding(text: string): number[] {
    // Simple fallback embedding using text hashing
    const words = text.toLowerCase().split(/\s+/);
    const embedding = new Array(384).fill(0);
    
    words.forEach(word => {
      const hash = this.simpleHash(word);
      const index = hash % embedding.length;
      embedding[index] += 1;
    });
    
    // Normalize
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => val / magnitude);
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  private async storeChunksInVectorDB(chunks: Array<{
    content: string;
    metadata: any;
    embedding: number[];
  }>): Promise<void> {
    try {
      for (const chunk of chunks) {
        await axios.post(`${this.weaviateUrl}/v1/objects`, {
          class: 'DocumentChunk',
          properties: {
            content: chunk.content,
            source: chunk.metadata.source,
            category: chunk.metadata.category,
            title: chunk.metadata.title,
            tags: chunk.metadata.tags || [],
            chunkIndex: chunk.metadata.chunkIndex,
            lastUpdated: chunk.metadata.lastUpdated.toISOString(),
          },
          vector: chunk.embedding,
        }, {
          headers: {
            'Authorization': this.weaviateApiKey ? `Bearer ${this.weaviateApiKey}` : undefined,
          },
        });
      }
    } catch (error) {
      this.logger.error(`Failed to store chunks in vector DB: ${error.message}`);
      throw error;
    }
  }

  private async storeDocumentMetadata(
    metadata: any,
    chunkCount: number
  ): Promise<void> {
    try {
      await this.prisma.knowledgeBaseArticle.upsert({
        where: { slug: this.generateSlug(metadata.title) },
        update: {
          title: metadata.title,
          content: metadata.content || '',
          category: metadata.category,
          tags: metadata.tags || [],
          updatedAt: new Date(),
        },
        create: {
          title: metadata.title,
          content: metadata.content || '',
          category: metadata.category,
          tags: metadata.tags || [],
          slug: this.generateSlug(metadata.title),
          authorId: 'system',
          isPublished: true,
        },
      });
    } catch (error) {
      this.logger.error(`Failed to store document metadata: ${error.message}`);
      throw error;
    }
  }

  private async semanticSearch(
    queryEmbedding: number[],
    limit: number,
    threshold: number
  ): Promise<SearchResult[]> {
    try {
      const response = await axios.post(`${this.weaviateUrl}/v1/graphql`, {
        query: `
          query($vector: [Float]!, $limit: Int!, $threshold: Float!) {
            Get {
              DocumentChunk(
                nearVector: {
                  vector: $vector
                  distance: $threshold
                }
                limit: $limit
              ) {
                content
                source
                category
                title
                tags
                chunkIndex
                lastUpdated
                _additional {
                  distance
                }
              }
            }
          }
        `,
        variables: {
          vector: queryEmbedding,
          limit,
          threshold,
        },
      }, {
        headers: {
          'Authorization': this.weaviateApiKey ? `Bearer ${this.weaviateApiKey}` : undefined,
        },
      });

      const chunks = response.data.data.Get.DocumentChunk || [];
      
      return chunks.map((chunk: any) => ({
        chunk: {
          id: chunk._additional?.id || '',
          content: chunk.content,
          metadata: {
            source: chunk.source,
            category: chunk.category,
            title: chunk.title,
            lastUpdated: new Date(chunk.lastUpdated),
            tags: chunk.tags || [],
          },
        },
        score: 1 - (chunk._additional?.distance || 1),
        relevance: this.calculateRelevance(1 - (chunk._additional?.distance || 1)),
      }));
    } catch (error) {
      this.logger.error(`Failed to perform semantic search: ${error.message}`);
      return [];
    }
  }

  private async keywordSearch(query: string, limit: number): Promise<SearchResult[]> {
    try {
      const keywords = query.toLowerCase().split(/\s+/).filter(word => word.length > 2);
      
      const response = await axios.post(`${this.weaviateUrl}/v1/graphql`, {
        query: `
          query($keywords: [String]!, $limit: Int!) {
            Get {
              DocumentChunk(
                bm25: {
                  query: $keywords
                }
                limit: $limit
              ) {
                content
                source
                category
                title
                tags
                chunkIndex
                lastUpdated
                _additional {
                  score
                }
              }
            }
          }
        `,
        variables: {
          keywords,
          limit,
        },
      }, {
        headers: {
          'Authorization': this.weaviateApiKey ? `Bearer ${this.weaviateApiKey}` : undefined,
        },
      });

      const chunks = response.data.data.Get.DocumentChunk || [];
      
      return chunks.map((chunk: any) => ({
        chunk: {
          id: chunk._additional?.id || '',
          content: chunk.content,
          metadata: {
            source: chunk.source,
            category: chunk.category,
            title: chunk.title,
            lastUpdated: new Date(chunk.lastUpdated),
            tags: chunk.tags || [],
          },
        },
        score: chunk._additional?.score || 0,
        relevance: this.calculateRelevance(chunk._additional?.score || 0),
      }));
    } catch (error) {
      this.logger.error(`Failed to perform keyword search: ${error.message}`);
      return [];
    }
  }

  private combineAndRerankResults(
    semanticResults: SearchResult[],
    keywordResults: SearchResult[],
    limit: number
  ): SearchResult[] {
    // Combine results and remove duplicates
    const combinedMap = new Map<string, SearchResult>();
    
    // Add semantic results with higher weight
    semanticResults.forEach(result => {
      const key = result.chunk.content.substring(0, 100);
      combinedMap.set(key, {
        ...result,
        score: result.score * 0.7, // Weight semantic search higher
      });
    });
    
    // Add keyword results
    keywordResults.forEach(result => {
      const key = result.chunk.content.substring(0, 100);
      const existing = combinedMap.get(key);
      if (existing) {
        existing.score = Math.max(existing.score, result.score * 0.3);
      } else {
        combinedMap.set(key, {
          ...result,
          score: result.score * 0.3,
        });
      }
    });
    
    // Sort by score and return top results
    return Array.from(combinedMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  private detectQueryIntent(query: string): { category: string; intent: string } {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('how') || lowerQuery.includes('what') || lowerQuery.includes('explain')) {
      return { category: 'user_guides', intent: 'explanation' };
    }
    
    if (lowerQuery.includes('problem') || lowerQuery.includes('issue') || lowerQuery.includes('help')) {
      return { category: 'troubleshooting', intent: 'support' };
    }
    
    if (lowerQuery.includes('safety') || lowerQuery.includes('privacy') || lowerQuery.includes('secure')) {
      return { category: 'policies', intent: 'safety' };
    }
    
    if (lowerQuery.includes('match') || lowerQuery.includes('connect') || lowerQuery.includes('activity')) {
      return { category: 'features', intent: 'feature' };
    }
    
    return { category: 'faqs', intent: 'general' };
  }

  private async enhanceUserContext(userContext: any): Promise<any> {
    try {
      if (!userContext.userId) return userContext;
      
      // Get user profile
      const user = await this.prisma.user.findUnique({
        where: { id: userContext.userId },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          politicalView: true,
          interests: true,
          location: true,
          createdAt: true,
        },
      });
      
      // Get recent activity
      const recentActivity = await this.prisma.activityParticipant.findMany({
        where: { userId: userContext.userId },
        take: 5,
        orderBy: { joinedAt: 'desc' },
        include: {
          activity: {
            select: {
              name: true,
              type: true,
              createdAt: true,
            },
          },
        },
      });
      
      return {
        ...userContext,
        profile: user,
        recentActivity,
      };
    } catch (error) {
      this.logger.error(`Failed to enhance user context: ${error.message}`);
      return userContext;
    }
  }

  private calculateRelevance(score: number): 'high' | 'medium' | 'low' {
    if (score >= 0.8) return 'high';
    if (score >= 0.5) return 'medium';
    return 'low';
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }

  async healthCheck(): Promise<boolean> {
    try {
      await axios.get(`${this.weaviateUrl}/v1/meta`);
      return true;
    } catch (error) {
      this.logger.error(`RAG service health check failed: ${error.message}`);
      return false;
    }
  }
}
