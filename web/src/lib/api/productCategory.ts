/**
 * Product Category API client
 */

import { apiClient } from './client';
import { ProductCategory, CreateProductCategoryData, UpdateProductCategoryData } from '@/types/productCategory';

interface ProductCategoryListResponse {
  data: ProductCategory[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const productCategoryApi = {
  getAll: async (params?: { isActive?: boolean; page?: number; limit?: number }) => {
    const response = await apiClient.get<{ data: ProductCategoryListResponse }>('/product-categories', { params });
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await apiClient.get<{ data: ProductCategory }>(`/product-categories/${id}`);
    return response.data.data;
  },

  create: async (data: CreateProductCategoryData) => {
    const response = await apiClient.post<{ data: ProductCategory }>('/product-categories', data);
    return response.data.data;
  },

  update: async (id: string, data: UpdateProductCategoryData) => {
    const response = await apiClient.put<{ data: ProductCategory }>(`/product-categories/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/product-categories/${id}`);
  },
};
