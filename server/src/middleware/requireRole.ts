import { Request, Response, NextFunction } from 'express';
import { AuthorizationError } from '../utils/errors';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    roles: string[];
  };
}

/**
 * Middleware to require specific roles
 * Must be used after requireAuth middleware
 * @param allowedRoles - Array of role names that are allowed
 * @returns Express middleware function
 */
export const requireRole = (...allowedRoles: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    try {
      if (!req.user) {
        throw new AuthorizationError('Authentication required');
      }

      const userRoles = req.user.roles || [];
      const hasRequiredRole = allowedRoles.some((role) => userRoles.includes(role));

      if (!hasRequiredRole) {
        throw new AuthorizationError(
          `Access denied. Required roles: ${allowedRoles.join(' or ')}`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
