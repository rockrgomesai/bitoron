import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ApiResponse } from '@/types/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value?: unknown) => void;
    reject: (reason?: unknown) => void;
  }> = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true, // Important for cookies
    });

    this.setupInterceptors();
  }

  private processQueue(error: unknown = null) {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve();
      }
    });
    this.failedQueue = [];
  }

  private setupInterceptors() {
    // Response interceptor for error handling and token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError<ApiResponse>) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // If 401 and not already retrying and not a refresh/login/me request
        // Don't attempt refresh for /auth/me - it's expected to fail when not logged in
        if (
          error.response?.status === 401 &&
          !originalRequest._retry &&
          !originalRequest.url?.includes('/auth/refresh') &&
          !originalRequest.url?.includes('/auth/login') &&
          !originalRequest.url?.includes('/auth/me')
        ) {
          if (this.isRefreshing) {
            // Queue the request while refresh is in progress
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then(() => this.client(originalRequest))
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            // Attempt to refresh the token
            await this.client.post('/auth/refresh');
            this.processQueue();
            return this.client(originalRequest);
          } catch (refreshError) {
            this.processQueue(refreshError);
            // Only redirect to login if not already on login/auth pages
            // This prevents infinite redirect loops
            if (typeof window !== 'undefined') {
              const currentPath = window.location.pathname;
              const isAuthPage = currentPath.startsWith('/auth/');
              if (!isAuthPage) {
                window.location.href = '/auth/login';
              }
            }
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        if (error.response) {
          const apiError = error.response.data;
          return Promise.reject({
            message: apiError.error?.message || 'An error occurred',
            code: apiError.error?.code,
            details: apiError.error?.details,
            status: error.response.status,
          });
        } else if (error.request) {
          return Promise.reject({
            message: 'No response from server',
            code: 'NETWORK_ERROR',
          });
        } else {
          return Promise.reject({
            message: error.message,
            code: 'REQUEST_ERROR',
          });
        }
      }
    );
  }

  getInstance(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new ApiClient().getInstance();
