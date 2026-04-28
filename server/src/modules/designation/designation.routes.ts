/**
 * Designation Routes - CRUD endpoints
 */

import { Router } from 'express';
import * as controller from './designation.controller';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { createDesignationSchema, updateDesignationSchema } from './designation.schema';

const router = Router();

// All routes require authentication
router.use(authenticate);

// List all designations (all authenticated users can view)
router.get('/', controller.getDesignations);

// Get single designation (all authenticated users can view)
router.get('/:id', controller.getDesignation);

// Create designation (admin only)
router.post(
  '/',
  requireRole('admin'),
  validate(createDesignationSchema),
  controller.createDesignation
);

// Update designation (admin only)
router.patch(
  '/:id',
  requireRole('admin'),
  validate(updateDesignationSchema),
  controller.updateDesignation
);

// Delete designation (admin only)
router.delete(
  '/:id',
  requireRole('admin'),
  controller.deleteDesignation
);

export default router;
