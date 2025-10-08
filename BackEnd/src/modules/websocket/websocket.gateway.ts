import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import { MessagesService } from '../messages/messages.service';
import { NotificationsService } from '../notifications/notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  user?: any;
}

@WebSocketGateway({
  cors: {
    origin: process.env.WS_CORS_ORIGIN || 'http://localhost:3001',
    credentials: true,
  },
  namespace: '/chat',
})
export class ChatWebSocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, string>(); // userId -> socketId

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private messagesService: MessagesService,
    private notificationsService: NotificationsService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      // Extract token from handshake
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');
      
      if (!token) {
        client.disconnect();
        return;
      }

      // Verify JWT token
      const payload = this.jwtService.verify(token, {
        secret: this.configService.get('jwt.secret'),
      });

      // Get user from database
      const user = await this.getUserFromToken(payload.sub);
      if (!user) {
        client.disconnect();
        return;
      }

      // Store user info in socket
      client.userId = user.id;
      client.user = user;
      this.connectedUsers.set(user.id, client.id);

      // Join user to their personal room
      await client.join(`user:${user.id}`);

      // Send connection confirmation
      client.emit('connected', {
        message: 'Successfully connected to chat',
        userId: user.id,
      });

      // Notify user's connections about online status
      await this.notifyConnectionsOnlineStatus(user.id, true);

      console.log(`User ${user.username} connected with socket ${client.id}`);
    } catch (error) {
      console.error('Connection error:', error);
      client.disconnect();
    }
  }

  async handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      this.connectedUsers.delete(client.userId);
      
      // Notify user's connections about offline status
      await this.notifyConnectionsOnlineStatus(client.userId, false);
      
      console.log(`User ${client.user?.username} disconnected`);
    }
  }

  @SubscribeMessage('send_message')
  async handleMessage(
    @MessageBody() data: { receiverId: string; content: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!client.userId) {
      return { error: 'Not authenticated' };
    }

    try {
      // Create message in database
      const message = await this.messagesService.createMessage({
        senderId: client.userId,
        receiverId: data.receiverId,
        content: data.content,
      });

      // Send message to receiver if they're online
      const receiverSocketId = this.connectedUsers.get(data.receiverId);
      if (receiverSocketId) {
        this.server.to(receiverSocketId).emit('new_message', {
          id: message.id,
          senderId: message.sender.id,
          receiverId: message.receiver.id,
          content: message.content,
          createdAt: message.createdAt,
        });
      }

      // Send confirmation to sender
      client.emit('message_sent', {
        id: message.id,
        status: 'sent',
      });

      // Create notification for receiver
      await this.notificationsService.createNotification({
        userId: data.receiverId,
        type: 'MESSAGE_RECEIVED',
        title: 'New Message',
        message: `You received a message from ${client.user?.username}`,
        data: { messageId: message.id, senderId: client.userId },
      });

      return { success: true, messageId: message.id };
    } catch (error) {
      console.error('Message sending error:', error);
      return { error: 'Failed to send message' };
    }
  }

  @SubscribeMessage('typing_start')
  async handleTypingStart(
    @MessageBody() data: { receiverId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!client.userId) return;

    const receiverSocketId = this.connectedUsers.get(data.receiverId);
    if (receiverSocketId) {
      this.server.to(receiverSocketId).emit('user_typing', {
        userId: client.userId,
        isTyping: true,
      });
    }
  }

  @SubscribeMessage('typing_stop')
  async handleTypingStop(
    @MessageBody() data: { receiverId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!client.userId) return;

    const receiverSocketId = this.connectedUsers.get(data.receiverId);
    if (receiverSocketId) {
      this.server.to(receiverSocketId).emit('user_typing', {
        userId: client.userId,
        isTyping: false,
      });
    }
  }

  @SubscribeMessage('mark_read')
  async handleMarkRead(
    @MessageBody() data: { messageId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!client.userId) return;

    try {
      await this.messagesService.markAsRead(data.messageId, client.userId);
      return { success: true };
    } catch (error) {
      console.error('Mark read error:', error);
      return { error: 'Failed to mark message as read' };
    }
  }

  @SubscribeMessage('get_online_status')
  async handleGetOnlineStatus(
    @MessageBody() data: { userIds: string[] },
    @ConnectedSocket() client: AuthenticatedSocket,
  ) {
    if (!client.userId) return;

    const onlineStatus = data.userIds.map(userId => ({
      userId,
      isOnline: this.connectedUsers.has(userId),
    }));

    client.emit('online_status', onlineStatus);
  }

  // Helper methods
  private async getUserFromToken(userId: string) {
    // This would typically fetch from database
    // For now, return a mock user
    return {
      id: userId,
      username: 'user',
      firstName: 'User',
      lastName: 'Name',
    };
  }

  private async notifyConnectionsOnlineStatus(userId: string, isOnline: boolean) {
    // Get user's connections
    const connections = await this.getUserConnections(userId);
    
    // Notify each connection about online status
    for (const connectionId of connections) {
      const connectionSocketId = this.connectedUsers.get(connectionId);
      if (connectionSocketId) {
        this.server.to(connectionSocketId).emit('connection_status', {
          userId,
          isOnline,
        });
      }
    }
  }

  private async getUserConnections(userId: string): Promise<string[]> {
    // This would fetch from database
    // For now, return empty array
    return [];
  }

  // Public methods for other services to use
  async sendNotificationToUser(userId: string, notification: any) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('notification', notification);
    }
  }

  async sendMessageToUser(userId: string, message: any) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('new_message', message);
    }
  }

  async broadcastToRoom(room: string, event: string, data: any) {
    this.server.to(room).emit(event, data);
  }

  async joinUserToRoom(userId: string, room: string) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      const socket = this.server.sockets.sockets.get(socketId);
      if (socket) {
        socket.join(room);
      }
    }
  }

  async removeUserFromRoom(userId: string, room: string) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      const socket = this.server.sockets.sockets.get(socketId);
      if (socket) {
        socket.leave(room);
      }
    }
  }
}
