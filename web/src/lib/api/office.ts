import { apiClient } from './client';
import { Office, CreateOfficeInput, UpdateOfficeInput } from '@/types/office';

export const officeApi = {
  getAll: async (params?: { isActive?: boolean }): Promise<{ data: Office[]; count: number }> => {
    const { data } = await apiClient.get('/offices', { params });
    return data;
  },

  getById: async (id: string): Promise<Office> => {
    const { data } = await apiClient.get(`/offices/${id}`);
    return data.data;
  },

  create: async (office: CreateOfficeInput): Promise<Office> => {
    const { data } = await apiClient.post('/offices', office);
    return data.data;
  },

  update: async (id: string, updates: UpdateOfficeInput): Promise<Office> => {
    const { data } = await apiClient.patch(`/offices/${id}`, updates);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/offices/${id}`);
  },
};
