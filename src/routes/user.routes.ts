/**
 * User Routes
 * Defines all user-related API endpoints
 * Based on authentication requirements from TODO.md
 */

import { Router } from "express";
import {
  authenticate,
  AuthenticatedRequest,
} from "@/middlewares/auth.middleware";
import { OkResponse, NotFoundError, sendError } from "@/common/chatResponses";
import { findUserById, updateUser } from "@/dbops/user.dbops";
import {
  validate,
  validateProfileUpdate,
} from "@/middlewares/validation.middleware";
import { Response } from "express";
import logger from "@/common/logger";

const router = Router();

/**
 * All user routes require authentication
 */
router.use(authenticate);

/**
 * GET /api/v1/users/profile - Get current user profile
 */
router.get("/profile", async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      const error = new NotFoundError("User not found", "USER_NOT_FOUND");
      return error.send(res);
    }

    const user = await findUserById(req.user.user_id);

    if (!user) {
      const error = new NotFoundError("User not found", "USER_NOT_FOUND");
      return error.send(res);
    }

    const response = new OkResponse(
      user,
      "User profile retrieved successfully",
    );
    return response.send(res);
  } catch (error: any) {
    logger.error("[UserRoute] Get profile failed", {
      error: error.message,
      user_id: req.user?.user_id,
    });
    return sendError(res, error);
  }
});

/**
 * PUT /api/v1/users/profile - Update current user profile
 */
router.put(
  "/profile",
  validate(validateProfileUpdate),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.user) {
        const error = new NotFoundError("User not found", "USER_NOT_FOUND");
        return error.send(res);
      }

      const user = await findUserById(req.user.user_id);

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

      const response = new OkResponse(
        updatedUser,
        "Profile updated successfully",
      );
      return response.send(res);
    } catch (error: any) {
      logger.error("[UserRoute] Update profile failed", {
        error: error.message,
        user_id: req.user?.user_id,
      });
      return sendError(res, error);
    }
  },
);

/**
 * DELETE /api/v1/users/account - Delete user account (soft delete)
 */
router.delete("/account", async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) {
      const error = new NotFoundError("User not found", "USER_NOT_FOUND");
      return error.send(res);
    }

    const user = await findUserById(req.user.user_id);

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
    logger.error("[UserRoute] Delete account failed", {
      error: error.message,
      user_id: req.user?.user_id,
    });
    return sendError(res, error);
  }
});

/**
 * GET /api/v1/users/:id - Get user by ID (public info only)
 */
router.get("/:id", async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.id);

    if (isNaN(userId)) {
      const error = new NotFoundError("Invalid user ID", "INVALID_USER_ID");
      return error.send(res);
    }

    const user = await findUserById(userId);

    if (!user || user.is_deleted) {
      const error = new NotFoundError("User not found", "USER_NOT_FOUND");
      return error.send(res);
    }

    // Return only public information
    const publicUser = {
      user_pid: user.user_pid,
      username: user.username,
      full_name: user.full_name,
      avatar_url: user.avatar_url,
      created_at: user.created_at,
    };

    const response = new OkResponse(publicUser, "User retrieved successfully");
    return response.send(res);
  } catch (error: any) {
    logger.error("[UserRoute] Get user by ID failed", {
      error: error.message,
      requested_id: req.params.id,
    });
    return sendError(res, error);
  }
});

export default router;
