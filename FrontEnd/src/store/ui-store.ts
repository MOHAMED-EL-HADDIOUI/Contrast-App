import { create } from 'zustand';
import { UIState, ChatState, MatchingState } from '@/types';

interface UIStore extends UIState {
  // UI State
  theme: 'light' | 'dark' | 'system';
  sidebarOpen: boolean;
  notificationsOpen: boolean;
  searchOpen: boolean;
  loading: boolean;
  error?: string;

  // Chat State
  chat: ChatState;

  // Matching State
  matching: MatchingState;

  // Actions
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setSidebarOpen: (open: boolean) => void;
  setNotificationsOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error?: string) => void;
  clearError: () => void;

  // Chat Actions
  setActiveConversation: (conversationId?: string) => void;
  addTypingUser: (userId: string) => void;
  removeTypingUser: (userId: string) => void;
  setOnlineUsers: (userIds: string[]) => void;
  setUnreadCount: (count: number) => void;

  // Matching Actions
  setCurrentMatches: (matches: any[]) => void;
  addViewedMatch: (matchId: string) => void;
  addLikedMatch: (matchId: string) => void;
  addPassedMatch: (matchId: string) => void;
  setMatchingFilters: (filters: any) => void;
  clearMatchingState: () => void;
}

export const useUIStore = create<UIStore>((set, get) => ({
  // Initial State
  theme: 'system',
  sidebarOpen: false,
  notificationsOpen: false,
  searchOpen: false,
  loading: false,
  error: undefined,

  // Chat State
  chat: {
    activeConversation: undefined,
    typingUsers: [],
    onlineUsers: [],
    unreadCount: 0,
  },

  // Matching State
  matching: {
    currentMatches: [],
    viewedMatches: [],
    likedMatches: [],
    passedMatches: [],
    filters: {
      ageRange: [18, 65],
      locationRadius: 50,
      activityTypes: [],
      politicalPreference: 'any',
      verifiedOnly: false,
      onlineOnly: false,
    },
  },

  // UI Actions
  setTheme: (theme) => set({ theme }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setNotificationsOpen: (notificationsOpen) => set({ notificationsOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: undefined }),

  // Chat Actions
  setActiveConversation: (activeConversation) =>
    set((state) => ({
      chat: { ...state.chat, activeConversation },
    })),

  addTypingUser: (userId) =>
    set((state) => ({
      chat: {
        ...state.chat,
        typingUsers: [...state.chat.typingUsers.filter(id => id !== userId), userId],
      },
    })),

  removeTypingUser: (userId) =>
    set((state) => ({
      chat: {
        ...state.chat,
        typingUsers: state.chat.typingUsers.filter(id => id !== userId),
      },
    })),

  setOnlineUsers: (onlineUsers) =>
    set((state) => ({
      chat: { ...state.chat, onlineUsers },
    })),

  setUnreadCount: (unreadCount) =>
    set((state) => ({
      chat: { ...state.chat, unreadCount },
    })),

  // Matching Actions
  setCurrentMatches: (currentMatches) =>
    set((state) => ({
      matching: { ...state.matching, currentMatches },
    })),

  addViewedMatch: (matchId) =>
    set((state) => ({
      matching: {
        ...state.matching,
        viewedMatches: [...state.matching.viewedMatches, matchId],
      },
    })),

  addLikedMatch: (matchId) =>
    set((state) => ({
      matching: {
        ...state.matching,
        likedMatches: [...state.matching.likedMatches, matchId],
      },
    })),

  addPassedMatch: (matchId) =>
    set((state) => ({
      matching: {
        ...state.matching,
        passedMatches: [...state.matching.passedMatches, matchId],
      },
    })),

  setMatchingFilters: (filters) =>
    set((state) => ({
      matching: { ...state.matching, filters },
    })),

  clearMatchingState: () =>
    set((state) => ({
      matching: {
        ...state.matching,
        currentMatches: [],
        viewedMatches: [],
        likedMatches: [],
        passedMatches: [],
      },
    })),
}));
