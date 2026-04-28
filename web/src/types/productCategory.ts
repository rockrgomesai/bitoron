/**
 * TypeScript types for ProductCategory
 */

export interface ProductCategory {
  _id: string;
  name: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductCategoryData {
  name: string;
  image?: string;
}

export interface UpdateProductCategoryData {
  name?: string;
  image?: string;
  isActive?: boolean;
}
