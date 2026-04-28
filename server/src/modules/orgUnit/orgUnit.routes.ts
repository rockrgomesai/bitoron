/**
 * OrgUnit & OfficerProfile Routes
 */

import { Router } from 'express';
import * as controller from './orgUnit.controller';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import {
  createOrgUnitSchema,
  updateOrgUnitSchema,
  createOfficerProfileSchema,
  updateOfficerProfileSchema,
  searchOfficersSchema,
} from './orgUnit.schema';

const router = Router();

// All routes require authentication
router.use(authenticate);

// ==================== OrgUnit Routes ====================

// Get organization tree (all users can view)
router.get('/orgunits/tree', controller.getOrgUnitTree);

// List all org units with filters (all users can view)
router.get('/orgunits', controller.getOrgUnits);

// Get single org unit (all users can view)
router.get('/orgunits/:id', controller.getOrgUnit);

// Create org unit (admin only)
router.post(
  '/orgunits',
  requireRole('admin'),
  validate(createOrgUnitSchema),
  controller.createOrgUnit
);

// Update org unit (admin only)
router.patch(
  '/orgunits/:id',
  requireRole('admin'),
  validate(updateOrgUnitSchema),
  controller.updateOrgUnit
);

// Delete org unit (admin only)
router.delete(
  '/orgunits/:id',
  requireRole('admin'),
  controller.deleteOrgUnit
);

// ==================== OfficerProfile Routes ====================

// Search officers with pagination (all users can search)
router.get(
  '/officers/search',
  validate(searchOfficersSchema),
  controller.searchOfficers
);

// List all officers with filters (all users can view)
router.get('/officers', controller.getOfficerProfiles);

// Get single officer (all users can view)
router.get('/officers/:id', controller.getOfficerProfile);

// Create officer profile (admin only)
router.post(
  '/officers',
  requireRole('admin'),
  validate(createOfficerProfileSchema),
  controller.createOfficerProfile
);

// Update officer profile (admin only)
router.patch(
  '/officers/:id',
  requireRole('admin'),
  validate(updateOfficerProfileSchema),
  controller.updateOfficerProfile
);

// Delete officer profile (admin only)
router.delete(
  '/officers/:id',
  requireRole('admin'),
  controller.deleteOfficerProfile
);

export default router;
