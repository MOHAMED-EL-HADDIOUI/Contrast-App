import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';
import { authApi, type AuthResponse } from '@/lib/api/auth';
import { ApiError } from '@/lib/api-client';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setRefreshToken: (refreshToken: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
  clearError: () => void;
  refreshAuth: () => Promise<void>;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setToken: (token) => set({ token }),
      setRefreshToken: (refreshToken) => set({ refreshToken }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      
      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response: AuthResponse = await authApi.login({ email, password });
          
          set({
            user: {
              id: response.user.id,
              email: response.user.email,
              username: response.user.username,
              firstName: response.user.firstName,
              lastName: response.user.lastName,
              dateOfBirth: new Date().toISOString(),
              location: '',
              politicalView: 'APOLITICAL' as any,
              interests: [],
              isVerified: response.user.isVerified,
              isActive: true,
              lastActive: new Date().toISOString(),
              createdAt: response.user.createdAt,
              updatedAt: new Date().toISOString(),
            },
            token: response.accessToken,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          const errorMessage = error instanceof ApiError 
            ? error.message 
            : 'Login failed. Please try again.';
          
          set({
            error: errorMessage,
            isLoading: false,
          });
        }
      },

      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const response: AuthResponse = await authApi.register(userData);
          
          set({
            user: {
              id: response.user.id,
              email: response.user.email,
              username: response.user.username,
              firstName: response.user.firstName,
              lastName: response.user.lastName,
              dateOfBirth: new Date().toISOString(),
              location: '',
              politicalView: 'APOLITICAL' as any,
              interests: [],
              isVerified: response.user.isVerified,
              isActive: true,
              lastActive: new Date().toISOString(),
              createdAt: response.user.createdAt,
              updatedAt: new Date().toISOString(),
            },
            token: response.accessToken,
            refreshToken: response.refreshToken,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          const errorMessage = error instanceof ApiError 
            ? error.message 
            : 'Registration failed. Please try again.';
          
          set({
            error: errorMessage,
            isLoading: false,
          });
        }
      },
      
      logout: async () => {
        const { refreshToken } = get();
        
        try {
          if (refreshToken) {
            await authApi.logout(refreshToken);
          }
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            error: null,
          });
        }
      },
      
      updateUser: (updates) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...updates } });
        }
      },
      
      clearError: () => set({ error: null }),

      refreshAuth: async () => {
        const { refreshToken } = get();
        
        if (!refreshToken) {
          set({ isAuthenticated: false });
          return;
        }
        
        try {
          const response = await authApi.refreshToken(refreshToken);
          set({
            token: response.accessToken,
            isAuthenticated: true,
          });
        } catch (error) {
          console.error('Token refresh failed:', error);
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
