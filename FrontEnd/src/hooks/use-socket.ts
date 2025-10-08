'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { useUIStore } from '@/store/ui-store';
import { socketService, SOCKET_EVENTS } from '@/lib/socket';
import { Message, Notification } from '@/types';

export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const { token, user } = useAuthStore();
  const { 
    addTypingUser, 
    removeTypingUser, 
    setOnlineUsers, 
    setUnreadCount 
  } = useUIStore();

  useEffect(() => {
    if (!token || !user) return;

    const socket = socketService.connect(token, user.id);

    // Connection events
    socket.on(SOCKET_EVENTS.CONNECT, () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    socket.on(SOCKET_EVENTS.CONNECTED, (data) => {
      console.log('Successfully connected to chat:', data);
      setIsConnected(true);
    });

    // Message events (matching backend)
    socket.on(SOCKET_EVENTS.NEW_MESSAGE, (message: Message) => {
      console.log('New message received:', message);
      // Handle new message
      // This would typically update the messages state
    });

    socket.on(SOCKET_EVENTS.MESSAGE_SENT, (data: any) => {
      console.log('Message sent confirmation:', data);
    });

    // Typing events (matching backend)
    socket.on(SOCKET_EVENTS.USER_TYPING, (data: { userId: string; isTyping: boolean }) => {
      if (data.isTyping) {
        addTypingUser(data.userId);
      } else {
        removeTypingUser(data.userId);
      }
    });

    // Online status events (matching backend)
    socket.on(SOCKET_EVENTS.CONNECTION_STATUS, (data: { userId: string; isOnline: boolean }) => {
      console.log('User online status changed:', data);
      // Update online users list
    });

    socket.on(SOCKET_EVENTS.ONLINE_STATUS, (data: Array<{ userId: string; isOnline: boolean }>) => {
      console.log('Online status response:', data);
      // Update online users list
    });

    // Notification events
    socket.on(SOCKET_EVENTS.NOTIFICATION, (notification: Notification) => {
      console.log('New notification:', notification);
      // Handle notification
      // This would typically show a toast or update the notification count
    });

    // Match events
    socket.on(SOCKET_EVENTS.MATCH_FOUND, (data: any) => {
      console.log('New match found:', data);
      // Handle new match
    });

    return () => {
      socketService.disconnect();
      setIsConnected(false);
    };
  }, [token, user, addTypingUser, removeTypingUser]);

  const sendMessage = (message: Partial<Message>) => {
    const receiverId = (message as any)?.receiver?.id as string | undefined;
    const content = message.content;
    if (socketService.connected && receiverId && content) {
      socketService.sendMessage(receiverId, content);
    }
  };

  const sendTyping = (isTyping: boolean, receiverId: string) => {
    if (socketService.connected) {
      if (isTyping) {
        socketService.sendTypingStart(receiverId);
      } else {
        socketService.sendTypingStop(receiverId);
      }
    }
  };

  const joinConversation = (conversationId: string) => {
    if (socketService.connected) {
      socketService.emit('join_conversation', { conversationId });
    }
  };

  const leaveConversation = (conversationId: string) => {
    if (socketService.connected) {
      socketService.emit('leave_conversation', { conversationId });
    }
  };

  const markAsRead = (messageId: string) => {
    if (socketService.connected) {
      socketService.markMessageAsRead(messageId);
    }
  };

  const getOnlineStatus = (userIds: string[]) => {
    if (socketService.connected) {
      socketService.getOnlineStatus(userIds);
    }
  };

  return {
    socket: socketService.socketInstance,
    isConnected,
    sendMessage,
    sendTyping,
    joinConversation,
    leaveConversation,
    markAsRead,
    getOnlineStatus,
  };
}
