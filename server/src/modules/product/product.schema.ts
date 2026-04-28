/**
 * Product Validation Schemas
 */

import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    category: z.string().min(1, 'Category is required'),
    name: z.string().min(1, 'Name is required').max(200, 'Name cannot exceed 200 characters'),
    image: z.string().optional(),
    isActive: z.boolean().optional().default(true),
  }),
});

export const updateProductSchema = z.object({
  body: z.object({
    category: z.string().min(1).optional(),
    name: z.string().min(1).max(200).optional(),
    image: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const listProductSchema = z.object({
  query: z.object({
    category: z.string().optional(),
    isActive: z.string().optional(),
    search: z.string().optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
});

export type CreateProductInput = z.infer<typeof createProductSchema>['body'];
export type UpdateProductInput = z.infer<typeof updateProductSchema>['body'];
