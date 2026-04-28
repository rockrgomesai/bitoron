/**
 * API client for Inventory module
 */

import { apiClient } from './client';
import { DemandNote, IssueNote, StockLedgerEntry, StockBalance } from '@/types/inventory';

// Alias for consistency
const axios = apiClient;

export const demandNoteApi = {
  getAll: async (params?: {
    status?: string;
    fiscalYear?: string;
    priority?: string;
    orgUnit?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    data: DemandNote[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> => {
    const { data } = await axios.get('/demand-notes', { params });
    return data;
  },

  getById: async (id: string): Promise<DemandNote> => {
    const { data } = await axios.get(`/demand-notes/${id}`);
    return data.data;
  },

  create: async (demandNote: {
    fiscalYear: string;
    items: any[];
    purpose: string;
    priority?: string;
    remarks?: string;
  }): Promise<DemandNote> => {
    const { data } = await axios.post('/demand-notes', demandNote);
    return data.data;
  },

  update: async (id: string, updates: any): Promise<DemandNote> => {
    const { data } = await axios.patch(`/demand-notes/${id}`, updates);
    return data.data;
  },

  submit: async (id: string, remarks?: string): Promise<DemandNote> => {
    const { data } = await axios.post(`/demand-notes/${id}/submit`, { remarks });
    return data.data;
  },

  approve: async (
    id: string,
    approvedItems: { itemCode: string; approvedQuantity: number }[],
    remarks?: string
  ): Promise<DemandNote> => {
    const { data } = await axios.post(`/demand-notes/${id}/approve`, {
      items: approvedItems,
      remarks,
    });
    return data.data;
  },

  reject: async (id: string, rejectionReason: string): Promise<DemandNote> => {
    const { data } = await axios.post(`/demand-notes/${id}/reject`, {
      rejectionReason,
    });
    return data.data;
  },

  issue: async (
    id: string,
    issuedItems: any[],
    issuingOrgUnit: string,
    remarks?: string
  ): Promise<{ demand: DemandNote; issueNote: IssueNote }> => {
    const { data } = await axios.post(`/demand-notes/${id}/issue`, {
      items: issuedItems,
      issuingOrgUnit,
      remarks,
    });
    return data.data;
  },

  receive: async (
    id: string,
    remarks?: string,
    receiverSignature?: string
  ): Promise<DemandNote> => {
    const { data } = await axios.post(`/demand-notes/${id}/receive`, {
      remarks,
      receiverSignature,
    });
    return data.data;
  },

  cancel: async (id: string, reason: string): Promise<DemandNote> => {
    const { data } = await axios.post(`/demand-notes/${id}/cancel`, { reason });
    return data.data;
  },
};

export const issueNoteApi = {
  getAll: async (params?: {
    status?: string;
    fiscalYear?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    data: IssueNote[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> => {
    const { data } = await axios.get('/issue-notes', { params });
    return data;
  },

  getById: async (id: string): Promise<IssueNote> => {
    const { data } = await axios.get(`/issue-notes/${id}`);
    return data.data;
  },
};

export const stockLedgerApi = {
  getAll: async (params?: {
    itemCode?: string;
    orgUnit?: string;
    fiscalYear?: string;
    transactionType?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    data: StockLedgerEntry[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> => {
    const { data } = await axios.get('/stock-ledger', { params });
    return data;
  },

  getBalance: async (params: {
    orgUnit: string;
    itemCode?: string;
  }): Promise<StockBalance[]> => {
    const { data } = await axios.get('/stock-balance', { params });
    return data.data;
  },
};
