// Export all API modules
export { authApi } from './auth';
export type { AuthResponse, LoginRequest, RegisterRequest } from './auth';
export { usersApi } from './users';
export type { UserProfile } from './users';
export * from './matching';
export * from './activities';
export * from './messages';
export * from './connections';

// Export API client
export { apiClient, handleApiError, ApiError } from '../api-client';
export type { ApiResponse, PaginationParams, SearchParams } from '../api-client';
