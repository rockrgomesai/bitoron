/**
 * Zod schemas for Office validation
 */

import { z } from 'zod';

export const createOfficeSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(200, 'Name cannot exceed 200 characters'),
  }),
});

export const updateOfficeSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    isActive: z.boolean().optional(),
  }),
});

export type CreateOfficeInput = z.infer<typeof createOfficeSchema>['body'];
export type UpdateOfficeInput = z.infer<typeof updateOfficeSchema>['body'];
