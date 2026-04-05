/**
 * Authentication Controller
 * Handles HTTP requests for authentication endpoints
 * Based on authentication requirements from TODO.md
 */

import { Request, Response } from "express";
import * as AuthService from "@/services/auth.service";
import {
  CreatedResponse,
  OkResponse,
  sendError,
  UnauthorizedError,
  BadRequestError,
} from "@/common/chatResponses";
import { AuthenticatedRequest } from "@/middlewares/auth.middleware";
import logger from "@/common/logger";

/**
 * Register a new user
 * POST /api/v1/auth/register
 */
export const register = async (req: Request, res: Response) => {
  try {
    const { email, username, password, full_name } = req.body;

    const result = await AuthService.registerUser({
      email,
      username,
      password,
      full_name,
    });

    // Set refresh token in httpOnly cookie
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const userResponse = {
      user_id: result.user.user_pid,
      username: result.user.username,
      email: result.user.email,
      full_name: result.user.full_name,
      avatar_url: result.user.avatar_url,
      metadata: result.user.metadata,
      is_active: result.user.is_active,
    };

    // Send success response
    const response = new CreatedResponse(
      {
        user: userResponse,
        accessToken: result.accessToken,
      },
      "User registered successfully",
    );

    return response.send(res);
  } catch (error: any) {
    logger.error("[Controller] Registration failed", {
      error: error.message,
    });
    return sendError(res, error);
  }
};

/**
 * Login user
 * POST /api/v1/auth/login
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const result = await AuthService.loginUser({
      email,
      password,
    });

    // Set refresh token in httpOnly cookie
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Filter user data for response (exclude sensitive fields)
    const userResponse = {
      user_id: result.user.user_pid, // Rename user_pid to user_id in response
      username: result.user.username,
      email: result.user.email,
      full_name: result.user.full_name,
      avatar_url: result.user.avatar_url,
      metadata: result.user.metadata,
      is_active: result.user.is_active,
    };

    // Send success response
    const response = new OkResponse(
      {
        user: userResponse,
        accessToken: result.accessToken,
      },
      "Login successful",
    );

    return response.send(res);
  } catch (error: any) {
    logger.error("[Controller] Login failed", {
      error: error.message,
    });
    return sendError(res, error);
  }
};

/**
 * Refresh access token
 * POST /api/v1/auth/refresh
 */
export const refreshToken = async (req: Request, res: Response) => {
  try {
    // Get refresh token from cookie
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      const error = new UnauthorizedError(
        "Refresh token not provided",
        "REFRESH_TOKEN_MISSING",
      );
      return error.send(res);
    }

    const result = await AuthService.refreshAccessToken(refreshToken);

    // Update refresh token in cookie (token rotation)
    res.cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Filter user data for response (exclude sensitive fields)
    const userResponse = {
      user_id: result.user.user_pid, // Rename user_pid to user_id in response
      username: result.user.username,
      email: result.user.email,
      full_name: result.user.full_name,
      avatar_url: result.user.avatar_url,
      metadata: result.user.metadata,
      is_active: result.user.is_active,
    };

    // Send success response
    const response = new OkResponse(
      {
        user: userResponse,
        accessToken: result.accessToken,
      },
      "Token refreshed successfully",
    );

    return response.send(res);
  } catch (error: any) {
    logger.error("[Controller] Token refresh failed", {
      error: error.message,
    });
    return sendError(res, error);
  }
};

/**
 * Logout user
 * POST /api/v1/auth/logout
 */
export const logout = async (req: AuthenticatedRequest, res: Response) => {
  try {
    // Clear refresh token from cookie
    res.clearCookie("refreshToken");

    // Clear refresh token from database if user is authenticated
    if (req.user) {
      await AuthService.logoutUser(req.user.user_pid);
    }

    // Send success response
    const response = new OkResponse(null, "Logged out successfully");

    return response.send(res);
  } catch (error: any) {
    logger.error("[Controller] Logout failed", {
      error: error.message,
    });
    return sendError(res, error);
  }
};

/**
 * Send email verification
 * POST /api/v1/auth/send-verification
 */
export const sendVerification = async (req: Request, res: Response) => {
  try {
    const { email } = req?.body || "";

    if (!email) {
      const error = new BadRequestError(
        "Email address is required",
        "MISSING_EMAIL",
      );
      return error.send(res);
    }

    const result = await AuthService.sendEmailVerification(email);

    const response = new OkResponse(result, result.message);
    return response.send(res);
  } catch (error: any) {
    logger.error("[Auth] Send verification failed", {
      error: error.message,
    });
    return sendError(res, error);
  }
};

/**
 * Verify email address
 * POST /api/v1/auth/verify-email
 */
export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      const error = new BadRequestError(
        "Verification token is required",
        "MISSING_TOKEN",
      );
      return error.send(res);
    }

    await AuthService.verifyEmailToken(token);

    const response = new OkResponse(null, "Email verified successfully");
    return response.send(res);
  } catch (error: any) {
    logger.error("[Auth] Email verification failed", {
      error: error.message,
    });
    return sendError(res, error);
  }
};

/**
 * Request password reset
 * POST /api/v1/auth/forgot-password
 */
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req?.body || "";

    if (!email) {
      const error = new BadRequestError("Email is required", "EMAIL_REQUIRED");
      return error.send(res);
    }

    const result = await AuthService.requestPasswordReset(email);

    const response = new OkResponse(
      result,
      "Password reset instructions sent successfully",
    );
    return response.send(res);
  } catch (error: any) {
    logger.error("[Auth] Forgot password failed", {
      error: error.message,
    });
    return sendError(res, error);
  }
};

/**
 * Reset password with token
 * POST /api/v1/auth/reset-password
 */
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      const error = new BadRequestError(
        "Token and new password are required",
        "MISSING_FIELDS",
      );
      return error.send(res);
    }

    await AuthService.resetPassword(token, newPassword);

    const response = new OkResponse(null, "Password reset successful");
    return response.send(res);
  } catch (error: any) {
    logger.error("[Auth] Password reset failed", {
      error: error.message,
    });
    return sendError(res, error);
  }
};
