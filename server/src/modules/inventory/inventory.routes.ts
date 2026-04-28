import { Router } from 'express';
import * as controller from './inventory.controller';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/requireRole';
import { validate } from '../../middleware/validate';
import {
  createDemandNoteSchema,
  updateDemandNoteSchema,
  submitDemandNoteSchema,
  approveDemandNoteSchema,
  rejectDemandNoteSchema,
  issueDemandNoteSchema,
  receiveDemandNoteSchema,
  getDemandNotesSchema,
  getStockLedgerSchema,
  getStockBalanceSchema,
} from './inventory.schema';

const router = Router();

// All routes require authentication
router.use(authenticate);

// ==================== DemandNote Routes ====================

// List demand notes with filters
router.get(
  '/demand-notes',
  validate(getDemandNotesSchema),
  controller.getDemandNotes
);

// Get single demand note
router.get('/demand-notes/:id', controller.getDemandNote);

// Create demand note (any authenticated user with officer profile)
router.post(
  '/demand-notes',
  validate(createDemandNoteSchema),
  controller.createDemandNote
);

// Update demand note (only if in draft status)
router.patch(
  '/demand-notes/:id',
  validate(updateDemandNoteSchema),
  controller.updateDemandNote
);

// Submit demand note (draft → submitted)
router.post(
  '/demand-notes/:id/submit',
  validate(submitDemandNoteSchema),
  controller.submitDemandNote
);

// Approve demand note (submitted → approved) - requires admin
router.post(
  '/demand-notes/:id/approve',
  requireRole('admin'),
  validate(approveDemandNoteSchema),
  controller.approveDemandNote
);

// Reject demand note (submitted → rejected) - requires admin
router.post(
  '/demand-notes/:id/reject',
  requireRole('admin'),
  validate(rejectDemandNoteSchema),
  controller.rejectDemandNote
);

// Issue stock (approved → issued) - requires admin
router.post(
  '/demand-notes/:id/issue',
  requireRole('admin'),
  validate(issueDemandNoteSchema),
  controller.issueDemandNote
);

// Receive stock (issued → received)
router.post(
  '/demand-notes/:id/receive',
  validate(receiveDemandNoteSchema),
  controller.receiveDemandNote
);

// Cancel demand note
router.post(
  '/demand-notes/:id/cancel',
  controller.cancelDemandNote
);

// ==================== IssueNote Routes ====================

// List issue notes
router.get('/issue-notes', controller.getIssueNotes);

// Get single issue note
router.get('/issue-notes/:id', controller.getIssueNote);

// ==================== StockLedger Routes ====================

// Get stock ledger with filters
router.get(
  '/stock-ledger',
  validate(getStockLedgerSchema),
  controller.getStockLedger
);

// Get current stock balances
router.get(
  '/stock-balance',
  validate(getStockBalanceSchema),
  controller.getStockBalance
);

export default router;
