# Contrast - Inverse Social Network

> Connecting people across differences through shared activities

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

## 🌟 Overview

Contrast is an innovative inverse social networking platform designed to bridge divides and foster understanding between people with different backgrounds, beliefs, and perspectives. Unlike traditional social networks that often create echo chambers, Contrast actively connects users across differences through shared activities and meaningful interactions.

### 🎯 Mission

To create a world where people can find common ground through shared experiences, breaking down barriers and building bridges of understanding in our increasingly divided society.

### 🚀 Key Features

#### Phase 1: Essential Advanced Features ✅
- **🤖 AI-Powered Smart Matching Engine** - Machine learning algorithms that learn from user behavior to create better matches
- **🛡️ Safety & Trust System** - Comprehensive identity verification, background checks, and emergency features
- **🔒 Advanced Privacy Controls** - Granular privacy settings, anonymous mode, and data export capabilities
- **🔔 Intelligent Notification System** - ML-based notification prioritization and personalization
- **🎯 Comprehensive Activity System** - Advanced activity creation, management, and community features

#### Phase 2: Engagement & Retention Features
- **🏆 Gamification & Rewards System** - Achievement badges, leveling, streaks, and leaderboards
- **👥 Social Proof & Community Building** - Success stories, community feed, and virtual events
- **💬 Enhanced Communication Tools** - Voice messages, video calls, and smart conversation starters
- **🎨 Personalization Engine** - Customizable dashboard and personalized recommendations
- **📊 Analytics & Insights** - Personal growth tracking and diversity metrics

#### Phase 3: Scale & Monetization Features
- **💎 Premium Subscription Tiers** - Free, Premium, and Pro tiers with advanced features
- **🛒 Activity Marketplace** - Paid activities hosted by professionals
- **🌍 Multi-language Support** - Internationalization with RTL language support
- **🔌 API & Integrations** - Public REST API and third-party integrations
- **⚡ Performance & Reliability** - Advanced caching, CDN, and scalability features

#### Phase 4: Innovation Features
- **🤖 AI Conversation Coach** - Real-time suggestions for respectful dialogue
- **📈 Impact Measurement** - Pre/post surveys and longitudinal studies
- **🥽 Virtual Reality Integration** - VR meeting spaces and 3D avatars
- **♿ Accessibility Features** - Screen reader optimization and inclusive design

## 🏗️ Architecture

### Backend Stack
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Caching**: Redis for session storage and caching
- **Real-time**: WebSocket integration with Socket.IO
- **Authentication**: JWT with refresh tokens
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest with comprehensive test coverage

### Frontend Stack
- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: Zustand for client state, TanStack Query for server state
- **Forms**: React Hook Form with Zod validation
- **Animations**: Framer Motion for smooth interactions
- **Icons**: Lucide React icon library
- **Theming**: next-themes for dark/light mode support

### AI & ML Integration
- **Matching Algorithm**: Machine learning models for user behavior analysis
- **Content Moderation**: AI-powered content filtering and safety checks
- **Conversation Analysis**: Sentiment analysis and conversation quality metrics
- **Personalization**: ML-driven recommendations and content curation

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 6+
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/contrast.git
   cd contrast
   ```

2. **Install dependencies**
   ```bash
   # Backend dependencies
   cd BackEnd
   npm install
   
   # Frontend dependencies
   cd ../FrontEnd
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Backend
   cp BackEnd/.env.example BackEnd/.env
   
   # Frontend
   cp FrontEnd/.env.example FrontEnd/.env
   ```

4. **Configure database**
   ```bash
   cd BackEnd
   npx prisma migrate dev
   npx prisma generate
   ```

5. **Start development servers**
   ```bash
   # Terminal 1 - Backend
   cd BackEnd
   npm run start:dev
   
   # Terminal 2 - Frontend
   cd FrontEnd
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - API Documentation: http://localhost:3001/api

## 📁 Project Structure

```
contrast/
├── BackEnd/                    # NestJS backend application
│   ├── src/
│   │   ├── modules/           # Feature modules
│   │   │   ├── auth/         # Authentication & authorization
│   │   │   ├── users/        # User management
│   │   │   ├── matching/     # AI-powered matching system
│   │   │   ├── safety/       # Safety & trust features
│   │   │   ├── privacy/      # Privacy controls
│   │   │   ├── notifications/ # Intelligent notifications
│   │   │   ├── activities/    # Activity management
│   │   │   ├── gamification/ # Rewards & achievements
│   │   │   ├── community/    # Community features
│   │   │   ├── communication/ # Enhanced communication
│   │   │   ├── personalization/ # Personalization engine
│   │   │   └── analytics/    # Analytics & insights
│   │   ├── common/           # Shared utilities and decorators
│   │   ├── config/          # Configuration files
│   │   └── main.ts          # Application entry point
│   ├── prisma/              # Database schema and migrations
│   └── package.json
├── FrontEnd/                  # Next.js frontend application
│   ├── src/
│   │   ├── app/             # Next.js App Router pages
│   │   ├── components/      # Reusable UI components
│   │   │   ├── ui/          # shadcn/ui components
│   │   │   ├── matching/    # Matching interface components
│   │   │   ├── safety/      # Safety dashboard components
│   │   │   ├── privacy/     # Privacy control components
│   │   │   ├── activities/  # Activity management components
│   │   │   └── common/      # Common shared components
│   │   ├── lib/             # Utility functions and configurations
│   │   ├── hooks/           # Custom React hooks
│   │   ├── store/           # Zustand state management
│   │   ├── types/           # TypeScript type definitions
│   │   └── styles/          # Global styles and Tailwind config
│   └── package.json
├── docs/                     # Documentation
├── IMPLEMENTATION_GUIDE.md   # Comprehensive implementation guide
└── README.md                 # This file
```

## 🔧 Development

### Available Scripts

#### Backend (NestJS)
```bash
npm run start          # Start production server
npm run start:dev      # Start development server with hot reload
npm run start:debug    # Start development server with debugging
npm run build          # Build the application
npm run test           # Run unit tests
npm run test:e2e       # Run end-to-end tests
npm run test:cov       # Run tests with coverage
npm run lint           # Run ESLint
npm run format         # Format code with Prettier
```

#### Frontend (Next.js)
```bash
npm run dev            # Start development server
npm run build          # Build for production
npm run start          # Start production server
npm run lint           # Run ESLint
npm run test           # Run Jest tests
npm run test:e2e       # Run Playwright tests
npm run storybook      # Start Storybook
npm run type-check     # Run TypeScript type checking
```

### Database Management
```bash
# Generate Prisma client
npx prisma generate

# Create and apply migration
npx prisma migrate dev

# Reset database
npx prisma migrate reset

# View database in Prisma Studio
npx prisma studio
```

## 🧪 Testing

### Backend Testing
- **Unit Tests**: Jest with comprehensive coverage
- **Integration Tests**: API endpoint testing
- **E2E Tests**: Full user journey testing

### Frontend Testing
- **Unit Tests**: Jest with React Testing Library
- **Component Tests**: Storybook for component documentation
- **E2E Tests**: Playwright for browser testing

### Running Tests
```bash
# Backend
cd BackEnd
npm run test
npm run test:e2e
npm run test:cov

# Frontend
cd FrontEnd
npm run test
npm run test:e2e
```

## 🚀 Deployment

### Production Checklist
1. Set up production environment variables
2. Configure production database and Redis
3. Run database migrations
4. Build the application
5. Deploy with PM2 or Docker
6. Configure reverse proxy (Nginx)
7. Set up SSL certificates
8. Configure monitoring and logging

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d
```

### Environment Variables
See `IMPLEMENTATION_GUIDE.md` for complete environment variable configuration.

## 📊 Monitoring & Analytics

### Health Checks
- Database connectivity monitoring
- Redis connectivity monitoring
- Application health endpoints
- Service dependency monitoring

### Logging
- Request/response logging
- Error tracking and reporting
- Performance monitoring
- Security event logging

### Analytics
- User behavior tracking
- Performance metrics
- Error rates and debugging
- Business metrics and KPIs

## 🔒 Security

### Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Session management and security

### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection
- Rate limiting and throttling

### Privacy Compliance
- GDPR compliance features
- CCPA compliance features
- Data export capabilities
- Right to be forgotten implementation
- Privacy controls and settings

## 🤝 Contributing

We welcome contributions from the community! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

### Code Standards
- Follow TypeScript best practices
- Use ESLint and Prettier for code formatting
- Write comprehensive tests
- Document new features and APIs
- Follow conventional commit messages

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **NestJS** - Progressive Node.js framework
- **Next.js** - React framework for production
- **Prisma** - Next-generation ORM
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautifully designed components
- **Framer Motion** - Production-ready motion library

## 📞 Support

- **Documentation**: [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)
- **Issues**: [GitHub Issues](https://github.com/your-username/contrast/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/contrast/discussions)
- **Email**: support@contrast-app.com

## 🌟 Roadmap

### Phase 1: Essential Features ✅
- [x] AI-Powered Smart Matching Engine
- [x] Safety & Trust System
- [x] Advanced Privacy Controls
- [x] Intelligent Notification System
- [x] Comprehensive Activity System

### Phase 2: Engagement Features (In Progress)
- [ ] Gamification & Rewards System
- [ ] Social Proof & Community Building
- [ ] Enhanced Communication Tools
- [ ] Personalization Engine
- [ ] Analytics & Insights

### Phase 3: Scale Features (Planned)
- [ ] Premium Subscription Tiers
- [ ] Activity Marketplace
- [ ] Multi-language Support
- [ ] API & Integrations
- [ ] Performance & Reliability

### Phase 4: Innovation Features (Future)
- [ ] AI Conversation Coach
- [ ] Impact Measurement
- [ ] Virtual Reality Integration
- [ ] Accessibility Features

---

**Built with ❤️ for a more connected world**

*Contrast - Where differences become strengths*
