/**
 * Office Routes - CRUD endpoints
 */

import { Router } from 'express';
import * as controller from './office.controller';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import { createOfficeSchema, updateOfficeSchema } from './office.schema';

const router = Router();

// All routes require authentication
router.use(authenticate);

// List all offices (all authenticated users can view)
router.get('/', controller.getOffices);

// Get single office (all authenticated users can view)
router.get('/:id', controller.getOffice);

// Create office (admin only)
router.post(
  '/',
  requireRole('admin'),
  validate(createOfficeSchema),
  controller.createOffice
);

// Update office (admin only)
router.patch(
  '/:id',
  requireRole('admin'),
  validate(updateOfficeSchema),
  controller.updateOffice
);

// Delete office (admin only)
router.delete(
  '/:id',
  requireRole('admin'),
  controller.deleteOffice
);

export default router;
