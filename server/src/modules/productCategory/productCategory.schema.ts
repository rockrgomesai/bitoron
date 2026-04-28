/**
 * Zod schemas for ProductCategory validation
 */

import { z } from 'zod';

export const createProductCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(200),
    image: z.string().optional(),
  }),
});

export const updateProductCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    image: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const listProductCategorySchema = z.object({
  query: z.object({
    isActive: z.string().transform(val => val === 'true').optional(),
    page: z.string().transform(Number).pipe(z.number().int().min(1)).default('1'),
    limit: z.string().transform(Number).pipe(z.number().int().min(1).max(500)).default('50'),
  }),
});
