/**
 * ProductCategory Model - Product category for inventory
 */

import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProductCategory extends Document {
  name: string;
  image?: string; // Base64 or URL
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productCategorySchema = new Schema<IProductCategory>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      unique: true,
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
productCategorySchema.index({ name: 1 });
productCategorySchema.index({ isActive: 1 });

const ProductCategory: Model<IProductCategory> = mongoose.model<IProductCategory>(
  'ProductCategory',
  productCategorySchema
);

export default ProductCategory;
