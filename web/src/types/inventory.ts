/**
 * TypeScript types for Inventory module
 */

export type DemandNoteStatus = 'draft' | 'submitted' | 'approved' | 'rejected' | 'issued' | 'received' | 'cancelled';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface DemandNoteItem {
  itemCode: string;
  itemName: string;
  specification?: string;
  unit: string;
  requestedQuantity: number;
  approvedQuantity?: number;
  issuedQuantity?: number;
  remarks?: string;
}

export interface StatusHistory {
  status: DemandNoteStatus;
  changedBy: {
    _id: string;
    email: string;
  };
  changedAt: string;
  remarks?: string;
}

export interface DemandNote {
  _id: string;
  demandNumber: string;
  fiscalYear: string;
  requestingOfficer: {
    _id: string;
    name: string;
    rank?: string;
    employeeId?: string;
  };
  requestingOrgUnit: {
    _id: string;
    name: string;
    code: string;
  };
  approvingOfficer?: {
    _id: string;
    name: string;
    rank?: string;
  };
  issuingOfficer?: {
    _id: string;
    name: string;
    rank?: string;
  };
  receivingOfficer?: {
    _id: string;
    name: string;
    rank?: string;
  };
  items: DemandNoteItem[];
  purpose: string;
  priority: Priority;
  status: DemandNoteStatus;
  statusHistory: StatusHistory[];
  requestDate: string;
  submittedDate?: string;
  approvedDate?: string;
  issuedDate?: string;
  receivedDate?: string;
  rejectionReason?: string;
  issueNote?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IssueNote {
  _id: string;
  issueNumber: string;
  demandNote: {
    _id: string;
    demandNumber: string;
    purpose: string;
  };
  fiscalYear: string;
  issuingOrgUnit: {
    _id: string;
    name: string;
    code: string;
  };
  receivingOrgUnit: {
    _id: string;
    name: string;
    code: string;
  };
  issuingOfficer: {
    _id: string;
    name: string;
    rank?: string;
  };
  receivingOfficer: {
    _id: string;
    name: string;
    rank?: string;
  };
  items: {
    itemCode: string;
    itemName: string;
    specification?: string;
    unit: string;
    issuedQuantity: number;
    batchNumber?: string;
    expiryDate?: string;
    remarks?: string;
  }[];
  status: 'pending' | 'issued' | 'received' | 'cancelled';
  issueDate: string;
  receivedDate?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockLedgerEntry {
  _id: string;
  transactionNumber: string;
  transactionType: 'receipt' | 'issue' | 'adjustment' | 'return' | 'transfer' | 'disposal';
  itemCode: string;
  itemName: string;
  orgUnit: {
    _id: string;
    name: string;
    code: string;
  };
  fiscalYear: string;
  quantityIn: number;
  quantityOut: number;
  balanceQuantity: number;
  unit: string;
  referenceType: string;
  referenceNumber?: string;
  performedBy: {
    _id: string;
    email: string;
  };
  transactionDate: string;
  remarks?: string;
  createdAt: string;
}

export interface StockBalance {
  itemCode: string;
  itemName: string;
  unit: string;
  balance: number;
  lastTransaction: string;
}
