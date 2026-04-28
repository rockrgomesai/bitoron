import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { logger } from '../config/logger';
import { env } from '../config/env';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
    details?: unknown;
  };
}

export const createSuccessResponse = <T>(data: T): ApiResponse<T> => ({
  success: true,
  data,
});

export const createErrorResponse = (
  message: string,
  code?: string,
  details?: unknown
): ApiResponse => ({
  success: false,
  error: {
    message,
    code,
    details,
  },
});

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (res.headersSent) {
    return;
  }

  // Handle known AppError
  if (err instanceof AppError) {
    // Only log non-401 errors as errors (401 is expected for unauthenticated requests)
    if (err.statusCode !== 401) {
      logger.error({
        message: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        requestId: (req as any).id,
      });
    }
    res.status(err.statusCode).json(createErrorResponse(err.message, err.code, err.details));
    return;
  }

  // Log unknown errors
  logger.error({
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    requestId: (req as any).id,
  });

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    res.status(400).json(createErrorResponse('Validation failed', 'VALIDATION_ERROR', err.message));
    return;
  }

  // Handle Mongoose duplicate key error
  if (err.name === 'MongoServerError' && (err as any).code === 11000) {
    const field = Object.keys((err as any).keyPattern)[0];
    res
      .status(409)
      .json(createErrorResponse(`${field} already exists`, 'DUPLICATE_KEY', { field }));
    return;
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json(createErrorResponse('Invalid token', 'INVALID_TOKEN'));
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json(createErrorResponse('Token expired', 'TOKEN_EXPIRED'));
    return;
  }

  // Default error
  const statusCode = 500;
  const message = env.NODE_ENV === 'production' ? 'Internal server error' : err.message;

  res
    .status(statusCode)
    .json(
      createErrorResponse(message, 'INTERNAL_ERROR', env.NODE_ENV === 'production' ? undefined : err.stack)
    );
};

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json(createErrorResponse(`Route ${req.originalUrl} not found`, 'NOT_FOUND'));
};
