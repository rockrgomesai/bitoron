import { Router } from 'express';
import { login, refresh, logout, me } from './auth.controller';
import { validate } from '../../middleware/validate';
import { authenticate } from '../../middleware/auth';
import { authRateLimiter } from '../../middleware/rateLimiter';
import { loginSchema } from './auth.schema';

const router = Router();

// Registration disabled - users are created through Officers module by admin

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', authRateLimiter, validate(loginSchema), login);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token (with token rotation)
 * @access  Public
 */
router.post('/refresh', refresh);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (revoke all tokens)
 * @access  Public
 */
router.post('/logout', logout);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', authenticate, me);

export default router;
