/**
 * Zod schemas for Designation validation
 */

import { z } from 'zod';

export const createDesignationSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required').max(200, 'Name cannot exceed 200 characters'),
  }),
});

export const updateDesignationSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    isActive: z.boolean().optional(),
  }),
});

export type CreateDesignationInput = z.infer<typeof createDesignationSchema>['body'];
export type UpdateDesignationInput = z.infer<typeof updateDesignationSchema>['body'];
