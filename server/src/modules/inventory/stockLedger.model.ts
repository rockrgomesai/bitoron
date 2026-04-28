/**
 * StockLedger Model - Audit trail for all stock movements
 * All stock updates MUST create ledger entries
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

export type TransactionType = 'receipt' | 'issue' | 'adjustment' | 'return' | 'transfer' | 'disposal';

export interface IStockLedger extends Document {
  transactionNumber: string; // Auto-generated
  transactionType: TransactionType;
  itemCode: string;
  itemName: string;
  orgUnit: mongoose.Types.ObjectId; // Which unit's stock
  fiscalYear: string;
  quantityIn: number; // Stock increase
  quantityOut: number; // Stock decrease
  balanceQuantity: number; // Running balance
  unit: string;
  batchNumber?: string;
  expiryDate?: Date;
  referenceType: 'DemandNote' | 'IssueNote' | 'PurchaseOrder' | 'Manual' | 'Other';
  referenceId?: mongoose.Types.ObjectId; // ID of related document
  referenceNumber?: string; // Human-readable reference
  performedBy: mongoose.Types.ObjectId; // Reference to User
  transactionDate: Date;
  remarks?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface StockLedgerModel extends Model<IStockLedger> {
  getCurrentBalance(itemCode: string, orgUnit: string): Promise<number>;
  recordIssue(data: {
    itemCode: string;
    itemName: string;
    orgUnit: mongoose.Types.ObjectId;
    fiscalYear: string;
    quantity: number;
    unit: string;
    referenceType: string;
    referenceId?: mongoose.Types.ObjectId;
    referenceNumber?: string;
    performedBy: mongoose.Types.ObjectId;
    remarks?: string;
  }): Promise<IStockLedger>;
  recordReceipt(data: {
    itemCode: string;
    itemName: string;
    orgUnit: mongoose.Types.ObjectId;
    fiscalYear: string;
    quantity: number;
    unit: string;
    referenceType: string;
    referenceId?: mongoose.Types.ObjectId;
    referenceNumber?: string;
    performedBy: mongoose.Types.ObjectId;
    remarks?: string;
  }): Promise<IStockLedger>;
}

const stockLedgerSchema = new Schema<IStockLedger, StockLedgerModel>(
  {
    transactionNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    transactionType: {
      type: String,
      enum: ['receipt', 'issue', 'adjustment', 'return', 'transfer', 'disposal'],
      required: [true, 'Transaction type is required'],
      index: true,
    },
    itemCode: {
      type: String,
      required: [true, 'Item code is required'],
      uppercase: true,
      index: true,
    },
    itemName: {
      type: String,
      required: [true, 'Item name is required'],
    },
    orgUnit: {
      type: Schema.Types.ObjectId,
      ref: 'OrgUnit',
      required: [true, 'Organization unit is required'],
      index: true,
    },
    fiscalYear: {
      type: String,
      required: [true, 'Fiscal year is required'],
      match: [/^\d{4}\/\d{2}$/, 'Fiscal year must be in format YYYY/YY'],
      index: true,
    },
    quantityIn: {
      type: Number,
      default: 0,
      min: 0,
    },
    quantityOut: {
      type: Number,
      default: 0,
      min: 0,
    },
    balanceQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
    },
    batchNumber: String,
    expiryDate: Date,
    referenceType: {
      type: String,
      enum: ['DemandNote', 'IssueNote', 'PurchaseOrder', 'Manual', 'Other'],
      required: true,
    },
    referenceId: {
      type: Schema.Types.ObjectId,
    },
    referenceNumber: {
      type: String,
    },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Performed by user is required'],
      index: true,
    },
    transactionDate: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    remarks: String,
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // Ledger entries are immutable
  }
);

// Compound indexes for common queries
stockLedgerSchema.index({ itemCode: 1, orgUnit: 1, transactionDate: -1 });
stockLedgerSchema.index({ fiscalYear: 1, orgUnit: 1, itemCode: 1 });
stockLedgerSchema.index({ referenceType: 1, referenceId: 1 });

// Pre-save hook to generate transaction number
stockLedgerSchema.pre('save', async function (next) {
  if (this.isNew && !this.transactionNumber) {
    const year = new Date().getFullYear();
    const count = await StockLedger.countDocuments({
      transactionNumber: new RegExp(`^TXN-${year}-`),
    });
    this.transactionNumber = `TXN-${year}-${String(count + 1).padStart(6, '0')}`;
  }

  // Validate: exactly one of quantityIn or quantityOut must be > 0
  if (this.quantityIn > 0 && this.quantityOut > 0) {
    throw new Error('Transaction cannot have both quantityIn and quantityOut');
  }
  if (this.quantityIn === 0 && this.quantityOut === 0) {
    throw new Error('Transaction must have either quantityIn or quantityOut');
  }

  next();
});

// Static method to get current stock balance
stockLedgerSchema.statics.getCurrentBalance = async function (
  itemCode: string,
  orgUnit: string
): Promise<number> {
  const lastEntry = await this.findOne({ itemCode, orgUnit })
    .sort({ transactionDate: -1, createdAt: -1 })
    .lean();

  return lastEntry ? lastEntry.balanceQuantity : 0;
};

// Static method to record issue transaction
stockLedgerSchema.statics.recordIssue = async function (
  data: {
    itemCode: string;
    itemName: string;
    orgUnit: mongoose.Types.ObjectId;
    fiscalYear: string;
    quantity: number;
    unit: string;
    referenceType: string;
    referenceId?: mongoose.Types.ObjectId;
    referenceNumber?: string;
    performedBy: mongoose.Types.ObjectId;
    remarks?: string;
  }
) {
  const currentBalance = await this.getCurrentBalance(
    data.itemCode,
    data.orgUnit.toString()
  );

  if (currentBalance < data.quantity) {
    throw new Error(`Insufficient stock for ${data.itemName}. Available: ${currentBalance}, Required: ${data.quantity}`);
  }

  return this.create({
    transactionType: 'issue',
    itemCode: data.itemCode,
    itemName: data.itemName,
    orgUnit: data.orgUnit,
    fiscalYear: data.fiscalYear,
    quantityIn: 0,
    quantityOut: data.quantity,
    balanceQuantity: currentBalance - data.quantity,
    unit: data.unit,
    referenceType: data.referenceType,
    referenceId: data.referenceId,
    referenceNumber: data.referenceNumber,
    performedBy: data.performedBy,
    remarks: data.remarks,
  });
};

// Static method to record receipt transaction
stockLedgerSchema.statics.recordReceipt = async function (
  data: {
    itemCode: string;
    itemName: string;
    orgUnit: mongoose.Types.ObjectId;
    fiscalYear: string;
    quantity: number;
    unit: string;
    referenceType: string;
    referenceId?: mongoose.Types.ObjectId;
    referenceNumber?: string;
    performedBy: mongoose.Types.ObjectId;
    remarks?: string;
  }
) {
  const currentBalance = await this.getCurrentBalance(
    data.itemCode,
    data.orgUnit.toString()
  );

  return this.create({
    transactionType: 'receipt',
    itemCode: data.itemCode,
    itemName: data.itemName,
    orgUnit: data.orgUnit,
    fiscalYear: data.fiscalYear,
    quantityIn: data.quantity,
    quantityOut: 0,
    balanceQuantity: currentBalance + data.quantity,
    unit: data.unit,
    referenceType: data.referenceType,
    referenceId: data.referenceId,
    referenceNumber: data.referenceNumber,
    performedBy: data.performedBy,
    remarks: data.remarks,
  });
};

const StockLedger: StockLedgerModel = mongoose.model<IStockLedger, StockLedgerModel>(
  'StockLedger',
  stockLedgerSchema
);

export default StockLedger;
