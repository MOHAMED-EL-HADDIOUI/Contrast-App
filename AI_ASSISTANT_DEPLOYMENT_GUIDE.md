# AI Assistant Deployment Guide

## Quick Start Deployment

This guide will help you deploy the AI Virtual Assistant system for Contrast using Docker Compose for easy setup and management.

## Prerequisites

- Docker and Docker Compose
- Git
- Basic knowledge of command line operations

## 1. Clone and Setup

```bash
# Clone the repository
git clone https://github.com/your-org/contrast.git
cd contrast

# Copy environment files
cp .env.example .env
cp docker-compose.example.yml docker-compose.yml
```

## 2. Environment Configuration

Edit `.env` file with your configuration:

```bash
# Database
DATABASE_URL=postgresql://contrast:password@postgres:5432/contrast

# Ollama Configuration
OLLAMA_BASE_URL=http://ollama:11434
OLLAMA_MODEL=deepseek-r1:1.5b

# Vector Database
WEAVIATE_URL=http://weaviate:8080
WEAVIATE_API_KEY=your-secure-api-key

# Redis
REDIS_URL=redis://redis:6379

# JWT Secret
JWT_SECRET=your-jwt-secret-key

# AI Assistant Settings
AI_ASSISTANT_NAME=Iris
AI_MAX_RESPONSE_LENGTH=512
AI_TEMPERATURE=0.7
AI_MAX_CONVERSATION_HISTORY=10
```

## 3. Docker Compose Configuration

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  # PostgreSQL Database
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: contrast
      POSTGRES_USER: contrast
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U contrast"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis Cache
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Weaviate Vector Database
  weaviate:
    image: semitechnologies/weaviate:latest
    ports:
      - "8080:8080"
      - "50051:50051"
    environment:
      QUERY_DEFAULTS_LIMIT: 25
      AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED: 'true'
      PERSISTENCE_DATA_PATH: '/var/lib/weaviate'
      DEFAULT_VECTORIZER_MODULE: 'none'
      ENABLE_MODULES: ''
      CLUSTER_HOSTNAME: 'node1'
    volumes:
      - weaviate_data:/var/lib/weaviate
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/v1/meta"]
      interval: 30s
      timeout: 10s
      retries: 5

  # Ollama AI Service
  ollama:
    image: ollama/ollama:latest
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama
    environment:
      - OLLAMA_HOST=0.0.0.0
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:11434/api/tags"]
      interval: 30s
      timeout: 10s
      retries: 5
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 1
              capabilities: [gpu]

  # Backend API
  backend:
    build:
      context: ./BackEnd
      dockerfile: Dockerfile
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://contrast:password@postgres:5432/contrast
      - REDIS_URL=redis://redis:6379
      - OLLAMA_BASE_URL=http://ollama:11434
      - WEAVIATE_URL=http://weaviate:8080
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      weaviate:
        condition: service_healthy
      ollama:
        condition: service_healthy
    volumes:
      - ./BackEnd/knowledge_base:/app/knowledge_base
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3001/health"]
      interval: 30s
      timeout: 10s
      retries: 5

  # Frontend
  frontend:
    build:
      context: ./FrontEnd
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - NEXT_PUBLIC_API_URL=http://localhost:3001
    depends_on:
      backend:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000"]
      interval: 30s
      timeout: 10s
      retries: 5

  # Nginx Reverse Proxy
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost"]
      interval: 30s
      timeout: 10s
      retries: 5

volumes:
  postgres_data:
  redis_data:
  weaviate_data:
  ollama_data:
```

## 4. Backend Dockerfile

Create `BackEnd/Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build application
RUN npm run build

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

# Start application
CMD ["npm", "run", "start:prod"]
```

## 5. Frontend Dockerfile

Create `FrontEnd/Dockerfile`:

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source code
COPY . .

# Build application
RUN npm run build

# Production stage
FROM node:18-alpine AS runner

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy built application
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000 || exit 1

# Start application
CMD ["npm", "start"]
```

## 6. Nginx Configuration

Create `nginx.conf`:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:3001;
    }

    upstream frontend {
        server frontend:3000;
    }

    server {
        listen 80;
        server_name localhost;

        # Frontend
        location / {
            proxy_pass http://frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Backend API
        location /api/ {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Ollama API (for direct access)
        location /ollama/ {
            proxy_pass http://ollama:11434/;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Weaviate API (for direct access)
        location /weaviate/ {
            proxy_pass http://weaviate:8080/;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
```

## 7. Deployment Scripts

Create `deploy.sh`:

```bash
#!/bin/bash

set -e

echo "🚀 Starting Contrast AI Assistant Deployment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Pull latest images
echo "📥 Pulling latest images..."
docker-compose pull

# Build custom images
echo "🔨 Building custom images..."
docker-compose build

# Start services
echo "🚀 Starting services..."
docker-compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be healthy..."
docker-compose ps

# Initialize Ollama model
echo "🤖 Initializing AI model..."
docker-compose exec ollama ollama pull deepseek-r1:1.5b

# Run database migrations
echo "🗄️ Running database migrations..."
docker-compose exec backend npx prisma migrate deploy

# Process knowledge base
echo "📚 Processing knowledge base..."
docker-compose exec backend npm run process-knowledge-base

echo "✅ Deployment complete!"
echo "🌐 Frontend: http://localhost"
echo "🔧 Backend API: http://localhost/api"
echo "🤖 Ollama: http://localhost/ollama"
echo "🔍 Weaviate: http://localhost/weaviate"
```

Make it executable:

```bash
chmod +x deploy.sh
```

## 8. Deployment Commands

### Start Services

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

### Initialize AI Model

```bash
# Pull the AI model
docker-compose exec ollama ollama pull deepseek-r1:1.5b

# List available models
docker-compose exec ollama ollama list
```

### Database Setup

```bash
# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Seed database
docker-compose exec backend npm run seed
```

### Knowledge Base Processing

```bash
# Process knowledge base documents
docker-compose exec backend npm run process-knowledge-base

# Update embeddings
docker-compose exec backend npm run update-embeddings
```

## 9. Monitoring & Maintenance

### Health Checks

```bash
# Check all services
docker-compose ps

# Check specific service
docker-compose exec backend curl http://localhost:3001/health
docker-compose exec frontend curl http://localhost:3000
docker-compose exec ollama curl http://localhost:11434/api/tags
docker-compose exec weaviate curl http://localhost:8080/v1/meta
```

### Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f ollama
```

### Updates

```bash
# Update images
docker-compose pull

# Rebuild and restart
docker-compose up -d --build

# Update specific service
docker-compose up -d --build backend
```

## 10. Production Considerations

### Security

- Use strong passwords and API keys
- Enable SSL/TLS certificates
- Configure firewall rules
- Regular security updates

### Performance

- Use GPU acceleration for Ollama
- Configure Redis caching
- Optimize vector database indexes
- Monitor resource usage

### Backup

```bash
# Database backup
docker-compose exec postgres pg_dump -U contrast contrast > backup.sql

# Volume backups
docker run --rm -v contrast_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_backup.tar.gz /data
```

### Scaling

```bash
# Scale backend services
docker-compose up -d --scale backend=3

# Use external databases
# Update DATABASE_URL to external PostgreSQL
# Update REDIS_URL to external Redis
```

## 11. Troubleshooting

### Common Issues

#### Services Not Starting
```bash
# Check logs
docker-compose logs service-name

# Restart service
docker-compose restart service-name

# Rebuild service
docker-compose up -d --build service-name
```

#### AI Model Not Loading
```bash
# Check Ollama status
docker-compose exec ollama ollama list

# Pull model again
docker-compose exec ollama ollama pull deepseek-r1:1.5b

# Check GPU availability
docker-compose exec ollama nvidia-smi
```

#### Database Connection Issues
```bash
# Check database status
docker-compose exec postgres pg_isready -U contrast

# Check connection from backend
docker-compose exec backend npx prisma db pull
```

### Performance Issues

- Monitor resource usage: `docker stats`
- Check service health: `docker-compose ps`
- Review logs for errors: `docker-compose logs`
- Optimize configuration based on usage

## 12. Development Mode

For development with hot reloading:

```bash
# Start only infrastructure services
docker-compose up -d postgres redis weaviate ollama

# Run backend in development mode
cd BackEnd
npm run start:dev

# Run frontend in development mode
cd FrontEnd
npm run dev
```

This deployment guide provides a complete setup for the AI Assistant system. For production deployments, consider using Kubernetes or other orchestration platforms for better scalability and management.
