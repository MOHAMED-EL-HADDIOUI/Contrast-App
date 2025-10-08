import { apiClient, handleApiError, PaginationParams } from '../api-client';

// Types
export interface CreateConnectionRequest {
  targetUserId: string;
  message?: string;
}

export interface UpdateConnectionRequest {
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'BLOCKED';
  message?: string;
}

export interface Connection {
  id: string;
  requesterId: string;
  targetUserId: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'BLOCKED';
  message?: string;
  createdAt: string;
  updatedAt: string;
  requester: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
  };
  targetUser: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
  };
}

export interface ConnectionStats {
  totalConnections: number;
  acceptedConnections: number;
  pendingConnections: number;
  rejectedConnections: number;
  blockedConnections: number;
}

export interface MutualConnection {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  profileImage?: string;
  connectionDate: string;
}

// Connections API functions
export const connectionsApi = {
  // Create connection request
  async createConnection(connectionData: CreateConnectionRequest): Promise<Connection> {
    try {
      const response = await apiClient.post('/connections', connectionData);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get user connections
  async getConnections(params?: PaginationParams & { status?: string }): Promise<Connection[]> {
    try {
      const response = await apiClient.get('/connections', {
        params: {
          status: params?.status,
          limit: params?.limit || 20,
          offset: params?.offset || 0,
        },
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get connection statistics
  async getConnectionStats(): Promise<ConnectionStats> {
    try {
      const response = await apiClient.get('/connections/stats');
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get mutual connections with another user
  async getMutualConnections(otherUserId: string): Promise<MutualConnection[]> {
    try {
      const response = await apiClient.get(`/connections/mutual/${otherUserId}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get connection by ID
  async getConnectionById(connectionId: string): Promise<Connection> {
    try {
      const response = await apiClient.get(`/connections/${connectionId}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Update connection status
  async updateConnection(connectionId: string, updateData: UpdateConnectionRequest): Promise<Connection> {
    try {
      const response = await apiClient.put(`/connections/${connectionId}`, updateData);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Delete connection
  async deleteConnection(connectionId: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete(`/connections/${connectionId}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },
};
