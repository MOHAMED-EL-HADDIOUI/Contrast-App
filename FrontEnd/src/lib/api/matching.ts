import { apiClient, handleApiError, PaginationParams } from '../api-client';

// Types
export interface CreateMatchingProfileRequest {
  ageRange: {
    min: number;
    max: number;
  };
  locationRadius: number;
  interests: string[];
  politicalViewPreference?: 'LIBERAL' | 'MODERATE' | 'CONSERVATIVE' | 'ANY';
  activityTypes: string[];
  availability: {
    weekdays: boolean;
    weekends: boolean;
    evenings: boolean;
    mornings: boolean;
  };
  dealBreakers: string[];
  mustHaves: string[];
}

export interface UpdateMatchingProfileRequest {
  ageRange?: {
    min: number;
    max: number;
  };
  locationRadius?: number;
  interests?: string[];
  politicalViewPreference?: 'LIBERAL' | 'MODERATE' | 'CONSERVATIVE' | 'ANY';
  activityTypes?: string[];
  availability?: {
    weekdays: boolean;
    weekends: boolean;
    evenings: boolean;
    mornings: boolean;
  };
  dealBreakers?: string[];
  mustHaves?: string[];
}

export interface MatchingProfile {
  id: string;
  userId: string;
  ageRange: {
    min: number;
    max: number;
  };
  locationRadius: number;
  interests: string[];
  politicalViewPreference: 'LIBERAL' | 'MODERATE' | 'CONSERVATIVE' | 'ANY';
  activityTypes: string[];
  availability: {
    weekdays: boolean;
    weekends: boolean;
    evenings: boolean;
    mornings: boolean;
  };
  dealBreakers: string[];
  mustHaves: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PotentialMatch {
  id: string;
  user: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    age: number;
    location: string;
    interests: string[];
    profileImage?: string;
    isOnline: boolean;
    lastActive: string;
  };
  matchScore: {
    overall: number;
    interests: number;
    activities: number;
    location: number;
    availability: number;
  };
  sharedInterests: string[];
  sharedActivities: string[];
  distance: number;
  lastInteraction?: string;
  createdAt: string;
}

export interface MatchScoreResponse {
  overall: number;
  interests: number;
  activities: number;
  location: number;
  availability: number;
  breakdown: {
    sharedInterests: string[];
    sharedActivities: string[];
    distance: number;
    availabilityMatch: boolean;
  };
}

export interface MatchHistory {
  id: string;
  user: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    profileImage?: string;
  };
  matchScore: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'BLOCKED';
  createdAt: string;
  updatedAt: string;
}

export interface MatchingStats {
  totalMatches: number;
  acceptedMatches: number;
  rejectedMatches: number;
  pendingMatches: number;
  averageScore: number;
  topInterests: Array<{
    interest: string;
    count: number;
  }>;
  topActivities: Array<{
    activity: string;
    count: number;
  }>;
}

// Matching API functions
export const matchingApi = {
  // Create matching profile
  async createMatchingProfile(profileData: CreateMatchingProfileRequest): Promise<MatchingProfile> {
    try {
      const response = await apiClient.post('/matching/profile', profileData);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Update matching profile
  async updateMatchingProfile(profileData: UpdateMatchingProfileRequest): Promise<MatchingProfile> {
    try {
      const response = await apiClient.put('/matching/profile', profileData);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get matching profile
  async getMatchingProfile(): Promise<MatchingProfile> {
    try {
      const response = await apiClient.get('/matching/profile');
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get potential matches
  async getPotentialMatches(params?: PaginationParams): Promise<PotentialMatch[]> {
    try {
      const response = await apiClient.get('/matching/potential', {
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

  // Get match score with another user
  async getMatchScore(otherUserId: string): Promise<MatchScoreResponse> {
    try {
      const response = await apiClient.get(`/matching/score/${otherUserId}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Get match history
  async getMatchHistory(params?: PaginationParams): Promise<MatchHistory[]> {
    try {
      const response = await apiClient.get('/matching/history', {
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

  // Get matching statistics
  async getMatchingStats(): Promise<MatchingStats> {
    try {
      const response = await apiClient.get('/matching/stats');
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },

  // Refresh potential matches
  async refreshMatches(): Promise<{ message: string }> {
    try {
      const response = await apiClient.post('/matching/refresh');
      return response.data;
    } catch (error) {
      throw handleApiError(error as any);
    }
  },
};
