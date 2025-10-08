# Frontend-Backend Integration Guide

This guide explains how the frontend is integrated with the backend API and WebSocket services.

## 🚀 **Integration Overview**

The frontend has been fully integrated with the backend NestJS API and WebSocket services. All API calls, authentication, real-time features, and data management are now connected to the backend.

## 📁 **Integration Structure**

```
FrontEnd/src/
├── lib/
│   ├── api-client.ts          # Axios configuration with interceptors
│   └── api/                    # API service modules
│       ├── auth.ts            # Authentication API
│       ├── users.ts           # User management API
│       ├── matching.ts        # Matching algorithm API
│       ├── activities.ts      # Activity management API
│       ├── messages.ts        # Messaging API
│       ├── connections.ts     # Connection management API
│       └── index.ts           # API exports
├── lib/socket.ts              # Socket.io client service
├── store/auth-store.ts        # Authentication state management
├── hooks/use-socket.ts        # Socket hook integration
└── components/providers/      # Context providers
```

## 🔧 **API Integration**

### **API Client Configuration**

The `api-client.ts` file provides:
- **Axios instance** with base URL configuration
- **Request interceptors** for automatic token attachment
- **Response interceptors** for token refresh and error handling
- **Error handling** with custom ApiError class

```typescript
// Automatic token attachment
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Automatic token refresh on 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Attempt token refresh
      // Retry original request with new token
    }
  }
);
```

### **API Service Modules**

Each API module provides typed functions for backend endpoints:

#### **Authentication API (`auth.ts`)**
```typescript
// Login
const response = await authApi.login({ email, password });

// Register
const response = await authApi.register(userData);

// Token refresh
const response = await authApi.refreshToken(refreshToken);

// Logout
await authApi.logout(refreshToken);
```

#### **Users API (`users.ts`)**
```typescript
// Get current user
const user = await usersApi.getCurrentUser();

// Update profile
const updatedUser = await usersApi.updateProfile(profileData);

// Search users
const results = await usersApi.searchUsers({ q: 'search term' });
```

#### **Matching API (`matching.ts`)**
```typescript
// Get potential matches
const matches = await matchingApi.getPotentialMatches();

// Get match score
const score = await matchingApi.getMatchScore(otherUserId);

// Create matching profile
const profile = await matchingApi.createMatchingProfile(profileData);
```

#### **Activities API (`activities.ts`)**
```typescript
// Create activity
const activity = await activitiesApi.createActivity(activityData);

// Get activities
const activities = await activitiesApi.getActivities(filters);

// Join activity
await activitiesApi.joinActivity(activityId);
```

#### **Messages API (`messages.ts`)**
```typescript
// Send message
const message = await messagesApi.sendMessage({ receiverId, content });

// Get conversations
const conversations = await messagesApi.getConversations();

// Mark as read
await messagesApi.markAsRead(messageId);
```

#### **Connections API (`connections.ts`)**
```typescript
// Create connection
const connection = await connectionsApi.createConnection({ targetUserId });

// Get connections
const connections = await connectionsApi.getConnections();

// Update connection status
await connectionsApi.updateConnection(connectionId, { status: 'ACCEPTED' });
```

## 🔌 **WebSocket Integration**

### **Socket Service**

The `socket.ts` file provides a Socket.io client service that matches the backend WebSocket gateway:

```typescript
// Initialize connection
const socket = socketService.connect(token, userId);

// Send message (matching backend events)
socketService.sendMessage(receiverId, content);

// Typing indicators
socketService.sendTypingStart(receiverId);
socketService.sendTypingStop(receiverId);

// Mark message as read
socketService.markMessageAsRead(messageId);

// Get online status
socketService.getOnlineStatus(userIds);
```

### **Socket Events**

The frontend listens for these backend events:

```typescript
// Connection events
SOCKET_EVENTS.CONNECT
SOCKET_EVENTS.DISCONNECT
SOCKET_EVENTS.CONNECTED

// Message events
SOCKET_EVENTS.NEW_MESSAGE
SOCKET_EVENTS.MESSAGE_SENT
SOCKET_EVENTS.USER_TYPING

// Status events
SOCKET_EVENTS.CONNECTION_STATUS
SOCKET_EVENTS.ONLINE_STATUS

// Notification events
SOCKET_EVENTS.NOTIFICATION
```

### **Socket Hook Integration**

The `use-socket.ts` hook provides React integration:

```typescript
const {
  socket,
  isConnected,
  sendMessage,
  sendTyping,
  markAsRead,
  getOnlineStatus
} = useSocket();
```

## 🔐 **Authentication Integration**

### **Auth Store Integration**

The `auth-store.ts` has been updated to use the backend API:

```typescript
// Login with backend API
const login = async (email: string, password: string) => {
  const response = await authApi.login({ email, password });
  set({
    user: response.user,
    token: response.accessToken,
    refreshToken: response.refreshToken,
    isAuthenticated: true
  });
};

// Register with backend API
const register = async (userData: any) => {
  const response = await authApi.register(userData);
  // Update state with response
};

// Logout with backend API
const logout = async () => {
  await authApi.logout(refreshToken);
  // Clear state
};
```

### **Token Management**

- **Automatic token attachment** to all API requests
- **Automatic token refresh** on 401 errors
- **Persistent storage** of tokens and user data
- **Secure logout** with backend token invalidation

## 🌐 **Environment Configuration**

### **Environment Variables**

Update your `.env.local` file:

```env
# Backend API Configuration
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
NEXT_PUBLIC_WS_URL="http://localhost:3000"

# Database
DATABASE_URL="postgresql://username:password@localhost:5432/inverse_social"

# Authentication
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"
```

### **API Base URL**

The frontend automatically uses the configured API base URL for all requests:

```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
```

## 📊 **Data Flow**

### **Authentication Flow**

1. **User login/register** → Frontend calls `authApi.login/register`
2. **Backend validates** → Returns user data and tokens
3. **Frontend stores** → Tokens and user data in Zustand store
4. **Automatic attachment** → Tokens attached to all subsequent requests
5. **Token refresh** → Automatic refresh on 401 errors

### **Real-time Communication**

1. **Socket connection** → Frontend connects to backend WebSocket
2. **Authentication** → Socket authenticated with JWT token
3. **Event listening** → Frontend listens for backend events
4. **Event emission** → Frontend emits events to backend
5. **State updates** → UI updates based on real-time events

### **API Request Flow**

1. **Component action** → User triggers action (e.g., send message)
2. **API call** → Frontend calls appropriate API service
3. **Request interceptor** → Token automatically attached
4. **Backend processing** → Backend processes request
5. **Response handling** → Frontend handles response/errors
6. **State update** → UI state updated with response data

## 🚨 **Error Handling**

### **API Error Handling**

```typescript
try {
  const response = await authApi.login({ email, password });
  // Handle success
} catch (error) {
  if (error instanceof ApiError) {
    // Handle API-specific errors
    console.error('API Error:', error.message, error.status);
  } else {
    // Handle network/other errors
    console.error('Network Error:', error.message);
  }
}
```

### **Socket Error Handling**

```typescript
socket.on(SOCKET_EVENTS.CONNECT_ERROR, (error) => {
  console.error('Socket connection error:', error);
  // Handle connection errors
});
```

## 🔄 **State Management**

### **Authentication State**

- **User data** stored in Zustand store
- **Tokens** managed automatically
- **Authentication status** tracked globally
- **Persistent storage** across browser sessions

### **Real-time State**

- **Socket connection** status tracked
- **Online users** managed in UI store
- **Typing indicators** handled in real-time
- **Message delivery** status tracked

## 🧪 **Testing Integration**

### **API Testing**

```typescript
// Test API calls
const response = await authApi.login({ email: 'test@example.com', password: 'password' });
expect(response.user).toBeDefined();
expect(response.accessToken).toBeDefined();
```

### **Socket Testing**

```typescript
// Test socket connection
const socket = socketService.connect(token, userId);
expect(socket.connected).toBe(true);

// Test socket events
socket.emit('send_message', { receiverId, content });
```

## 🚀 **Deployment**

### **Production Configuration**

1. **Update environment variables** for production URLs
2. **Configure CORS** on backend for frontend domain
3. **Set up SSL certificates** for secure connections
4. **Configure rate limiting** and security headers

### **Backend Requirements**

- **NestJS backend** running on configured port
- **PostgreSQL database** with proper schema
- **Redis instance** for caching and sessions
- **WebSocket support** enabled

## 📝 **Usage Examples**

### **Complete Authentication Flow**

```typescript
// Login user
const { login, user, isAuthenticated } = useAuthStore();

await login('user@example.com', 'password');

if (isAuthenticated) {
  console.log('User logged in:', user);
}
```

### **Send Real-time Message**

```typescript
const { sendMessage } = useSocket();

// Send message
sendMessage({
  receiverId: 'user-id',
  content: 'Hello!'
});

// Handle incoming messages
socket.on('new_message', (message) => {
  console.log('New message:', message);
});
```

### **Create Activity**

```typescript
const activity = await activitiesApi.createActivity({
  title: 'Hiking Trip',
  description: 'Weekend hiking adventure',
  type: 'outdoor',
  location: 'Mountain Trail',
  startDate: '2024-01-15T10:00:00Z',
  isPublic: true,
  tags: ['hiking', 'outdoor', 'weekend']
});
```

## ✅ **Integration Checklist**

- [x] **API Client** configured with interceptors
- [x] **Authentication** integrated with backend
- [x] **All API services** implemented
- [x] **WebSocket integration** complete
- [x] **Error handling** implemented
- [x] **Token management** automated
- [x] **Real-time features** connected
- [x] **State management** updated
- [x] **Environment configuration** set up
- [x] **Type safety** maintained

## 🎯 **Next Steps**

1. **Start backend server** on configured port
2. **Update environment variables** for your setup
3. **Test API endpoints** with frontend
4. **Verify WebSocket connection** and events
5. **Deploy to production** with proper configuration

The frontend is now fully integrated with the backend and ready for development and production use!
