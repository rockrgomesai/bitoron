import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { createErrorResponse } from './errorHandler';

export const authRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: createErrorResponse(
    'Too many authentication attempts, please try again later',
    'RATE_LIMIT_EXCEEDED'
  ),
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json(
      createErrorResponse(
        'Too many authentication attempts, please try again later',
        'RATE_LIMIT_EXCEEDED'
      )
    );
  },
});

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: createErrorResponse('Too many requests, please try again later', 'RATE_LIMIT_EXCEEDED'),
  standardHeaders: true,
  legacyHeaders: false,
});
