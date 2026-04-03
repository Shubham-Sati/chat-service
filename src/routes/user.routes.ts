/**
 * User Routes
 * Defines all user-related API endpoints
 * Based on authentication requirements from TODO.md
 */

import { Router } from "express";
import { authenticate } from "@/middlewares/auth.middleware";
import * as UserController from "@/controllers/user.controller";
import {
  validate,
  validateProfileUpdate,
} from "@/middlewares/validation.middleware";

const router = Router();

/**
 * All user routes require authentication
 */
router.use(authenticate);

/**
 * GET /api/v1/user/profile - Get current user profile
 */
router.get("/profile", UserController.getCurrentUserProfile);

/**
 * PUT /api/v1/user/profile - Update current user profile
 */
router.put(
  "/profile",
  validate(validateProfileUpdate),
  UserController.updateCurrentUserProfile,
);

/**
 * DELETE /api/v1/user/account - Delete user account (soft delete)
 */
router.delete("/account", UserController.deleteCurrentUserAccount);

/**
 * GET /api/v1/user/:id - Get user by ID (public info only)
 */
router.get("/:id", UserController.getUserById);

export default router;
