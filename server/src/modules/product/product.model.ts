/**
 * Product Model - Products linked to categories
 */

import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IProduct extends Document {
  category: Types.ObjectId;
  name: string;
  image?: string; // Base64 or URL
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: 'ProductCategory',
      required: [true, 'Category is required'],
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters'],
    },
    image: {
      type: String,
      trim: true,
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

// Indexes
productSchema.index({ name: 1 });
productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });

const Product: Model<IProduct> = mongoose.model<IProduct>('Product', productSchema);

export default Product;
