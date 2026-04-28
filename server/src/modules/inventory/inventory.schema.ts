/**
 * Zod schemas for Inventory module validation
 */

import { z } from 'zod';

// Common item schema
const itemSchema = z.object({
  itemCode: z.string().min(1).transform(val => val.toUpperCase()),
  itemName: z.string().min(1),
  specification: z.string().optional(),
  unit: z.string().min(1),
  requestedQuantity: z.number().min(0),
  remarks: z.string().optional(),
});

// DemandNote Schemas
export const createDemandNoteSchema = z.object({
  body: z.object({
    fiscalYear: z.string().regex(/^\d{4}\/\d{2}$/, 'Fiscal year must be in format YYYY/YY'),
    items: z.array(itemSchema).min(1, 'At least one item is required'),
    purpose: z.string().min(1).max(500),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
    remarks: z.string().optional(),
  }),
});

export const updateDemandNoteSchema = z.object({
  body: z.object({
    items: z.array(itemSchema).min(1).optional(),
    purpose: z.string().min(1).max(500).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    remarks: z.string().optional(),
  }),
});

export const submitDemandNoteSchema = z.object({
  body: z.object({
    remarks: z.string().optional(),
  }),
});

export const approveDemandNoteSchema = z.object({
  body: z.object({
    items: z.array(z.object({
      itemCode: z.string(),
      approvedQuantity: z.number().min(0),
    })).min(1),
    remarks: z.string().optional(),
  }),
});

export const rejectDemandNoteSchema = z.object({
  body: z.object({
    rejectionReason: z.string().min(1),
  }),
});

export const issueDemandNoteSchema = z.object({
  body: z.object({
    items: z.array(z.object({
      itemCode: z.string(),
      issuedQuantity: z.number().min(0),
      batchNumber: z.string().optional(),
      expiryDate: z.string().datetime().optional(),
    })).min(1),
    issuingOrgUnit: z.string(), // Store/warehouse unit ID
    remarks: z.string().optional(),
  }),
});

export const receiveDemandNoteSchema = z.object({
  body: z.object({
    remarks: z.string().optional(),
    receiverSignature: z.string().optional(),
  }),
});

export const getDemandNotesSchema = z.object({
  query: z.object({
    status: z.enum(['draft', 'submitted', 'approved', 'rejected', 'issued', 'received', 'cancelled']).optional(),
    fiscalYear: z.string().regex(/^\d{4}\/\d{2}$/).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    orgUnit: z.string().optional(),
    page: z.string().transform(Number).pipe(z.number().int().min(1)).default('1'),
    limit: z.string().transform(Number).pipe(z.number().int().min(1).max(100)).default('20'),
  }),
});

// IssueNote Schemas
export const createIssueNoteSchema = z.object({
  body: z.object({
    demandNote: z.string(),
    items: z.array(z.object({
      itemCode: z.string().min(1),
      itemName: z.string().min(1),
      specification: z.string().optional(),
      unit: z.string().min(1),
      issuedQuantity: z.number().min(0),
      batchNumber: z.string().optional(),
      expiryDate: z.string().datetime().optional(),
      remarks: z.string().optional(),
    })).min(1),
    remarks: z.string().optional(),
  }),
});

export const receiveIssueNoteSchema = z.object({
  body: z.object({
    receiverSignature: z.string().optional(),
    remarks: z.string().optional(),
  }),
});

// StockLedger Schemas
export const getStockLedgerSchema = z.object({
  query: z.object({
    itemCode: z.string().optional(),
    orgUnit: z.string().optional(),
    fiscalYear: z.string().regex(/^\d{4}\/\d{2}$/).optional(),
    transactionType: z.enum(['receipt', 'issue', 'adjustment', 'return', 'transfer', 'disposal']).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    page: z.string().transform(Number).pipe(z.number().int().min(1)).default('1'),
    limit: z.string().transform(Number).pipe(z.number().int().min(1).max(100)).default('50'),
  }),
});

export const getStockBalanceSchema = z.object({
  query: z.object({
    orgUnit: z.string().optional(),
    itemCode: z.string().optional(),
  }),
});
