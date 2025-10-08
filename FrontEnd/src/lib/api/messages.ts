import { apiClient, handleApiError, PaginationParams, SearchParams } from '../api-client';

// Types
export interface CreateMessageRequest {
  receiverId: string;
  content: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
  sender: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
  };
  receiver: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
  };
}

export interface Conversation {
  id: string;
  otherUser: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
    isOnline: boolean;
    lastActive: string;
  };
  lastMessage?: {
    id: string;
    content: string;
    senderId: string;
    createdAt: string;
    isRead: boolean;
  };
  unreadCount: number;
  updatedAt: string;
}

export interface UnreadCountResponse {
  unreadCount: number;
}

// Messages API functions
export const messagesApi = {
  // Send message
  async sendMessage(messageData: CreateMessageRequest): Promise<Message> {
    try {
      const response = await apiClient.post('/messages', messageData);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get conversations
  async getConversations(params?: PaginationParams): Promise<Conversation[]> {
    try {
      const response = await apiClient.get('/messages/conversations', {
        params: {
          limit: params?.limit || 20,
          offset: params?.offset || 0,
        },
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get messages with specific user
  async getMessages(otherUserId: string, params?: PaginationParams): Promise<Message[]> {
    try {
      const response = await apiClient.get(`/messages/conversation/${otherUserId}`, {
        params: {
          limit: params?.limit || 50,
          offset: params?.offset || 0,
        },
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Search messages
  async searchMessages(params: SearchParams): Promise<Message[]> {
    try {
      const response = await apiClient.get('/messages/search', {
        params: {
          q: params.q,
          limit: params.limit || 20,
          offset: params.offset || 0,
        },
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get unread message count
  async getUnreadCount(): Promise<UnreadCountResponse> {
    try {
      const response = await apiClient.get('/messages/unread-count');
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Mark message as read
  async markAsRead(messageId: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.put(`/messages/${messageId}/read`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Mark conversation as read
  async markConversationAsRead(otherUserId: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.put(`/messages/conversation/${otherUserId}/read`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Delete message
  async deleteMessage(messageId: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete(`/messages/${messageId}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },
};
