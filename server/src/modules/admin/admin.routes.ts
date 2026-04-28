import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/requireRole';
import { createSuccessResponse } from '../../middleware/errorHandler';

const router = Router();

/**
 * @route   GET /api/admin/ping
 * @desc    Admin-only test endpoint
 * @access  Private (Admin only)
 */
router.get('/ping', authenticate, requireRole('admin'), (_req, res) => {
  res.json(
    createSuccessResponse({
      message: 'Admin access granted',
      timestamp: new Date().toISOString(),
    })
  );
});

/**
 * @route   GET /api/admin/stats
 * @desc    Get system statistics (admin only)
 * @access  Private (Admin only)
 */
router.get('/stats', authenticate, requireRole('admin'), (_req, res) => {
  res.json(
    createSuccessResponse({
      stats: {
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        platform: process.platform,
        nodeVersion: process.version,
      },
    })
  );
});

export default router;
