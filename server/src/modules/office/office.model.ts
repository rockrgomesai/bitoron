/**
 * Office Model - Simple office entity with id and name
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IOffice extends Document {
  name: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const officeSchema = new Schema<IOffice>(
  {
    name: {
      type: String,
      required: [true, 'Office name is required'],
      trim: true,
      unique: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
officeSchema.index({ name: 1 });
officeSchema.index({ isActive: 1 });

const Office = mongoose.model<IOffice>('Office', officeSchema);

export default Office;
