/**
 * Token Utility Functions
 * Handles generation and management of various tokens (reset, verification, etc.)
 */

import crypto from "crypto";

/**
 * Generate a secure random token
 * @param length - Length of the token (default: 32 bytes = 64 hex chars)
 * @returns Hex string token
 */
export const generateSecureToken = (length: number = 32): string => {
  return crypto.randomBytes(length).toString("hex");
};

/**
 * Generate a 6-digit OTP code
 * @returns 6-digit string
 */
export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Hash a token for storage
 * @param token - Plain text token
 * @returns Hashed token
 */
export const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

/**
 * Verify a token against a hash
 * @param token - Plain text token
 * @param hash - Hashed token
 * @returns True if match
 */
export const verifyToken = (token: string, hash: string): boolean => {
  const tokenHash = hashToken(token);
  return tokenHash === hash;
};
