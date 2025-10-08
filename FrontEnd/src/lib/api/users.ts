import { apiClient, handleApiError, PaginationParams, SearchParams } from '../api-client';

// Types
export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  location?: string;
  politicalView?: 'LIBERAL' | 'MODERATE' | 'CONSERVATIVE';
  interests?: string[];
  background?: string;
  bio?: string;
  profileImage?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  location: string;
  politicalView: 'LIBERAL' | 'MODERATE' | 'CONSERVATIVE';
  interests: string[];
  background?: string;
  bio?: string;
  profileImage?: string;
  isVerified: boolean;
  isActive: boolean;
  lastActive: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserStats {
  totalConnections: number;
  totalActivities: number;
  totalMessages: number;
  profileViews: number;
  lastActive: string;
}

export interface SearchUsersResponse {
  users: UserProfile[];
  total: number;
  hasMore: boolean;
}

// Users API functions
export const usersApi = {
  // Get current user profile
  async getCurrentUser(): Promise<UserProfile> {
    try {
      const response = await apiClient.get('/users/me');
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Update current user profile
  async updateProfile(profileData: UpdateProfileRequest): Promise<UserProfile> {
    try {
      const response = await apiClient.put('/users/me', profileData);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get current user statistics
  async getUserStats(): Promise<UserStats> {
    try {
      const response = await apiClient.get('/users/me/stats');
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Search users
  async searchUsers(params: SearchParams): Promise<SearchUsersResponse> {
    try {
      const response = await apiClient.get('/users/search', {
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

  // Get user by ID
  async getUserById(userId: string): Promise<UserProfile> {
    try {
      const response = await apiClient.get(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },
};
