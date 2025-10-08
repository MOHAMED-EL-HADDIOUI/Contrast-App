# AI Virtual Assistant System Documentation

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Setup & Installation](#setup--installation)
4. [Configuration](#configuration)
5. [API Reference](#api-reference)
6. [Frontend Integration](#frontend-integration)
7. [Knowledge Base Management](#knowledge-base-management)
8. [Monitoring & Analytics](#monitoring--analytics)
9. [Troubleshooting](#troubleshooting)
10. [Security & Privacy](#security--privacy)

## Overview

The AI Virtual Assistant system for Contrast provides intelligent, context-aware assistance to users using Ollama with DeepSeek-R1:1.5b model and RAG (Retrieval-Augmented Generation) technology. The system includes:

- **Ollama Integration**: Local AI model deployment with DeepSeek-R1:1.5b
- **RAG System**: Vector database-powered knowledge retrieval
- **Contextual Assistance**: Page-specific help and proactive messaging
- **Real-time Chat**: Streaming responses with modern UI
- **Admin Management**: Comprehensive monitoring and control panel
- **Knowledge Base**: Dynamic content management system

## Architecture

### System Components

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   AI Services   │
│                 │    │                 │    │                 │
│ • Chat Widget   │◄──►│ • NestJS API    │◄──►│ • Ollama        │
│ • Admin Panel   │    │ • Controllers   │    │ • DeepSeek-R1   │
│ • Contextual    │    │ • Services      │    │ • RAG System    │
│   Triggers      │    │ • DTOs          │    │ • Vector DB     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   User State    │    │   Database      │    │   Knowledge     │
│                 │    │                 │    │   Base          │
│ • Profile       │    │ • PostgreSQL    │    │ • Markdown      │
│ • Activity      │    │ • Conversations │    │ • Embeddings    │
│ • Preferences   │    │ • Feedback      │    │ • Search        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Data Flow

1. **User Query**: User sends message through chat widget
2. **Context Building**: RAG system retrieves relevant knowledge
3. **User Context**: System gathers user profile and activity data
4. **Prompt Construction**: Context-aware prompt built for AI model
5. **AI Response**: Ollama generates response using DeepSeek-R1:1.5b
6. **Response Processing**: Sources and suggestions extracted
7. **User Feedback**: Response sent to user with feedback options

## Setup & Installation

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL 14+
- Docker (for Ollama and Weaviate)
- Redis (optional, for caching)

### 1. Install Ollama

```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull DeepSeek-R1:1.5b model
ollama pull deepseek-r1:1.5b

# Start Ollama server
ollama serve
```

### 2. Setup Vector Database (Weaviate)

```bash
# Run Weaviate with Docker
docker run -p 8080:8080 -p 50051:50051 \
  -e QUERY_DEFAULTS_LIMIT=25 \
  -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true \
  -e PERSISTENCE_DATA_PATH='/var/lib/weaviate' \
  -e DEFAULT_VECTORIZER_MODULE='none' \
  -e ENABLE_MODULES='' \
  -e CLUSTER_HOSTNAME='node1' \
  semitechnologies/weaviate:latest
```

### 3. Backend Setup

```bash
# Install dependencies
cd BackEnd
npm install

# Environment variables
cp .env.example .env
# Edit .env with your configuration

# Database migration
npx prisma migrate dev

# Start backend
npm run start:dev
```

### 4. Frontend Setup

```bash
# Install dependencies
cd FrontEnd
npm install

# Start frontend
npm run dev
```

## Configuration

### Environment Variables

```bash
# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=deepseek-r1:1.5b

# Vector Database
WEAVIATE_URL=http://localhost:8080
WEAVIATE_API_KEY=your-api-key

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/contrast

# Redis (optional)
REDIS_URL=redis://localhost:6379

# AI Assistant Settings
AI_ASSISTANT_NAME=Iris
AI_MAX_RESPONSE_LENGTH=512
AI_TEMPERATURE=0.7
AI_MAX_CONVERSATION_HISTORY=10
```

### Knowledge Base Structure

```
knowledge_base/
├── platform_info/
│   ├── about_contrast.md
│   ├── mission_vision.md
│   └── how_it_works.md
├── user_guides/
│   ├── getting_started.md
│   ├── profile_setup.md
│   └── safety_tips.md
├── features/
│   ├── matching_algorithm.md
│   ├── activity_system.md
│   └── premium_features.md
├── faqs/
│   ├── general_faqs.md
│   ├── safety_faqs.md
│   └── technical_faqs.md
└── policies/
    ├── community_guidelines.md
    ├── privacy_policy.md
    └── terms_of_service.md
```

## API Reference

### Chat Endpoints

#### POST /api/ai-assistant/chat
Send a message to the AI assistant.

**Request:**
```json
{
  "message": "How does Contrast's matching work?",
  "conversationId": "conv_123",
  "context": {}
}
```

**Response:**
```json
{
  "message": "Contrast's matching algorithm balances demographic diversity with shared interests...",
  "sources": ["About Contrast", "Matching Algorithm"],
  "suggestions": [
    "What activities can I do?",
    "How do I stay safe?",
    "What are premium features?"
  ],
  "conversationId": "conv_123",
  "messageId": "msg_456"
}
```

#### POST /api/ai-assistant/chat/stream
Stream a response from the AI assistant.

**Request:** Same as above
**Response:** Server-Sent Events stream

#### GET /api/ai-assistant/suggestions
Get contextual suggestions based on current page.

**Response:**
```json
{
  "suggestions": [
    "How does Contrast's matching work?",
    "What activities can I do?",
    "How do I stay safe?"
  ]
}
```

#### POST /api/ai-assistant/feedback
Submit feedback for an AI response.

**Request:**
```json
{
  "conversationId": "conv_123",
  "messageId": "msg_456",
  "helpful": true,
  "feedback": "Very helpful explanation!"
}
```

### Admin Endpoints

#### GET /api/ai-assistant/admin/analytics
Get AI assistant analytics.

**Response:**
```json
{
  "totalConversations": 12543,
  "activeUsers": 8921,
  "averageResponseTime": 2.3,
  "satisfactionScore": 4.7,
  "escalationRate": 8.2,
  "topQuestions": [
    {
      "question": "How does Contrast's matching work?",
      "count": 1234
    }
  ],
  "responseAccuracy": 92.5
}
```

#### GET /api/ai-assistant/admin/knowledge-base
Get knowledge base items.

**Response:**
```json
[
  {
    "id": "1",
    "title": "About Contrast",
    "content": "Contrast is an innovative social platform...",
    "category": "platform_info",
    "lastUpdated": "2024-01-15T00:00:00Z",
    "views": 1234,
    "isActive": true
  }
]
```

## Frontend Integration

### Chat Widget Component

```tsx
import { ChatWidget } from '@/components/ai-assistant/chat-widget';

function App() {
  return (
    <div>
      {/* Your app content */}
      <ChatWidget />
    </div>
  );
}
```

### Contextual Assistance

```tsx
import { useContextualAssistance } from '@/hooks/use-contextual-assistance';

function ProfilePage() {
  const { suggestions, proactiveMessage } = useContextualAssistance('profile');
  
  return (
    <div>
      {proactiveMessage && (
        <div className="proactive-message">
          {proactiveMessage.message}
        </div>
      )}
      {/* Your page content */}
    </div>
  );
}
```

### Admin Panel Integration

```tsx
import { AIAssistantAdminPanel } from '@/components/admin/ai-assistant-admin-panel';

function AdminDashboard() {
  return (
    <div>
      <AIAssistantAdminPanel />
    </div>
  );
}
```

## Knowledge Base Management

### Adding Content

1. **Create Markdown File**: Add content to appropriate directory
2. **Process Document**: Use admin panel or API to process
3. **Generate Embeddings**: System automatically creates embeddings
4. **Test Search**: Verify content appears in search results

### Content Guidelines

- **Structure**: Use clear headings and bullet points
- **Length**: Keep chunks under 512 tokens
- **Accuracy**: Ensure all information is current and accurate
- **Tone**: Match Contrast's friendly, inclusive voice
- **Categories**: Use consistent categorization

### Example Content Structure

```markdown
# Feature Name

## Overview
Brief description of the feature.

## How It Works
Step-by-step explanation.

## Benefits
Key advantages for users.

## Examples
Real-world use cases.

## FAQ
Common questions and answers.
```

## Monitoring & Analytics

### Key Metrics

- **Response Time**: Average time to generate response
- **Satisfaction Score**: User feedback ratings
- **Escalation Rate**: Percentage of conversations escalated
- **Accuracy**: Response relevance and correctness
- **Usage**: Conversation volume and user engagement

### Monitoring Dashboard

The admin panel provides real-time monitoring of:
- System health and performance
- User satisfaction trends
- Popular questions and topics
- Knowledge base effectiveness
- Error rates and issues

### Alerts

Set up alerts for:
- High response times (>5 seconds)
- Low satisfaction scores (<3.0)
- High escalation rates (>15%)
- System errors or downtime
- Knowledge gaps (frequent "I don't know" responses)

## Troubleshooting

### Common Issues

#### Ollama Not Responding
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Restart Ollama
ollama serve

# Check model availability
ollama list
```

#### Vector Database Connection Issues
```bash
# Check Weaviate status
curl http://localhost:8080/v1/meta

# Restart Weaviate
docker restart weaviate-container
```

#### Slow Response Times
- Check Ollama model loading
- Verify vector database performance
- Review knowledge base size
- Check network latency

#### Poor Response Quality
- Review system prompts
- Check knowledge base relevance
- Verify RAG retrieval accuracy
- Adjust temperature settings

### Debug Mode

Enable debug logging:

```bash
# Backend
DEBUG=ai-assistant:* npm run start:dev

# Frontend
NEXT_PUBLIC_DEBUG=true npm run dev
```

### Performance Optimization

- **Caching**: Implement Redis caching for frequent queries
- **Model Optimization**: Use quantized models for faster inference
- **Vector Indexing**: Optimize vector database indexes
- **CDN**: Use CDN for knowledge base static files

## Security & Privacy

### Data Protection

- **No Storage**: Conversations not stored without consent
- **Encryption**: All communications encrypted
- **Anonymization**: User data anonymized for training
- **GDPR Compliance**: Full data portability and deletion rights

### Access Control

- **Authentication**: JWT-based user authentication
- **Authorization**: Role-based access control
- **Rate Limiting**: Prevent abuse and spam
- **Input Validation**: Sanitize all user inputs

### Privacy Features

- **Opt-out**: Users can disable AI assistant
- **Data Export**: Users can export conversation history
- **Data Deletion**: Complete conversation history deletion
- **Anonymous Mode**: Use assistant without personal data

### Security Best Practices

- Regular security audits
- Input sanitization
- Rate limiting
- Monitoring for abuse
- Secure API endpoints
- Regular dependency updates

## Advanced Configuration

### Custom Models

To use different Ollama models:

```bash
# Pull alternative model
ollama pull llama2:7b

# Update environment variable
OLLAMA_MODEL=llama2:7b
```

### Custom Embeddings

To use different embedding models:

```bash
# Update Weaviate configuration
-e DEFAULT_VECTORIZER_MODULE='text2vec-transformers'
-e ENABLE_MODULES='text2vec-transformers'
```

### Multi-language Support

```bash
# Install language-specific models
ollama pull deepseek-r1:1.5b-chinese
ollama pull deepseek-r1:1.5b-spanish
```

## Support & Maintenance

### Regular Maintenance

- **Weekly**: Review analytics and user feedback
- **Monthly**: Update knowledge base content
- **Quarterly**: Performance optimization review
- **Annually**: Security audit and model updates

### Backup & Recovery

- **Database**: Regular PostgreSQL backups
- **Vector DB**: Weaviate backup procedures
- **Knowledge Base**: Git-based version control
- **Models**: Ollama model backups

### Scaling Considerations

- **Horizontal Scaling**: Multiple Ollama instances
- **Load Balancing**: Distribute AI requests
- **Caching**: Redis for response caching
- **CDN**: Global knowledge base distribution

For additional support, contact the development team or refer to the main Contrast documentation.
