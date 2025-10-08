# Connection Test Guide

This guide explains how to test the connection between the frontend and backend of the Contrast application.

## Prerequisites

1. Node.js installed (version 18 or higher)
2. PostgreSQL database running
3. Redis server running

## Running the Backend

1. Open a terminal/command prompt
2. Navigate to the backend directory:
   ```
   cd BackEnd
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Start the backend in development mode:
   ```
   npm run start:dev
   ```
   
The backend will start on port 3000 by default.

## Running the Frontend

1. Open a new terminal/command prompt
2. Navigate to the frontend directory:
   ```
   cd FrontEnd
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Start the frontend in development mode:
   ```
   npm run dev
   ```
   
The frontend will start on port 3001 by default.

## Testing the Connection

Once both services are running:

1. Open your browser and navigate to:
   - Frontend: http://localhost:3001
   - Backend API Docs: http://localhost:3000/api/v1/docs

2. Test the API connection by visiting:
   - http://localhost:3001/api-test

3. Test the WebSocket connection by visiting:
   - http://localhost:3001/websocket-test

## Expected Results

1. **API Connection Test**: Should show a successful response from the backend health endpoint
2. **WebSocket Connection Test**: Should show "Connected" status and allow sending/receiving messages

## Troubleshooting

### Common Issues

1. **Port Conflicts**: 
   - Backend runs on port 3000
   - Frontend runs on port 3001
   - Ensure these ports are available

2. **CORS Errors**:
   - The backend is configured to accept requests from http://localhost:3001
   - Check the CORS configuration in `BackEnd/src/main.ts`

3. **Connection Refused**:
   - Ensure both services are running
   - Check that no firewall is blocking the connections

### Environment Variables

The connection settings can be adjusted using environment variables:

**Backend (.env file)**:
```
PORT=3000
CORS_ORIGIN=http://localhost:3001
```

**Frontend (.env file)**:
```
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_WS_URL=http://localhost:3000
```

## API Endpoints

The backend exposes the following key endpoints:

- Health Check: `GET /api/v1/health`
- Authentication: `POST /api/v1/auth/login`, `POST /api/v1/auth/register`
- User Management: `GET /api/v1/users/me`
- Matching: `GET /api/v1/matching/potential`
- Activities: `GET /api/v1/activities`
- Messages: `GET /api/v1/messages/conversations`

All endpoints are documented in the Swagger UI at: http://localhost:3000/api/v1/docs