/**
 * User Controller
 * Handles HTTP requests for user-related endpoints
 * Based on authentication requirements from TODO.md
 */

import { Response } from "express";
import { OkResponse, NotFoundError, sendError } from "@/common/chatResponses";
import { findUserByPid, updateUser } from "@/dbops/user.dbops";
import { AuthenticatedRequest } from "@/middlewares/auth.middleware";
import logger from "@/common/logger";

/**
 * Get current user profile
 * GET /api/v1/user/profile
 */
export const getCurrentUserProfile = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const user = await findUserByPid(req?.user?.user_pid || "");

    if (!user) {
      const error = new NotFoundError("User not found", "USER_NOT_FOUND");
      return error.send(res);
    }

    // Filter user data for response (exclude sensitive/internal fields)
    const userProfile = {
      user_pid: user.user_pid,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      avatar_url: user.avatar_url,
      metadata: user.metadata,
      created_at: user.created_at,
    };

    const response = new OkResponse(
      userProfile,
      "User profile retrieved successfully",
    );
    return response.send(res);
  } catch (error: any) {
    logger.error("[UserController] Get profile failed", {
      error: error.message,
      user_pid: req.user?.user_pid,
    });
    return sendError(res, error);
  }
};

/**
 * Update current user profile
 * PUT /api/v1/user/profile
 */
export const updateCurrentUserProfile = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    if (!req.user) {
      const error = new NotFoundError("User not found", "USER_NOT_FOUND");
      return error.send(res);
    }

    const user = await findUserByPid(req.user.user_pid);

    if (!user) {
      const error = new NotFoundError("User not found", "USER_NOT_FOUND");
      return error.send(res);
    }

    // Update allowed fields only
    const { full_name, avatar_url, metadata } = req.body;

    if (full_name !== undefined) user.full_name = full_name;
    if (avatar_url !== undefined) user.avatar_url = avatar_url;
    if (metadata !== undefined) user.metadata = metadata;

    const updatedUser = await updateUser(user);

    const updatedUserProfile = {
      user_id: updatedUser.user_pid,
      username: updatedUser.username,
      email: updatedUser.email,
      full_name: updatedUser.full_name,
      avatar_url: updatedUser.avatar_url,
      metadata: updatedUser.metadata,
      updated_at: updatedUser.updated_at,
    };

    const response = new OkResponse(
      updatedUserProfile,
      "Profile updated successfully",
    );
    return response.send(res);
  } catch (error: any) {
    logger.error("[UserController] Update profile failed", {
      error: error.message,
      user_pid: req.user?.user_pid,
    });
    return sendError(res, error);
  }
};

/**
 * Delete current user account (soft delete)
 * DELETE /api/v1/user/account
 */
export const deleteCurrentUserAccount = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const user = await findUserByPid(req?.user?.user_pid || "");

    if (!user) {
      const error = new NotFoundError("User not found", "USER_NOT_FOUND");
      return error.send(res);
    }

    // Soft delete the user
    user.is_deleted = true;
    user.is_active = false;
    await updateUser(user);

    // Clear cookie
    res.clearCookie("refreshToken");

    const response = new OkResponse(null, "Account deleted successfully");
    return response.send(res);
  } catch (error: any) {
    logger.error("[UserController] Delete account failed", {
      error: error.message,
      user_pid: req.user?.user_pid,
    });
    return sendError(res, error);
  }
};

/**
 * Get user by ID (public info only)
 * GET /api/v1/user/:id
 */
export const getUserById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.params.id || "";

    const user = await findUserByPid(userId);

    if (!user || user.is_deleted) {
      const error = new NotFoundError("User not found", "USER_NOT_FOUND");
      return error.send(res);
    }

    // Return only public information
    const publicUser = {
      user_id: user.user_pid,
      username: user.username,
      full_name: user.full_name,
      avatar_url: user.avatar_url,
      metadata: user.metadata,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };

    const response = new OkResponse(publicUser, "User retrieved successfully");
    return response.send(res);
  } catch (error: any) {
    logger.error("[UserController] Get user by ID failed", {
      error: error.message,
      requested_id: req.params.id,
    });
    return sendError(res, error);
  }
};
