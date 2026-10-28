/**
 * Authentication Routes
 * Defines all authentication-related API endpoints
 * Based on authentication requirements from TODO.md
 */

import { Router } from "express";
import * as AuthController from "@/controllers/auth.controller";
import { authenticate } from "@/middlewares/auth.middleware";
import {
  validate,
  validateRegistration,
  validateLogin,
  validateForgotPassword,
  validatePasswordReset,
} from "@/middlewares/validation.middleware";

const router = Router();

/**
 * Public routes (no authentication required)
 */

// POST /api/v1/auth/register - User registration
router.post(
  "/register",
  validate(validateRegistration),
  AuthController.register,
);

// POST /api/v1/auth/login - User login
router.post("/login", validate(validateLogin), AuthController.login);

// POST /api/v1/auth/refresh - Refresh access token
router.post("/refresh", AuthController.refreshToken);

// POST /api/v1/auth/send-verification - Send email verification
router.post("/send-verification", AuthController.sendVerification);

// POST /api/v1/auth/verify-email - Verify email address
router.post("/verify-email", AuthController.verifyEmail);

// POST /api/v1/auth/forgot-password - Request password reset
router.post(
  "/forgot-password",
  validate(validateForgotPassword),
  AuthController.forgotPassword,
);

// POST /api/v1/auth/reset-password - Reset password with token
router.post(
  "/reset-password",
  validate(validatePasswordReset),
  AuthController.resetPassword,
);

/**
 * Protected routes (authentication required)
 */

// POST /api/v1/auth/logout - Logout user
router.post("/logout", authenticate, AuthController.logout);

export default router;
