# Inverse Social Network Backend API

A sophisticated backend API for an "Inverse Social Network" that connects users with opposite demographics but similar interests. Built with NestJS, TypeScript, PostgreSQL, and Redis.

## 🚀 Features

### Core Functionality
- **User Profile System** with demographic attributes (age, location, political views, interests, background)
- **Intelligent Matching Algorithm** that pairs users with OPPOSITE demographics but SIMILAR activity interests
- **Activity-based Connection System** for shared events, hobbies, and experiences
- **Real-time Chat and Notifications** via WebSocket integration
- **Privacy-first Design** with gradual information disclosure
- **Comprehensive Reporting and Safety Mechanisms**

### Technical Features
- **JWT-based Authentication** with refresh tokens
- **Sophisticated Matching Algorithm** with weighted scoring
- **Real-time WebSocket Integration** for chat and notifications
- **Redis Caching** for performance optimization
- **Comprehensive API Documentation** with Swagger/OpenAPI
- **Docker Support** for development and production
- **Security Best Practices** including rate limiting and input validation

## 🏗️ Architecture

### Matching Algorithm Criteria
- **Political Views**: Opposite preferred (weighted 30%)
- **Age Difference**: Minimum 10-year gap preferred (weighted 20%)
- **Geographic/Cultural Background**: Different preferred (weighted 20%)
- **Shared Activities**: High overlap required (weighted 30%)
- **Safety Score**: Ensures user comfort thresholds

### Technology Stack
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis for real-time features and caching
- **Authentication**: JWT with refresh tokens
- **Real-time**: WebSocket with Socket.IO
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest for unit and integration tests
- **Containerization**: Docker and Docker Compose

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 15+
- Redis 7+
- Docker (optional)

## 🛠️ Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd BackEnd
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Configuration
Copy the example environment file and configure your settings:
```bash
cp env.example .env
```

Update the `.env` file with your configuration:
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/inverse_social_network?schema=public"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
JWT_REFRESH_EXPIRES_IN=7d

# Application
NODE_ENV=development
PORT=3000
API_PREFIX=api/v1
```

### 4. Database Setup
```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# (Optional) Seed the database
npm run prisma:studio
```

### 5. Start the application
```bash
# Development
npm run start:dev

# Production
npm run start:prod
```

## 🐳 Docker Setup

### Development Environment
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app
```

### Production Environment
```bash
# Start production services
docker-compose -f docker-compose.prod.yml up -d
```

## 📚 API Documentation

Once the application is running, visit:
- **Swagger UI**: http://localhost:3000/api/v1/docs
- **Health Check**: http://localhost:3000/api/v1/health

## 🔧 Available Scripts

```bash
# Development
npm run start:dev          # Start in development mode
npm run start:debug        # Start in debug mode

# Building
npm run build              # Build the application
npm run start:prod         # Start in production mode

# Database
npm run prisma:generate    # Generate Prisma client
npm run prisma:migrate     # Run database migrations
npm run prisma:deploy      # Deploy migrations to production
npm run prisma:studio      # Open Prisma Studio

# Testing
npm run test               # Run unit tests
npm run test:watch         # Run tests in watch mode
npm run test:cov           # Run tests with coverage
npm run test:e2e          # Run end-to-end tests

# Code Quality
npm run lint               # Run ESLint
npm run format             # Format code with Prettier

# Docker
npm run docker:build       # Build Docker images
npm run docker:up          # Start Docker services
npm run docker:down        # Stop Docker services
```

## 🏛️ API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user
- `GET /api/v1/auth/me` - Get current user profile

### Users
- `GET /api/v1/users/me` - Get current user profile
- `PUT /api/v1/users/me` - Update user profile
- `GET /api/v1/users/me/stats` - Get user statistics
- `GET /api/v1/users/search` - Search users
- `GET /api/v1/users/:id` - Get user by ID

### Matching
- `POST /api/v1/matching/profile` - Create matching profile
- `PUT /api/v1/matching/profile` - Update matching profile
- `GET /api/v1/matching/profile` - Get matching profile
- `GET /api/v1/matching/potential` - Get potential matches
- `GET /api/v1/matching/score/:userId` - Get match score
- `GET /api/v1/matching/history` - Get match history
- `GET /api/v1/matching/stats` - Get matching statistics

### Activities
- `POST /api/v1/activities` - Create activity
- `GET /api/v1/activities` - Get public activities
- `GET /api/v1/activities/search` - Search activities
- `GET /api/v1/activities/my-activities` - Get user activities
- `GET /api/v1/activities/:id` - Get activity by ID
- `PUT /api/v1/activities/:id` - Update activity
- `DELETE /api/v1/activities/:id` - Delete activity
- `POST /api/v1/activities/:id/join` - Join activity
- `POST /api/v1/activities/:id/leave` - Leave activity

### Connections
- `POST /api/v1/connections` - Create connection request
- `GET /api/v1/connections` - Get user connections
- `GET /api/v1/connections/stats` - Get connection statistics
- `GET /api/v1/connections/mutual/:userId` - Get mutual connections
- `GET /api/v1/connections/:id` - Get connection by ID
- `PUT /api/v1/connections/:id` - Update connection status
- `DELETE /api/v1/connections/:id` - Delete connection

### Messages
- `POST /api/v1/messages` - Send message
- `GET /api/v1/messages/conversations` - Get conversations
- `GET /api/v1/messages/conversation/:userId` - Get messages with user
- `GET /api/v1/messages/search` - Search messages
- `GET /api/v1/messages/unread-count` - Get unread count
- `PUT /api/v1/messages/:id/read` - Mark message as read
- `PUT /api/v1/messages/conversation/:userId/read` - Mark conversation as read
- `DELETE /api/v1/messages/:id` - Delete message

### Notifications
- `GET /api/v1/notifications` - Get user notifications
- `GET /api/v1/notifications/unread` - Get unread notifications
- `GET /api/v1/notifications/unread-count` - Get unread count
- `GET /api/v1/notifications/stats` - Get notification statistics
- `PUT /api/v1/notifications/:id/read` - Mark notification as read
- `PUT /api/v1/notifications/read-all` - Mark all as read
- `DELETE /api/v1/notifications/:id` - Delete notification
- `DELETE /api/v1/notifications/all` - Delete all notifications

### Reports
- `POST /api/v1/reports` - Create report
- `GET /api/v1/reports` - Get reports (admin)
- `GET /api/v1/reports/my-reports` - Get user reports
- `GET /api/v1/reports/reports-about-me` - Get reports about user
- `GET /api/v1/reports/stats` - Get report statistics
- `GET /api/v1/reports/my-stats` - Get user report statistics
- `GET /api/v1/reports/:id` - Get report by ID
- `PUT /api/v1/reports/:id` - Update report (admin)
- `PUT /api/v1/reports/:id/resolve` - Resolve report (admin)

### Health
- `GET /api/v1/health` - Basic health check
- `GET /api/v1/health/detailed` - Detailed health check

## 🔒 Security Features

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Password hashing with bcrypt
- Role-based access control
- Session management

### Rate Limiting
- API endpoint rate limiting
- Authentication-specific rate limiting
- IP-based rate limiting
- User-based rate limiting

### Input Validation
- Request validation with class-validator
- SQL injection prevention with Prisma ORM
- XSS protection
- CSRF protection

### Security Headers
- Helmet.js for security headers
- CORS configuration
- Content Security Policy
- X-Frame-Options

## 🧪 Testing

### Unit Tests
```bash
npm run test
```

### Integration Tests
```bash
npm run test:e2e
```

### Test Coverage
```bash
npm run test:cov
```

## 📊 Monitoring & Logging

### Health Checks
- Database connectivity
- Redis connectivity
- Application health
- Service dependencies

### Logging
- Request/response logging
- Error logging
- Performance monitoring
- Security event logging

## 🚀 Deployment

### Production Checklist
1. Set up environment variables
2. Configure database and Redis
3. Run database migrations
4. Build the application
5. Start with PM2 or Docker
6. Configure reverse proxy (Nginx)
7. Set up SSL certificates
8. Configure monitoring

### Environment Variables
Ensure all required environment variables are set:
- Database connection string
- Redis connection details
- JWT secrets
- Email configuration
- Rate limiting settings
- Matching algorithm weights

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation
- Review the test files for usage examples

## 🔄 Version History

- **v1.0.0** - Initial release with core functionality
  - User authentication and management
  - Sophisticated matching algorithm
  - Real-time messaging and notifications
  - Activity management
  - Safety and reporting mechanisms
  - Comprehensive API documentation
  - Docker support
  - Testing suite
