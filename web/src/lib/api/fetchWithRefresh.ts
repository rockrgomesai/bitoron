import { authApi } from './auth';

interface FetchOptions extends RequestInit {
  retryOnUnauthorized?: boolean;
}

interface ErrorResponse {
  message: string;
  code?: string;
  status?: number;
}

export async function fetchJson<T = any>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const { retryOnUnauthorized = true, ...fetchOptions } = options;

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
  const fullUrl = url.startsWith('http') ? url : `${baseUrl}${url}`;

  let response = await fetch(fullUrl, {
    ...fetchOptions,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
  });

  // If 401 and retry is allowed, attempt refresh
  if (response.status === 401 && retryOnUnauthorized && !url.includes('/auth/refresh')) {
    try {
      // Call refresh endpoint to get new access token
      await authApi.refresh();

      // Retry original request with new access token
      response = await fetch(fullUrl, {
        ...fetchOptions,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...fetchOptions.headers,
        },
      });

      // If still unauthorized after refresh, redirect to login
      if (response.status === 401) {
        if (typeof window !== 'undefined') {
          window.location.href = '/auth/login';
        }
        throw new Error('Session expired. Please login again.');
      }
    } catch (refreshError: any) {
      // Refresh failed, redirect to login
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
      throw new Error('Session expired. Please login again.');
    }
  }

  // Parse response
  const data = await response.json();

  // Check if response is successful
  if (!response.ok) {
    const error: ErrorResponse = {
      message: data.error?.message || 'Request failed',
      code: data.error?.code,
      status: response.status,
    };
    throw error;
  }

  return data;
}

// Helper methods for common HTTP methods
export const fetchAPI = {
  get: <T = any>(url: string, options?: FetchOptions) =>
    fetchJson<T>(url, { ...options, method: 'GET' }),

  post: <T = any>(url: string, body?: any, options?: FetchOptions) =>
    fetchJson<T>(url, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T = any>(url: string, body?: any, options?: FetchOptions) =>
    fetchJson<T>(url, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T = any>(url: string, options?: FetchOptions) =>
    fetchJson<T>(url, { ...options, method: 'DELETE' }),
};
