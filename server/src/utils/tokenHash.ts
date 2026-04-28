import crypto from 'crypto';

/**
 * Hash a refresh token using SHA-256
 * This is faster than bcrypt and suitable for tokens since they're already random
 * @param token - The refresh token to hash
 * @returns Hashed token
 */
export const hashToken = (token: string): string => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

/**
 * Verify a token against a hash
 * @param token - Plain text token
 * @param hash - Hashed token
 * @returns True if token matches hash
 */
export const verifyTokenHash = (token: string, hash: string): boolean => {
  const tokenHash = hashToken(token);
  return crypto.timingSafeEqual(Buffer.from(tokenHash), Buffer.from(hash));
};
