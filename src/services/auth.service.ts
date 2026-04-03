/**
 * Authentication Service
 * Handles user registration, login, and token management
 * Based on authentication requirements from TODO.md
 */

import bcrypt from "bcrypt";
import { 
  findUserByEmail, 
  findUserByUsername, 
  findUserById,
  findUserByRefreshToken,
  createUser, 
  updateUser 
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
  TokenExpiredError 
} from "@/common/chatResponses";
import { ErrorCodes } from "@/common/chatResponses/errorCodes";
import logger from "@/common/logger";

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
export const registerUser = async (data: RegisterData): Promise<AuthResponse> => {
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
export const refreshAccessToken = async (refreshToken: string): Promise<AuthResponse> => {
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
    const user = await findUserById(decoded.user_id);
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
 * @param userId - User ID
 */
export const logoutUser = async (userId: number): Promise<void> => {
  try {
    const user = await findUserById(userId);
    if (user) {
      // Clear refresh token
      user.refresh_token = undefined;
      await updateUser(user);
    }

    logger.info("[Auth] User logged out", {
      user_id: userId,
    });
  } catch (error) {
    logger.error("[Auth] Logout error", {
      user_id: userId,
      error: (error as Error).message,
    });
    throw error;
  }
};
