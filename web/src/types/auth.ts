export interface User {
  id: string;
  email: string;
  roles: string[];
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
    details?: unknown;
  };
}

export interface LoginResponse {
  message: string;
  user: User;
  tokens: AuthTokens;
}

export interface RegisterResponse {
  message: string;
  user: Omit<User, 'isActive' | 'createdAt'>;
}

export interface RefreshResponse {
  message: string;
  tokens: AuthTokens;
}

export interface MeResponse {
  user: User;
}
