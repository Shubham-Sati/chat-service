/**
 * Authentication Middleware
 * Verifies JWT tokens and attaches user info to request
 * Based on authentication requirements from TODO.md
 */

import { Request, Response, NextFunction } from "express";
import { verifyAccessToken, DecodedToken } from "@/utils/jwtUtils";
import {
  UnauthorizedError,
  TokenExpiredError,
  InvalidTokenError,
} from "@/common/chatResponses";
import { ErrorCodes } from "@/common/chatResponses/errorCodes";
import logger from "@/common/logger";

/**
 * Extend Express Request type to include user
 */
export interface AuthenticatedRequest extends Request {
  user?: DecodedToken;
}

/**
 * Authentication middleware
 * Verifies JWT access token and attaches user to request
 */
export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Extract token from Authorization header
    // Expected format: "Bearer <token>"
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      const error = new UnauthorizedError(
        "Authorization header is required",
        ErrorCodes.AUTH.TOKEN_MISSING,
      );
      return error.send(res);
    }

    if (!authHeader.startsWith("Bearer ")) {
      const error = new UnauthorizedError(
        "Authorization header must use Bearer scheme",
        ErrorCodes.AUTH.TOKEN_INVALID,
      );
      return error.send(res);
    }

    const token = authHeader.substring(7); // Remove "Bearer " prefix

    if (!token) {
      const error = new UnauthorizedError(
        "Access token is required",
        ErrorCodes.AUTH.TOKEN_MISSING,
      );
      return error.send(res);
    }

    // Verify and decode the token
    const decoded = verifyAccessToken(token);

    // Attach user info to request for use in controllers
    req.user = decoded;

    // Log successful authentication (debug level)
    logger.debug("[Auth] User authenticated", {
      user_id: decoded.user_id,
      user_pid: decoded.user_pid,
      email: decoded.email,
    });

    next();
  } catch (error: any) {
    // Handle specific JWT errors
    if (error.message === ErrorCodes.AUTH.ACCESS_TOKEN_EXPIRED) {
      const tokenError = new TokenExpiredError("access");
      return tokenError.send(res);
    }

    if (error.message === ErrorCodes.AUTH.INVALID_ACCESS_TOKEN) {
      const tokenError = new InvalidTokenError("access");
      return tokenError.send(res);
    }

    // Log unexpected errors
    logger.error("[Auth] Authentication failed", {
      error: error.message,
      stack: error.stack,
    });

    // Generic unauthorized error
    const authError = new UnauthorizedError(
      "Authentication failed",
      ErrorCodes.AUTH.UNAUTHORIZED,
    );
    return authError.send(res);
  }
};

/**
 * Optional authentication middleware
 * Attempts to authenticate but doesn't fail if no token
 * Useful for endpoints that work with or without auth
 */
export const optionalAuthenticate = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  // If no auth header, continue without user
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }

  try {
    const token = authHeader.substring(7);
    if (token) {
      const decoded = verifyAccessToken(token);
      req.user = decoded;
    }
  } catch (error) {
    // Log but don't fail - this is optional auth
    logger.debug("[Auth] Optional authentication failed", {
      error: (error as any).message,
    });
  }

  next();
};
