/**
 * API client for OrgUnit and OfficerProfile
 */

import { apiClient } from './client';
import { OrgUnit, OrgUnitTree, OfficerProfile } from '@/types/orgUnit';

// Alias for consistency
const axios = apiClient;

export const orgUnitApi = {
  // OrgUnit endpoints
  getAll: async (params?: {
    type?: string;
    parentUnit?: string;
    isActive?: boolean;
  }): Promise<{ data: OrgUnit[]; count: number }> => {
    const { data } = await axios.get('/orgunits', { params });
    return data;
  },

  getById: async (id: string): Promise<OrgUnit> => {
    const { data } = await axios.get(`/orgunits/${id}`);
    return data.data;
  },

  getTree: async (rootId?: string): Promise<OrgUnitTree[]> => {
    const { data } = await axios.get('/orgunits/tree', {
      params: rootId ? { rootId } : {},
    });
    return data.data;
  },

  create: async (orgUnit: Partial<OrgUnit>): Promise<OrgUnit> => {
    const { data } = await axios.post('/orgunits', orgUnit);
    return data.data;
  },

  update: async (id: string, updates: Partial<OrgUnit>): Promise<OrgUnit> => {
    const { data } = await axios.patch(`/orgunits/${id}`, updates);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await axios.delete(`/orgunits/${id}`);
  },
};

export const officerApi = {
  // OfficerProfile endpoints
  getAll: async (params?: {
    orgUnit?: string;
    office?: string;
    designation?: string;
  }): Promise<{ data: OfficerProfile[]; count: number }> => {
    const { data } = await axios.get('/officers', { params });
    return data;
  },

  search: async (params: {
    q?: string;
    orgUnit?: string;
    office?: string;
    designation?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    officers: OfficerProfile[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> => {
    const { data } = await axios.get('/officers/search', { params });
    return data;
  },

  getById: async (id: string): Promise<OfficerProfile> => {
    const { data } = await axios.get(`/officers/${id}`);
    return data.data;
  },

  create: async (officer: Partial<OfficerProfile>): Promise<OfficerProfile> => {
    const { data } = await axios.post('/officers', officer);
    return data.data;
  },

  update: async (id: string, updates: Partial<OfficerProfile>): Promise<OfficerProfile> => {
    const { data } = await axios.patch(`/officers/${id}`, updates);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await axios.delete(`/officers/${id}`);
  },
};
