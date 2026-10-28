/**
 * Authentication Service
 * Handles user registration, login, and token management
 * Based on authentication requirements from TODO.md
 */

import bcrypt from "bcrypt";
import {
  findUserByEmail,
  findUserByUsername,
  findUserByRefreshToken,
  createUser,
  updateUser,
  findUserByPid,
} from "@/dbops/user.dbops";
import { hashPassword, comparePassword } from "@/utils/passwordUtil";
import { generateUUID } from "@/utils/generate.uuid";
import { generateTokenPair, verifyRefreshToken } from "@/utils/jwtUtils";
import { User } from "@/entities/User";
import {
  EmailExistsError,
  UsernameExistsError,
  InvalidCredentialsError,
  InvalidTokenError,
  TokenExpiredError,
  TooManyRequestsError,
} from "@/common/chatResponses";
import { ErrorCodes } from "@/common/chatResponses/errorCodes";
import logger from "@/common/logger";
import { generateSecureToken } from "@/utils/tokenUtil";
import { getRedisClient, isRedisConnected } from "@/config/redis";
import { emailService } from "@/clients/email/email.service";

/**
 * Registration data interface
 */
interface RegisterData {
  email: string;
  username: string;
  password: string;
  full_name?: string;
}

/**
 * Login data interface
 */
interface LoginData {
  email: string;
  password: string;
}

/**
 * Auth response interface
 */
interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

/**
 * Register a new user
 * @param data - Registration data
 * @returns User and tokens
 */
export const registerUser = async (
  data: RegisterData,
): Promise<AuthResponse> => {
  try {
    // Check if email already exists
    const existingEmail = await findUserByEmail(data.email);
    if (existingEmail) {
      throw new EmailExistsError();
    }

    // Check if username already exists
    const existingUsername = await findUserByUsername(data.username);
    if (existingUsername) {
      throw new UsernameExistsError();
    }

    // Hash password (validation happens in hashPassword)
    const password_hash = await hashPassword(data.password);

    // Create new user
    const user = await createUser({
      user_pid: generateUUID("usr"),
      email: data.email,
      username: data.username,
      password_hash,
      full_name: data.full_name,
      is_active: true,
      is_deleted: false,
    });

    // Generate tokens
    const tokens = generateTokenPair(user);

    // Store hashed refresh token
    user.refresh_token = await bcrypt.hash(tokens.refreshToken, 5);
    await updateUser(user);

    logger.info("[Auth] User registered successfully", {
      user_id: user.user_id,
      email: user.email,
      username: user.username,
    });

    return {
      user,
      ...tokens,
    };
  } catch (error) {
    logger.error("[Auth] Registration failed", {
      email: data.email,
      error: (error as Error).message,
    });
    throw error;
  }
};

/**
 * Login user
 * @param data - Login credentials
 * @returns User and tokens
 */
export const loginUser = async (data: LoginData): Promise<AuthResponse> => {
  try {
    // Find user by email
    const user = await findUserByEmail(data.email);

    if (!user) {
      logger.warn("[Auth] Login failed - user not found", {
        email: data.email,
      });
      throw new InvalidCredentialsError();
    }

    // Check if account is active
    if (!user.is_active) {
      logger.warn("[Auth] Login failed - account inactive", {
        email: data.email,
      });
      throw new InvalidCredentialsError();
    }

    // Verify password
    const isMatch = await comparePassword(data.password, user.password_hash);
    if (!isMatch) {
      logger.warn("[Auth] Login failed - invalid password", {
        email: data.email,
      });
      throw new InvalidCredentialsError();
    }

    // Update last seen
    user.last_seen_at = new Date();

    // Generate tokens
    const tokens = generateTokenPair(user);

    // Store hashed refresh token
    user.refresh_token = await bcrypt.hash(tokens.refreshToken, 5);
    await updateUser(user);

    logger.info("[Auth] User logged in successfully", {
      user_id: user.user_id,
      email: user.email,
    });

    return {
      user,
      ...tokens,
    };
  } catch (error) {
    if (!(error instanceof InvalidCredentialsError)) {
      logger.error("[Auth] Login error", {
        email: data.email,
        error: (error as Error).message,
      });
    }
    throw error;
  }
};

/**
 * Refresh access token using refresh token
 * @param refreshToken - Refresh token
 * @returns New tokens
 */
export const refreshAccessToken = async (
  refreshToken: string,
): Promise<AuthResponse> => {
  try {
    // Verify refresh token
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (error: any) {
      if (error.message === ErrorCodes.AUTH.REFRESH_TOKEN_EXPIRED) {
        throw new TokenExpiredError("refresh");
      }
      throw new InvalidTokenError("refresh");
    }

    // Find user
    const user = await findUserByPid(decoded.user_pid);
    if (!user || !user.is_active) {
      throw new InvalidTokenError("refresh");
    }

    // Verify stored refresh token
    if (!user.refresh_token) {
      throw new InvalidTokenError("refresh");
    }

    const isValidToken = await bcrypt.compare(refreshToken, user.refresh_token);
    if (!isValidToken) {
      throw new InvalidTokenError("refresh");
    }

    // Generate new tokens
    const tokens = generateTokenPair(user);

    // Store new hashed refresh token (token rotation)
    user.refresh_token = await bcrypt.hash(tokens.refreshToken, 5);
    user.last_seen_at = new Date();
    await updateUser(user);

    logger.info("[Auth] Tokens refreshed successfully", {
      user_id: user.user_id,
      email: user.email,
    });

    return {
      user,
      ...tokens,
    };
  } catch (error) {
    logger.error("[Auth] Token refresh failed", {
      error: (error as Error).message,
    });
    throw error;
  }
};

/**
 * Logout user
 * @param userId - User PID
 */
export const logoutUser = async (userId: string): Promise<void> => {
  try {
    const user = await findUserByPid(userId);
    if (user) {
      // Clear refresh token - explicitly set to null for database
      user.refresh_token = null as any;
      await updateUser(user);
    }
  } catch (error) {
    logger.error("[Auth] Logout error", {
      user_id: userId,
      error: (error as Error).message,
    });
    throw error;
  }
};

/**
 * Request password reset
 * @param email - User email
 * @returns Reset token (in dev) or success message
 */
export const requestPasswordReset = async (
  email: string,
): Promise<{
  message: string;
  resetToken?: string;
}> => {
  try {
    // Check if Redis is available
    if (!isRedisConnected()) {
      throw new Error("Password reset service is temporarily unavailable");
    }

    // Find user by email
    const user = await findUserByEmail(email);

    // Don't reveal if email exists or not for security
    const successMessage =
      "Password reset link has been sent to your registered mail";

    if (!user || user.is_deleted) {
      // Return success message even if user doesn't exist (security)
      logger.info("[Auth] Password reset requested for non-existent email", {
        email,
      });
      return { message: successMessage };
    }

    // Generate secure reset token
    const resetToken = generateSecureToken();

    // Store token in Redis with 15 minute expiry
    const redis = getRedisClient();
    const resetKey = `password-reset-token:${resetToken}`;
    // redis.setex(key, seconds, value)
    await redis.setex(resetKey, 900, user.user_pid); // 900 seconds = 15 minutes

    // Also track rate limiting
    const rateLimitKey = `password-reset-rate:${email}`;
    const attempts = await redis.incr(rateLimitKey);
    if (attempts === 1) {
      await redis.expire(rateLimitKey, 3600); // 1 hour expiry for rate limit
    }

    // Check rate limit (3 requests per hour)
    if (attempts > 3) {
      logger.warn("[Auth] Password reset rate limit exceeded", {
        email,
        attempts,
      });
      throw new TooManyRequestsError(
        "Too many password reset requests. Please try again later",
        "PASSWORD_RESET_RATE_LIMIT",
      );
    }

    // Send password reset email
    if (process.env.NODE_ENV === "production") {
      try {
        const resetLink = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`;

        await emailService.sendPasswordResetEmail(user.email, resetLink);
      } catch (emailError) {
        logger.error("[Auth] Failed to send password reset email", {
          email: user.email,
          error: (emailError as Error).message,
        });

        // Continue execution - don't fail the request if email fails
      }
    }

    // In development, return the token directly (remove in production!)
    if (process.env.NODE_ENV !== "production") {
      return {
        message: successMessage,
        resetToken, // Only return in dev/test environments
      };
    }

    return { message: successMessage };
  } catch (error) {
    logger.error("[Auth] Password reset request failed", {
      email,
      error: (error as Error).message,
    });
    throw error;
  }
};

/**
 * Verify reset token and update password
 * @param token - Reset token
 * @param newPassword - New password
 */
export const resetPassword = async (
  token: string,
  newPassword: string,
): Promise<void> => {
  try {
    // Check if Redis is available
    if (!isRedisConnected()) {
      throw new Error("Password reset service is temporarily unavailable");
    }

    const redis = getRedisClient();
    const resetKey = `password-reset-token:${token}`;

    // Get user ID from Redis
    const userPid = await redis.get(resetKey);

    if (!userPid) {
      throw new Error("Invalid or expired reset token");
    }

    // Find user
    const user = await findUserByPid(userPid);
    if (!user || user.is_deleted) {
      throw new Error("User not found");
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);
    user.password_hash = hashedPassword;
    await updateUser(user);

    // Delete the reset token from Redis
    await redis.del(resetKey);

    // Clear the rate limit for password reset
    const rateLimitKey = `password-reset-rate:${user.email}`;
    await redis.del(rateLimitKey);

    // Clear any failed login attempts
    const loginFailKey = `login-failed:${user.email}`;
    await redis.del(loginFailKey);
  } catch (error) {
    logger.error("[Auth] Password reset failed", {
      error: (error as Error).message,
    });
    throw error;
  }
};

/**
 * Send email verification
 * @param email - User email
 * @returns Success message and verification token (dev only)
 */
export const sendEmailVerification = async (
  email: string,
): Promise<{ message: string; verificationToken?: string }> => {
  try {
    if (!isRedisConnected()) {
      throw new Error("Email verification service is temporarily unavailable");
    }

    const user = await findUserByEmail(email);
    if (!user || user.is_deleted) {
      throw new Error("User not found");
    }

    if (user.is_verified) {
      throw new Error("Email is already verified");
    }

    // Generate verification token
    const verificationToken = generateSecureToken();

    // Store token in Redis with 24 hour expiry
    const redis = getRedisClient();
    const verificationKey = `email-verification-token:${verificationToken}`;
    await redis.setex(verificationKey, 86400, user.user_pid); // 24 hours

    // Send verification email
    if (process.env.NODE_ENV === "production") {
      try {
        const verificationLink = `${process.env.FRONTEND_URL || "http://localhost:3000"}/verify-email?token=${verificationToken}`;
        await emailService.sendVerificationEmail(user.email, verificationLink);
      } catch (emailError) {
        logger.error("[Auth] Failed to send verification email", {
          email: user.email,
          error: (emailError as Error).message,
        });
      }
    }

    const successMessage = "Verification email sent successfully";

    // In development, return the token
    if (process.env.NODE_ENV !== "production") {
      return {
        message: successMessage,
        verificationToken,
      };
    }

    return { message: successMessage };
  } catch (error) {
    logger.error("[Auth] Email verification send failed", {
      email,
      error: (error as Error).message,
    });
    throw error;
  }
};

/**
 * Verify email with token
 * @param token - Verification token
 */
export const verifyEmailToken = async (token: string): Promise<void> => {
  try {
    if (!isRedisConnected()) {
      throw new Error("Email verification service is temporarily unavailable");
    }

    const redis = getRedisClient();
    const verificationKey = `email-verification-token:${token}`;

    // Get user PID from Redis
    const userPid = await redis.get(verificationKey);
    if (!userPid) {
      throw new Error("Invalid or expired verification token");
    }

    // Find user and update verification status
    const user = await findUserByPid(userPid);
    if (!user || user.is_deleted) {
      throw new Error("User not found");
    }

    // Update user verification status in database
    user.is_verified = true;
    await updateUser(user);

    // Delete the verification token from Redis
    await redis.del(verificationKey);

    logger.info("[Auth] Email verified successfully", {
      user_id: user.user_id,
      email: user.email,
    });
  } catch (error) {
    logger.error("[Auth] Email verification failed", {
      token,
      error: (error as Error).message,
    });
    throw error;
  }
};
