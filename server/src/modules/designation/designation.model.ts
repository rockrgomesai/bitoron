/**
 * Designation Model - Simple designation entity with id and name
 */

import mongoose, { Schema, Document } from 'mongoose';

export interface IDesignation extends Document {
  name: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const designationSchema = new Schema<IDesignation>(
  {
    name: {
      type: String,
      required: [true, 'Designation name is required'],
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
designationSchema.index({ name: 1 });
designationSchema.index({ isActive: 1 });

const Designation = mongoose.model<IDesignation>('Designation', designationSchema);

export default Designation;
