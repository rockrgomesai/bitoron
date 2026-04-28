/**
 * Product Types
 */

export interface Product {
  _id: string;
  category: {
    _id: string;
    name: string;
    image?: string;
  };
  name: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductData {
  category: string;
  name: string;
  image?: string;
  isActive?: boolean;
}

export interface UpdateProductData {
  category?: string;
  name?: string;
  image?: string;
  isActive?: boolean;
}
