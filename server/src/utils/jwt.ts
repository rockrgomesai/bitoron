import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AccessTokenPayload {
  userId: string;
  email: string;
  roles: string[];
}

export interface RefreshTokenPayload {
  userId: string;
  tokenId: string;
}

/**
 * Sign an access token
 * @param payload - Token payload containing user data
 * @returns Signed JWT access token
 */
export const signAccessToken = (payload: AccessTokenPayload): string => {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as string,
    issuer: 'bitoron-api',
    audience: 'bitoron-app',
  } as jwt.SignOptions);
};

/**
 * Sign a refresh token
 * @param payload - Token payload containing user ID and token ID
 * @returns Signed JWT refresh token
 */
export const signRefreshToken = (payload: RefreshTokenPayload): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as string,
    issuer: 'bitoron-api',
    audience: 'bitoron-app',
  } as jwt.SignOptions);
};

/**
 * Verify and decode an access token
 * @param token - JWT access token
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 */
export const verifyAccessToken = (token: string): AccessTokenPayload => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET, {
    issuer: 'bitoron-api',
    audience: 'bitoron-app',
  }) as AccessTokenPayload;
};

/**
 * Verify and decode a refresh token
 * @param token - JWT refresh token
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 */
export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET, {
    issuer: 'bitoron-api',
    audience: 'bitoron-app',
  }) as RefreshTokenPayload;
};

/**
 * Calculate token expiration date
 * @param expiresIn - Expiration string (e.g., "15m", "7d")
 * @returns Date when token expires
 */
export const getTokenExpiration = (expiresIn: string): Date => {
  const now = new Date();
  const match = expiresIn.match(/^(\d+)([smhd])$/);

  if (!match) {
    throw new Error('Invalid expiration format');
  }

  const [, value, unit] = match;
  const amount = parseInt(value, 10);

  switch (unit) {
    case 's':
      now.setSeconds(now.getSeconds() + amount);
      break;
    case 'm':
      now.setMinutes(now.getMinutes() + amount);
      break;
    case 'h':
      now.setHours(now.getHours() + amount);
      break;
    case 'd':
      now.setDate(now.getDate() + amount);
      break;
  }

  return now;
};
