/**
 * JWT Utility Functions
 * Handles JWT token generation and verification
 * Based on authentication requirements from TODO.md
 */

import jwt, { SignOptions } from "jsonwebtoken";
import { User } from "@/entities/User";
import { ErrorCodes } from "@/common/chatResponses/errorCodes";

// JWT configuration from environment
const JWT_SECRET =
  process.env.JWT_SECRET || "default-secret-change-in-production";
const JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET ||
  "default-refresh-secret-change-in-production";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "15m";
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

/**
 * JWT Payload interface for type safety
 */
export interface JWTPayload {
  user_id: number;
  user_pid: string;
  email: string;
  username: string;
}

/**
 * Decoded JWT token interface
 */
export interface DecodedToken extends JWTPayload {
  iat: number;
  exp: number;
}

/**
 * Generate an access token for a user
 * @param user - User entity
 * @returns Access token string
 */
export const generateAccessToken = (user: User): string => {
  const payload: JWTPayload = {
    user_id: user.user_id,
    user_pid: user.user_pid,
    email: user.email,
    username: user.username,
  };

  const options: SignOptions = {
    expiresIn: JWT_EXPIRES_IN as any,
  };

  return jwt.sign(payload, JWT_SECRET, options);
};

/**
 * Generate a refresh token for a user
 * @param user - User entity
 * @returns Refresh token string
 */
export const generateRefreshToken = (user: User): string => {
  const payload: JWTPayload = {
    user_id: user.user_id,
    user_pid: user.user_pid,
    email: user.email,
    username: user.username,
  };

  const options: SignOptions = {
    expiresIn: JWT_REFRESH_EXPIRES_IN as any,
  };

  return jwt.sign(payload, JWT_REFRESH_SECRET, options);
};

/**
 * Verify and decode an access token
 * @param token - JWT access token
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 */
export const verifyAccessToken = (token: string): DecodedToken => {
  try {
    return jwt.verify(token, JWT_SECRET) as DecodedToken;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error(ErrorCodes.AUTH.ACCESS_TOKEN_EXPIRED);
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error(ErrorCodes.AUTH.INVALID_ACCESS_TOKEN);
    }
    throw error;
  }
};

/**
 * Verify and decode a refresh token
 * @param token - JWT refresh token
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 */
export const verifyRefreshToken = (token: string): DecodedToken => {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as DecodedToken;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error(ErrorCodes.AUTH.REFRESH_TOKEN_EXPIRED);
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error(ErrorCodes.AUTH.INVALID_REFRESH_TOKEN);
    }
    throw error;
  }
};

/**
 * Generate both access and refresh tokens for a user
 * @param user - User entity
 * @returns Object containing both tokens
 */
export const generateTokenPair = (
  user: User,
): { accessToken: string; refreshToken: string } => {
  return {
    accessToken: generateAccessToken(user),
    refreshToken: generateRefreshToken(user),
  };
};
