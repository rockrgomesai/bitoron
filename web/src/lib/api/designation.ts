import { apiClient } from './client';
import { Designation, CreateDesignationInput, UpdateDesignationInput } from '@/types/designation';

export const designationApi = {
  getAll: async (params?: { isActive?: boolean }): Promise<{ data: Designation[]; count: number }> => {
    const { data } = await apiClient.get('/designations', { params });
    return data;
  },

  getById: async (id: string): Promise<Designation> => {
    const { data } = await apiClient.get(`/designations/${id}`);
    return data.data;
  },

  create: async (designation: CreateDesignationInput): Promise<Designation> => {
    const { data } = await apiClient.post('/designations', designation);
    return data.data;
  },

  update: async (id: string, updates: UpdateDesignationInput): Promise<Designation> => {
    const { data } = await apiClient.patch(`/designations/${id}`, updates);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/designations/${id}`);
  },
};
