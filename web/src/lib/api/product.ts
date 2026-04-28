/**
 * Product API client
 */

import { apiClient } from './client';
import { Product, CreateProductData, UpdateProductData } from '@/types/product';

interface ProductListResponse {
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const productApi = {
  getAll: async (params?: { category?: string; isActive?: boolean; search?: string; page?: number; limit?: number }) => {
    const response = await apiClient.get<{ data: ProductListResponse }>('/products', { params });
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get<{ data: Product }>(`/products/${id}`);
    return response.data.data;
  },

  create: async (data: CreateProductData) => {
    const response = await apiClient.post<{ data: Product }>('/products', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateProductData) => {
    const response = await apiClient.put<{ data: Product }>(`/products/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/products/${id}`);
  },
};
