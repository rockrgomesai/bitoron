import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { User } from './user.model';
import { RefreshToken } from './refreshToken.model';
import OfficerProfile from '../orgUnit/officerProfile.model';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getTokenExpiration,
} from '../../utils/jwt';
import { setAuthCookies, clearAuthCookies } from '../../utils/cookies';
import { hashToken, verifyTokenHash } from '../../utils/tokenHash';
import { createSuccessResponse } from '../../middleware/errorHandler';
import { AuthenticationError, ConflictError } from '../../utils/errors';
import { env } from '../../config/env';
import { logger } from '../../config/logger';

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Create new user (password will be hashed by pre-save hook)
    const user = await User.create({
      email,
      passwordHash: password, // Will be hashed by the model
    });

    logger.info(`New user registered: ${user.email}`);

    res.status(201).json(
      createSuccessResponse({
        message: 'User registered successfully',
        user: {
          id: user._id,
          email: user.email,
          roles: user.roles,
          emailVerified: user.emailVerified,
        },
      })
    );
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find officer with password field
    const officer = await OfficerProfile.findOne({ email }).select('+password');
    if (!officer) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Check if officer is active
    if (!officer.isActive) {
      throw new AuthenticationError('Account is deactivated');
    }

    // Check if officer has a password set
    if (!officer.password) {
      throw new AuthenticationError('No password set for this account. Contact administrator.');
    }

    // Check password
    const isPasswordValid = await officer.comparePassword(password);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Generate tokens
    const accessToken = signAccessToken({
      userId: officer._id.toString(),
      email: officer.email,
      roles: [officer.role],
    });

    const tokenId = new mongoose.Types.ObjectId().toString();
    const refreshToken = signRefreshToken({
      userId: officer._id.toString(),
      tokenId,
    });

    // Hash and store refresh token (using SHA-256)
    const tokenHash = hashToken(refreshToken);
    await RefreshToken.create({
      userId: officer._id,
      tokenHash,
      expiresAt: getTokenExpiration(env.JWT_REFRESH_EXPIRES_IN),
      userAgent: req.headers['user-agent'],
      ip: req.ip || req.socket.remoteAddress,
    });

    // Set cookies
    setAuthCookies(res, accessToken, refreshToken);

    logger.info(`Officer logged in: ${officer.email}`);

    res.json(
      createSuccessResponse({
        message: 'Login successful',
        user: {
          id: officer._id,
          email: officer.email,
          name: officer.name,
          role: officer.role,
          roles: [officer.role],
        },
        tokens: {
          accessToken,
          refreshToken,
        },
      })
    );
  } catch (error) {
    next(error);
  }
};

export const refresh = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get refresh token from cookie or body
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
      throw new AuthenticationError('Refresh token not provided');
    }

    // Verify refresh token
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (error) {
      throw new AuthenticationError('Invalid or expired refresh token');
    }

    // Find the stored refresh token
    const storedTokens = await RefreshToken.find({
      userId: payload.userId,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (storedTokens.length === 0) {
      throw new AuthenticationError('Refresh token not found or expired');
    }

    // Find matching token by comparing hashes
    let validToken = null;
    for (const token of storedTokens) {
      const isValid = verifyTokenHash(refreshToken, token.tokenHash);
      if (isValid) {
        validToken = token;
        break;
      }
    }

    if (!validToken) {
      throw new AuthenticationError('Invalid refresh token');
    }

    // Get officer
    const officer = await OfficerProfile.findById(payload.userId);
    if (!officer) {
      throw new AuthenticationError('Officer not found');
    }

    if (!officer.isActive) {
      throw new AuthenticationError('Account is deactivated');
    }

    // Generate new tokens
    const newAccessToken = signAccessToken({
      userId: officer._id.toString(),
      email: officer.email,
      roles: [officer.role],
    });

    const newTokenId = new mongoose.Types.ObjectId().toString();
    const newRefreshToken = signRefreshToken({
      userId: officer._id.toString(),
      tokenId: newTokenId,
    });

    // Hash new refresh token (using SHA-256)
    const newTokenHash = hashToken(newRefreshToken);

    // Revoke old refresh token (token rotation)
    validToken.revokedAt = new Date();
    validToken.replacedByTokenHash = newTokenHash;
    await validToken.save();

    // Store new refresh token
    await RefreshToken.create({
      userId: officer._id,
      tokenHash: newTokenHash,
      expiresAt: getTokenExpiration(env.JWT_REFRESH_EXPIRES_IN),
      userAgent: req.headers['user-agent'],
      ip: req.ip || req.socket.remoteAddress,
    });

    // Set new cookies
    setAuthCookies(res, newAccessToken, newRefreshToken);

    logger.info(`Tokens refreshed for officer: ${officer.email}`);

    res.json(
      createSuccessResponse({
        message: 'Tokens refreshed successfully',
        tokens: {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        },
      })
    );
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

    if (refreshToken) {
      try {
        const payload = verifyRefreshToken(refreshToken);

        // Revoke all refresh tokens for this user
        await RefreshToken.updateMany(
          { userId: payload.userId, revokedAt: null },
          { revokedAt: new Date() }
        );

        logger.info(`User logged out: ${payload.userId}`);
      } catch (error) {
        // Token might be invalid, but we still clear cookies
        logger.warn('Logout with invalid token');
      }
    }

    // Clear cookies
    clearAuthCookies(res);

    res.json(createSuccessResponse({ message: 'Logout successful' }));
  } catch (error) {
    next(error);
  }
};

export const me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user?.userId;

    if (!userId) {
      throw new AuthenticationError('User not authenticated');
    }

    const officer = await OfficerProfile.findById(userId)
      .populate('orgUnit', 'name code type')
      .populate('office', 'name')
      .populate('designation', 'name');

    if (!officer) {
      throw new AuthenticationError('Officer not found');
    }

    const response = {
      user: {
        id: officer._id,
        email: officer.email,
        name: officer.name,
        role: officer.role,
        roles: [officer.role],
        isActive: officer.isActive,
      },
      officer: {
        id: officer._id,
        name: officer.name,
        email: officer.email,
        role: officer.role,
        designation: (officer.designation as any)?.name || null,
        office: (officer.office as any)?.name || null,
        orgUnit: officer.orgUnit ? {
          id: (officer.orgUnit as any)._id,
          name: (officer.orgUnit as any).name,
          code: (officer.orgUnit as any).code,
          type: (officer.orgUnit as any).type,
        } : null,
        photo: officer.photo,
      },
    };

    res.json(createSuccessResponse(response));
  } catch (error) {
    next(error);
  }
};
