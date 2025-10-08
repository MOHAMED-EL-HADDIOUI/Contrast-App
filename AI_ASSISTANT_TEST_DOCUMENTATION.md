# AI Assistant Test Suite Documentation

## Overview

This document provides comprehensive information about the AI Assistant test suite, including unit tests, integration tests, and end-to-end tests for the Contrast AI Virtual Assistant system.

## Test Structure

### Backend Tests

```
BackEnd/src/modules/ai-assistant/
├── ollama/
│   ├── ollama.service.ts
│   └── ollama.service.spec.ts
├── rag/
│   ├── rag.service.ts
│   └── rag.service.spec.ts
├── contextual-assistance/
│   ├── contextual-assistance.service.ts
│   └── contextual-assistance.service.spec.ts
├── ai-assistant.service.ts
├── ai-assistant.service.spec.ts
├── ai-assistant.controller.ts
├── ai-assistant.controller.spec.ts
└── ai-assistant.integration.spec.ts
```

### Frontend Tests

```
FrontEnd/src/components/
├── ai-assistant/
│   ├── chat-widget.tsx
│   └── chat-widget.test.tsx
└── admin/
    ├── ai-assistant-admin-panel.tsx
    └── ai-assistant-admin-panel.test.tsx
```

## Running Tests

### Backend Tests

```bash
# Run all AI Assistant tests
npm run test:ai-assistant

# Run tests in watch mode
npm run test:ai-assistant:watch

# Run tests with coverage
npm run test:ai-assistant:cov

# Run specific test file
npm test -- ollama.service.spec.ts

# Run specific test suite
npm test -- --testNamePattern="OllamaService"
```

### Frontend Tests

```bash
# Run all AI Assistant tests
npm run test:ai-assistant

# Run tests in watch mode
npm run test:ai-assistant:watch

# Run tests with coverage
npm run test:ai-assistant:cov

# Run specific test file
npm test -- chat-widget.test.tsx
```

### Integration Tests

```bash
# Run integration tests
npm test -- ai-assistant.integration.spec.ts
```

## Test Categories

### 1. Unit Tests

#### Ollama Service Tests (`ollama.service.spec.ts`)
- **Model Management**: Testing model listing, pulling, and availability
- **Response Generation**: Testing synchronous and streaming responses
- **Error Handling**: Testing fallback responses and error scenarios
- **Health Checks**: Testing service health monitoring
- **Embedding Generation**: Testing text embedding functionality

**Key Test Cases:**
- `should return list of models`
- `should generate response successfully`
- `should handle errors gracefully`
- `should generate streaming response`
- `should return true when healthy`

#### RAG Service Tests (`rag.service.spec.ts`)
- **Document Processing**: Testing text chunking and embedding generation
- **Search Functionality**: Testing semantic and keyword search
- **Context Building**: Testing query context enhancement
- **Intent Detection**: Testing query intent classification
- **Result Ranking**: Testing search result combination and ranking

**Key Test Cases:**
- `should split text into appropriate chunks`
- `should generate embedding successfully`
- `should perform semantic search successfully`
- `should detect query intent correctly`
- `should combine and rerank results`

#### AI Assistant Service Tests (`ai-assistant.service.spec.ts`)
- **Message Processing**: Testing user message handling
- **Conversation Management**: Testing conversation creation and history
- **Context Integration**: Testing RAG and user context integration
- **Response Generation**: Testing AI response creation
- **Feedback Handling**: Testing user feedback collection
- **Escalation**: Testing human support escalation

**Key Test Cases:**
- `should process user message successfully`
- `should stream user message successfully`
- `should return conversation history`
- `should submit feedback successfully`
- `should escalate to human support`

#### Contextual Assistance Tests (`contextual-assistance.service.spec.ts`)
- **User State Detection**: Testing user state classification
- **Contextual Suggestions**: Testing page-specific suggestions
- **Proactive Messaging**: Testing automatic help triggers
- **User Tracking**: Testing interaction tracking
- **Personalization**: Testing user-specific assistance

**Key Test Cases:**
- `should return suggestions for new user on homepage`
- `should trigger first visit message`
- `should track user interaction successfully`
- `should determine user state correctly`

### 2. Controller Tests

#### AI Assistant Controller Tests (`ai-assistant.controller.spec.ts`)
- **API Endpoints**: Testing all REST endpoints
- **Request Validation**: Testing DTO validation
- **Response Formatting**: Testing response structure
- **Error Handling**: Testing error responses
- **Authentication**: Testing auth requirements

**Key Test Cases:**
- `should process chat message successfully`
- `should stream chat response`
- `should submit feedback successfully`
- `should escalate to human support`
- `should require authentication`

### 3. Integration Tests

#### AI Assistant Integration Tests (`ai-assistant.integration.spec.ts`)
- **End-to-End Flow**: Testing complete user interaction flow
- **Service Integration**: Testing service communication
- **Database Integration**: Testing data persistence
- **Error Scenarios**: Testing system-wide error handling
- **Performance**: Testing response times and throughput

**Key Test Cases:**
- `should return health status`
- `should process chat message`
- `should handle chat errors gracefully`
- `should validate chat message DTO`
- `should require authentication`

### 4. Frontend Tests

#### Chat Widget Tests (`chat-widget.test.tsx`)
- **Component Rendering**: Testing component display and state
- **User Interactions**: Testing button clicks and form submissions
- **API Integration**: Testing backend communication
- **Error Handling**: Testing error states and fallbacks
- **Accessibility**: Testing keyboard navigation and screen readers

**Key Test Cases:**
- `should render chat button when closed`
- `should open chat widget when button is clicked`
- `should send message when enter is pressed`
- `should display user and assistant messages`
- `should show feedback buttons for assistant messages`
- `should handle API errors gracefully`

#### Admin Panel Tests (`ai-assistant-admin-panel.test.tsx`)
- **Dashboard Display**: Testing analytics and metrics display
- **Knowledge Management**: Testing content CRUD operations
- **Conversation Monitoring**: Testing conversation review
- **Settings Management**: Testing configuration updates
- **Tab Navigation**: Testing interface navigation

**Key Test Cases:**
- `should render admin panel with all sections`
- `should display analytics overview cards`
- `should show knowledge base items`
- `should add new knowledge base item`
- `should update settings`

## Test Configuration

### Backend Configuration

**Jest Configuration** (`test/jest-ai-assistant.config.js`):
```javascript
module.exports = {
  displayName: 'AI Assistant Tests',
  testEnvironment: 'node',
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: [
    'modules/ai-assistant/**/*.(t|j)s',
    '!modules/ai-assistant/**/*.spec.ts',
  ],
  coverageDirectory: '../coverage/ai-assistant',
  testTimeout: 10000,
};
```

**Test Setup** (`test/setup.ts`):
- Environment variable mocking
- Global fetch mocking
- Console method mocking
- Error handling setup

### Frontend Configuration

**Jest Configuration** (`jest.config.js`):
```javascript
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jsdom',
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
  ],
};
```

**Test Setup** (`jest.setup.js`):
- Next.js router mocking
- DOM API mocking (localStorage, ResizeObserver, etc.)
- Fetch API mocking
- Cleanup after each test

## Mocking Strategy

### Backend Mocks

1. **PrismaService**: Mocked for database operations
2. **OllamaService**: Mocked for AI model interactions
3. **RAGService**: Mocked for knowledge retrieval
4. **ConfigService**: Mocked for environment variables
5. **Axios**: Mocked for HTTP requests

### Frontend Mocks

1. **Fetch API**: Mocked for HTTP requests
2. **Next.js Router**: Mocked for navigation
3. **localStorage**: Mocked for data persistence
4. **DOM APIs**: Mocked for browser compatibility

## Coverage Goals

### Backend Coverage Targets
- **Statements**: 90%+
- **Branches**: 85%+
- **Functions**: 90%+
- **Lines**: 90%+

### Frontend Coverage Targets
- **Statements**: 85%+
- **Branches**: 80%+
- **Functions**: 85%+
- **Lines**: 85%+

## Test Data

### Mock Data Examples

**User Data:**
```typescript
const mockUser = {
  id: 'user1',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john@example.com',
  createdAt: new Date('2024-01-01'),
  politicalView: 'MODERATE',
  interests: ['hiking', 'cooking'],
};
```

**Conversation Data:**
```typescript
const mockMessages = [
  {
    id: 'msg1',
    role: 'user',
    content: 'Hello',
    timestamp: new Date(),
  },
  {
    id: 'msg2',
    role: 'assistant',
    content: 'Hi there!',
    timestamp: new Date(),
    sources: ['About Contrast'],
    suggestions: ['What can I help with?'],
  },
];
```

**Knowledge Base Data:**
```typescript
const mockKnowledgeItem = {
  id: '1',
  title: 'About Contrast',
  content: 'Contrast is an innovative social platform...',
  category: 'platform_info',
  lastUpdated: new Date('2024-01-15'),
  views: 1234,
  isActive: true,
};
```

## Continuous Integration

### GitHub Actions Workflow

```yaml
name: AI Assistant Tests
on: [push, pull_request]
jobs:
  test-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: cd BackEnd && npm ci
      - run: cd BackEnd && npm run test:ai-assistant:cov
      
  test-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: cd FrontEnd && npm ci
      - run: cd FrontEnd && npm run test:ai-assistant:cov
```

## Debugging Tests

### Common Issues

1. **Timeout Errors**: Increase test timeout in configuration
2. **Mock Issues**: Ensure mocks are properly reset between tests
3. **Async Issues**: Use `waitFor` for async operations
4. **Environment Issues**: Check environment variable mocking

### Debug Commands

```bash
# Run tests with verbose output
npm test -- --verbose

# Run specific test with debug
npm test -- --testNamePattern="specific test" --verbose

# Run tests with coverage and debug
npm run test:ai-assistant:cov -- --verbose
```

## Best Practices

### Test Writing

1. **Arrange-Act-Assert**: Structure tests clearly
2. **Descriptive Names**: Use clear, descriptive test names
3. **Single Responsibility**: Test one thing per test
4. **Mock External Dependencies**: Isolate units under test
5. **Clean Setup/Teardown**: Reset state between tests

### Test Maintenance

1. **Regular Updates**: Keep tests updated with code changes
2. **Refactoring**: Refactor tests when refactoring code
3. **Coverage Monitoring**: Monitor coverage trends
4. **Performance**: Keep tests fast and efficient
5. **Documentation**: Document complex test scenarios

## Future Enhancements

### Planned Improvements

1. **E2E Tests**: Add Playwright tests for complete user flows
2. **Performance Tests**: Add load testing for AI endpoints
3. **Visual Tests**: Add visual regression testing
4. **Accessibility Tests**: Add automated accessibility testing
5. **Security Tests**: Add security-focused test cases

### Test Automation

1. **Auto-testing**: Run tests on code changes
2. **Coverage Gates**: Enforce minimum coverage requirements
3. **Performance Gates**: Enforce performance benchmarks
4. **Quality Gates**: Enforce code quality standards

This comprehensive test suite ensures the AI Assistant system is reliable, maintainable, and performs as expected across all scenarios.
