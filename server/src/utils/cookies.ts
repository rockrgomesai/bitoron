import { Response } from 'express';
import { env } from '../config/env';

export interface CookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'strict' | 'lax' | 'none';
  path: string;
  maxAge?: number;
}

const getBaseCookieOptions = (): Omit<CookieOptions, 'maxAge'> => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
  path: '/',
});

/**
 * Set access token cookie
 * @param res - Express response object
 * @param token - Access token
 */
export const setAccessTokenCookie = (res: Response, token: string): void => {
  res.cookie('accessToken', token, {
    ...getBaseCookieOptions(),
    maxAge: 15 * 60 * 1000, // 15 minutes
  });
};

/**
 * Set refresh token cookie
 * @param res - Express response object
 * @param token - Refresh token
 */
export const setRefreshTokenCookie = (res: Response, token: string): void => {
  res.cookie('refreshToken', token, {
    ...getBaseCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

/**
 * Set both access and refresh token cookies
 * @param res - Express response object
 * @param accessToken - Access token
 * @param refreshToken - Refresh token
 */
export const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string
): void => {
  setAccessTokenCookie(res, accessToken);
  setRefreshTokenCookie(res, refreshToken);
};

/**
 * Clear access token cookie
 * @param res - Express response object
 */
export const clearAccessTokenCookie = (res: Response): void => {
  res.clearCookie('accessToken', getBaseCookieOptions());
};

/**
 * Clear refresh token cookie
 * @param res - Express response object
 */
export const clearRefreshTokenCookie = (res: Response): void => {
  res.clearCookie('refreshToken', getBaseCookieOptions());
};

/**
 * Clear both access and refresh token cookies
 * @param res - Express response object
 */
export const clearAuthCookies = (res: Response): void => {
  clearAccessTokenCookie(res);
  clearRefreshTokenCookie(res);
};
