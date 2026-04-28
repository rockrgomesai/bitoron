import { apiClient } from './client';
import {
  ApiResponse,
  LoginResponse,
  RegisterResponse,
  RefreshResponse,
  MeResponse,
} from '@/types/auth';

export interface RegisterInput {
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authApi = {
  /**
   * Register a new user
   */
  register: async (data: RegisterInput): Promise<RegisterResponse> => {
    const response = await apiClient.post<ApiResponse<RegisterResponse>>(
      '/auth/register',
      data
    );
    return response.data.data!;
  },

  /**
   * Login user
   */
  login: async (data: LoginInput): Promise<LoginResponse> => {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', data);
    return response.data.data!;
  },

  /**
   * Refresh access token
   */
  refresh: async (): Promise<RefreshResponse> => {
    const response = await apiClient.post<ApiResponse<RefreshResponse>>('/auth/refresh');
    return response.data.data!;
  },

  /**
   * Logout user
   */
  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  /**
   * Get current user
   */
  me: async (): Promise<MeResponse> => {
    const response = await apiClient.get<ApiResponse<MeResponse>>('/auth/me');
    return response.data.data!;
  },
};
