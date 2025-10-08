import { io, Socket } from 'socket.io-client';

// Socket events (matching backend WebSocket gateway)
export const SOCKET_EVENTS = {
  // Connection events
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  CONNECT_ERROR: 'connect_error',
  CONNECTED: 'connected',
  
  // Message events (matching backend)
  SEND_MESSAGE: 'send_message',
  MESSAGE_SENT: 'message_sent',
  NEW_MESSAGE: 'new_message',
  MARK_READ: 'mark_read',
  TYPING_START: 'typing_start',
  TYPING_STOP: 'typing_stop',
  USER_TYPING: 'user_typing',
  
  // Notification events
  NOTIFICATION: 'notification',
  
  // User events
  CONNECTION_STATUS: 'connection_status',
  ONLINE_STATUS: 'online_status',
  GET_ONLINE_STATUS: 'get_online_status',
  
  // Activity events
  ACTIVITY_CREATED: 'activity_created',
  ACTIVITY_UPDATED: 'activity_updated',
  ACTIVITY_DELETED: 'activity_deleted',
  ACTIVITY_JOINED: 'activity_joined',
  ACTIVITY_LEFT: 'activity_left',
  
  // Match events
  MATCH_FOUND: 'match_found',
  MATCH_ACCEPTED: 'match_accepted',
  MATCH_REJECTED: 'match_rejected',
  
  // Connection events
  CONNECTION_REQUEST: 'connection_request',
  CONNECTION_ACCEPTED: 'connection_accepted',
  CONNECTION_REJECTED: 'connection_rejected',
} as const;

class SocketService {
  private socket: Socket | null = null;
  private isConnected = false;

  connect(token: string, userId: string) {
    if (this.socket?.connected) {
      return this.socket;
    }

    // Use the chat namespace to match backend WebSocket gateway
    this.socket = io(`${process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000'}/chat`, {
      auth: {
        token,
        userId,
      },
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    this.socket.on(SOCKET_EVENTS.CONNECT, () => {
      console.log('Connected to server');
      this.isConnected = true;
    });

    this.socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      console.log('Disconnected from server');
      this.isConnected = false;
    });

    this.socket.on(SOCKET_EVENTS.CONNECT_ERROR, (error) => {
      console.error('Connection error:', error);
    });

    this.socket.on(SOCKET_EVENTS.CONNECTED, (data) => {
      console.log('Successfully connected to chat:', data);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  emit(event: string, data: any) {
    if (this.socket && this.isConnected) {
      this.socket.emit(event, data);
    }
  }

  on(event: string, callback: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  off(event: string, callback?: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // Message methods (matching backend events)
  sendMessage(receiverId: string, content: string) {
    this.emit(SOCKET_EVENTS.SEND_MESSAGE, { receiverId, content });
  }

  sendTypingStart(receiverId: string) {
    this.emit(SOCKET_EVENTS.TYPING_START, { receiverId });
  }

  sendTypingStop(receiverId: string) {
    this.emit(SOCKET_EVENTS.TYPING_STOP, { receiverId });
  }

  markMessageAsRead(messageId: string) {
    this.emit(SOCKET_EVENTS.MARK_READ, { messageId });
  }

  getOnlineStatus(userIds: string[]) {
    this.emit(SOCKET_EVENTS.GET_ONLINE_STATUS, { userIds });
  }

  get connected() {
    return this.isConnected;
  }

  get socketInstance() {
    return this.socket;
  }
}

export const socketService = new SocketService();
