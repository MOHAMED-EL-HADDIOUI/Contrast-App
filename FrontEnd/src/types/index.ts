// User types
export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  location: string;
  politicalView: PoliticalView;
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

export interface UserProfile extends User {
  age: number;
  matchingProfile?: MatchingProfile;
  stats?: UserStats;
}

export interface UserStats {
  connections: number;
  activities: number;
  messages: number;
  averageMatchScore?: number;
}

// Political views
export enum PoliticalView {
  LIBERAL = 'LIBERAL',
  CONSERVATIVE = 'CONSERVATIVE',
  MODERATE = 'MODERATE',
  LIBERTARIAN = 'LIBERTARIAN',
  SOCIALIST = 'SOCIALIST',
  APOLITICAL = 'APOLITICAL',
}

// Activity types
export enum ActivityType {
  SPORTS = 'SPORTS',
  ARTS = 'ARTS',
  MUSIC = 'MUSIC',
  TRAVEL = 'TRAVEL',
  TECHNOLOGY = 'TECHNOLOGY',
  EDUCATION = 'EDUCATION',
  VOLUNTEERING = 'VOLUNTEERING',
  BUSINESS = 'BUSINESS',
  ENTERTAINMENT = 'ENTERTAINMENT',
  LIFESTYLE = 'LIFESTYLE',
}

// Matching types
export interface MatchingProfile {
  id: string;
  userId: string;
  ageRange: number[];
  locationRadius: number;
  politicalPreference: string;
  activityWeight: number;
  demographicWeight: number;
  ageWeight: number;
  locationWeight: number;
  safetyThreshold: number;
  allowMessages: boolean;
  showLocation: boolean;
  showPoliticalView: boolean;
  preferredActivities: ActivityType[];
  blockedUsers: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MatchingScore {
  totalScore: number;
  breakdown: {
    demographicDistance: number;
    ageDifference: number;
    geographicDifference: number;
    activitySimilarity: number;
    safetyScore: number;
  };
  reasons: string[];
}

export interface PotentialMatch {
  user: User;
  score: MatchingScore;
}

// Activity types
export interface Activity {
  id: string;
  name: string;
  description?: string;
  type: ActivityType;
  location?: string;
  date?: string;
  isPublic: boolean;
  createdBy: string;
  participants: User[];
  participantCount: number;
  createdAt: string;
  updatedAt: string;
}

// Connection types
export enum ConnectionStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
  BLOCKED = 'BLOCKED',
}

export interface Connection {
  id: string;
  requester: User;
  receiver: User;
  status: ConnectionStatus;
  message?: string;
  createdAt: string;
  updatedAt: string;
}

// Message types
export interface Message {
  id: string;
  sender: User;
  receiver: User;
  content: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  partner: User;
  lastMessage: Message;
  unreadCount: number;
}

// Notification types
export enum NotificationType {
  NEW_MATCH = 'NEW_MATCH',
  MESSAGE_RECEIVED = 'MESSAGE_RECEIVED',
  CONNECTION_REQUEST = 'CONNECTION_REQUEST',
  CONNECTION_ACCEPTED = 'CONNECTION_ACCEPTED',
  SYSTEM_UPDATE = 'SYSTEM_UPDATE',
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: string;
}

// Report types
export enum ReportType {
  HARASSMENT = 'HARASSMENT',
  SPAM = 'SPAM',
  INAPPROPRIATE_CONTENT = 'INAPPROPRIATE_CONTENT',
  FAKE_PROFILE = 'FAKE_PROFILE',
  OTHER = 'OTHER',
}

export interface Report {
  id: string;
  reporter: User;
  reported: User;
  type: ReportType;
  description?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  status: number;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterForm {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  location: string;
  politicalView: PoliticalView;
  interests: string[];
  background?: string;
  agreeToTerms: boolean;
}

export interface OnboardingForm {
  step: number;
  totalSteps: number;
  demographics: {
    age: number;
    location: string;
    politicalView: PoliticalView;
    background: string;
  };
  interests: string[];
  activities: ActivityType[];
  preferences: {
    ageRange: [number, number];
    locationRadius: number;
    politicalPreference: string;
    activityWeight: number;
    demographicWeight: number;
    ageWeight: number;
    locationWeight: number;
    safetyThreshold: number;
  };
  privacy: {
    allowMessages: boolean;
    showLocation: boolean;
    showPoliticalView: boolean;
  };
}

export interface ProfileUpdateForm {
  firstName: string;
  lastName: string;
  username: string;
  bio?: string;
  location: string;
  interests: string[];
  background?: string;
  profileImage?: File;
}

export interface ActivityCreateForm {
  name: string;
  description?: string;
  type: ActivityType;
  location?: string;
  date?: string;
  isPublic: boolean;
}

export interface ConnectionRequestForm {
  receiverId: string;
  message?: string;
}

// UI State types
export interface UIState {
  theme: 'light' | 'dark' | 'system';
  sidebarOpen: boolean;
  notificationsOpen: boolean;
  searchOpen: boolean;
  loading: boolean;
  error?: string;
}

export interface ChatState {
  activeConversation?: string;
  typingUsers: string[];
  onlineUsers: string[];
  unreadCount: number;
}

export interface MatchingState {
  currentMatches: PotentialMatch[];
  viewedMatches: string[];
  likedMatches: string[];
  passedMatches: string[];
  filters: MatchingFilters;
}

export interface MatchingFilters {
  ageRange: [number, number];
  locationRadius: number;
  activityTypes: ActivityType[];
  politicalPreference: string;
  verifiedOnly: boolean;
  onlineOnly: boolean;
}

// WebSocket types
export interface SocketEvents {
  connect: () => void;
  disconnect: () => void;
  message: (message: Message) => void;
  typing: (data: { userId: string; isTyping: boolean }) => void;
  online: (data: { userId: string; isOnline: boolean }) => void;
  notification: (notification: Notification) => void;
  match: (match: PotentialMatch) => void;
}

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

// Analytics types
export interface Analytics {
  totalConnections: number;
  totalMessages: number;
  totalActivities: number;
  averageMatchScore: number;
  topInterests: Array<{ interest: string; count: number }>;
  connectionTrends: Array<{ date: string; count: number }>;
  activityParticipation: Array<{ activity: string; count: number }>;
}

// Search types
export interface SearchFilters {
  query?: string;
  type?: 'users' | 'activities' | 'messages';
  location?: string;
  interests?: string[];
  ageRange?: [number, number];
  politicalView?: PoliticalView;
  activityType?: ActivityType;
  dateRange?: [string, string];
}

export interface SearchResult<T> {
  items: T[];
  total: number;
  filters: SearchFilters;
  suggestions?: string[];
}

// File upload types
export interface FileUpload {
  file: File;
  preview?: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

// Animation types
export interface AnimationConfig {
  duration: number;
  delay?: number;
  easing?: string;
  direction?: 'normal' | 'reverse' | 'alternate' | 'alternate-reverse';
  fillMode?: 'none' | 'forwards' | 'backwards' | 'both';
}

// Theme types
export interface ThemeConfig {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
    muted: string;
    border: string;
  };
  fonts: {
    sans: string;
    serif: string;
    mono: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
  };
}
