/**
 * IssueNote Model - Stock issuance voucher
 * Created when demand is approved and ready for issuance
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

export type IssueNoteStatus = 'pending' | 'issued' | 'received' | 'cancelled';

export interface IIssueNoteItem {
  itemCode: string;
  itemName: string;
  specification?: string;
  unit: string;
  issuedQuantity: number;
  batchNumber?: string;
  expiryDate?: Date;
  remarks?: string;
}

export interface IIssueNote extends Document {
  issueNumber: string; // Auto-generated (e.g., "IN-2026-001")
  demandNote: mongoose.Types.ObjectId; // Reference to DemandNote
  fiscalYear: string;
  issuingOrgUnit: mongoose.Types.ObjectId; // Store/warehouse
  receivingOrgUnit: mongoose.Types.ObjectId; // Requesting department
  issuingOfficer: mongoose.Types.ObjectId; // Store keeper
  receivingOfficer: mongoose.Types.ObjectId; // Receiving officer
  items: IIssueNoteItem[];
  status: IssueNoteStatus;
  issueDate: Date;
  receivedDate?: Date;
  receiverSignature?: string; // URL to signature image
  issuerSignature?: string; // URL to signature image
  remarks?: string;
  cancellationReason?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const issueNoteSchema = new Schema<IIssueNote>(
  {
    issueNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    demandNote: {
      type: Schema.Types.ObjectId,
      ref: 'DemandNote',
      required: [true, 'Demand note reference is required'],
      index: true,
    },
    fiscalYear: {
      type: String,
      required: [true, 'Fiscal year is required'],
      match: [/^\d{4}\/\d{2}$/, 'Fiscal year must be in format YYYY/YY'],
    },
    issuingOrgUnit: {
      type: Schema.Types.ObjectId,
      ref: 'OrgUnit',
      required: [true, 'Issuing organization unit is required'],
      index: true,
    },
    receivingOrgUnit: {
      type: Schema.Types.ObjectId,
      ref: 'OrgUnit',
      required: [true, 'Receiving organization unit is required'],
      index: true,
    },
    issuingOfficer: {
      type: Schema.Types.ObjectId,
      ref: 'OfficerProfile',
      required: [true, 'Issuing officer is required'],
    },
    receivingOfficer: {
      type: Schema.Types.ObjectId,
      ref: 'OfficerProfile',
      required: [true, 'Receiving officer is required'],
    },
    items: [
      {
        itemCode: {
          type: String,
          required: true,
          uppercase: true,
        },
        itemName: {
          type: String,
          required: true,
        },
        specification: String,
        unit: {
          type: String,
          required: true,
        },
        issuedQuantity: {
          type: Number,
          required: true,
          min: 0,
        },
        batchNumber: String,
        expiryDate: Date,
        remarks: String,
      },
    ],
    status: {
      type: String,
      enum: ['pending', 'issued', 'received', 'cancelled'],
      default: 'pending',
      index: true,
    },
    issueDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    receivedDate: Date,
    receiverSignature: String,
    issuerSignature: String,
    remarks: String,
    cancellationReason: String,
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes
issueNoteSchema.index({ fiscalYear: 1, status: 1 });
issueNoteSchema.index({ issuingOrgUnit: 1, status: 1 });
issueNoteSchema.index({ receivingOrgUnit: 1, status: 1 });
issueNoteSchema.index({ issueDate: -1 });

// Pre-save hook to generate issue number
issueNoteSchema.pre('save', async function (next) {
  if (this.isNew && !this.issueNumber) {
    const year = new Date().getFullYear();
    const count = await IssueNote.countDocuments({
      issueNumber: new RegExp(`^IN-${year}-`),
    });
    this.issueNumber = `IN-${year}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

const IssueNote: Model<IIssueNote> = mongoose.model<IIssueNote>('IssueNote', issueNoteSchema);

export default IssueNote;
