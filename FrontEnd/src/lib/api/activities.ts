import { apiClient, handleApiError, PaginationParams, SearchParams } from '../api-client';

// Types
export interface CreateActivityRequest {
  title: string;
  description: string;
  type: string;
  location: string;
  startDate: string;
  endDate?: string;
  maxParticipants?: number;
  isPublic: boolean;
  tags: string[];
  requirements?: string[];
}

export interface UpdateActivityRequest {
  title?: string;
  description?: string;
  type?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  maxParticipants?: number;
  isPublic?: boolean;
  tags?: string[];
  requirements?: string[];
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  type: string;
  location: string;
  startDate: string;
  endDate?: string;
  maxParticipants?: number;
  currentParticipants: number;
  isPublic: boolean;
  tags: string[];
  requirements?: string[];
  creator: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
  };
  participants: Array<{
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
    joinedAt: string;
  }>;
  isJoined: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityFilters {
  type?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  isPublic?: boolean;
  tags?: string[];
}

export interface SearchActivitiesResponse {
  activities: Activity[];
  total: number;
  hasMore: boolean;
}

// Activities API functions
export const activitiesApi = {
  // Create activity
  async createActivity(activityData: CreateActivityRequest): Promise<Activity> {
    try {
      const response = await apiClient.post('/activities', activityData);
      return response.data;
  } catch (error) {
    throw handleApiError(error as any);
    }
  },

  // Get public activities
  async getActivities(filters?: ActivityFilters & PaginationParams): Promise<Activity[]> {
    try {
      const response = await apiClient.get('/activities', {
        params: {
          type: filters?.type,
          location: filters?.location,
          limit: filters?.limit || 20,
          offset: filters?.offset || 0,
        },
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Search activities
  async searchActivities(params: SearchParams & ActivityFilters): Promise<SearchActivitiesResponse> {
    try {
      const response = await apiClient.get('/activities/search', {
        params: {
          q: params.q,
          type: params.type,
          location: params.location,
          limit: params.limit || 20,
          offset: params.offset || 0,
        },
      });
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get current user activities
  async getUserActivities(params?: PaginationParams): Promise<Activity[]> {
    try {
      const response = await apiClient.get('/activities/my-activities', {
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

  // Get activity by ID
  async getActivityById(activityId: string): Promise<Activity> {
    try {
      const response = await apiClient.get(`/activities/${activityId}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get activity participants
  async getActivityParticipants(activityId: string): Promise<Array<{
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
    joinedAt: string;
  }>> {
    try {
      const response = await apiClient.get(`/activities/${activityId}/participants`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Update activity
  async updateActivity(activityId: string, activityData: UpdateActivityRequest): Promise<Activity> {
    try {
      const response = await apiClient.put(`/activities/${activityId}`, activityData);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Delete activity
  async deleteActivity(activityId: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.delete(`/activities/${activityId}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Join activity
  async joinActivity(activityId: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.post(`/activities/${activityId}/join`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Leave activity
  async leaveActivity(activityId: string): Promise<{ message: string }> {
    try {
      const response = await apiClient.post(`/activities/${activityId}/leave`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },
};
