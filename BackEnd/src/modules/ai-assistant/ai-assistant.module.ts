import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/database/prisma.service';
import { OllamaService } from './ollama/ollama.service';
import { RAGService } from './rag/rag.service';
import { AIAssistantService } from './ai-assistant.service';
import { AIAssistantController } from './ai-assistant.controller';

@Module({
  providers: [
    PrismaService,
    OllamaService,
    RAGService,
    AIAssistantService,
  ],
  controllers: [
    AIAssistantController,
  ],
  exports: [
    AIAssistantService,
    OllamaService,
    RAGService,
  ],
})
export class AIAssistantModule {}
