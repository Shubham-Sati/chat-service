/**
 * Validation Middleware
 * Handles input validation and sanitization using express-validator
 * Based on security requirements from TODO.md
 */

import { Request, Response, NextFunction } from "express";
import { body, validationResult, ValidationChain } from "express-validator";
import { ValidationError } from "@/common/chatResponses";
import { ErrorCodes } from "@/common/chatResponses/errorCodes";

/**
 * Process validation errors and return formatted response
 */
export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const validationError = new ValidationError(
      "Invalid input data",
      ErrorCodes.VALIDATION.INVALID_INPUT,
      errors.array().map((err) => ({
        field: err.type === "field" ? err.path : undefined,
        message: err.msg,
      })),
    );
    return validationError.send(res);
  }

  next();
};

/**
 * Registration validation rules
 */
export const validateRegistration: ValidationChain[] = [
  body("email")
    .trim()
    .custom((value) => {
      // Check each validation rule in order and return first failure
      if (!value || value.length === 0) {
        throw new Error("Email is required");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        throw new Error("Please provide a valid email address");
      }
      if (value.length > 40) {
        throw new Error("Email must not exceed 40 characters");
      }
      return true;
    }),

  body("username")
    .trim()
    .custom((value) => {
      // Check each validation rule in order and return first failure
      if (!value || value.length === 0) {
        throw new Error("Username is required");
      }
      if (value.length < 3 || value.length > 15) {
        throw new Error("Username must be between 3 and 15 characters");
      }
      if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
        throw new Error(
          "Username can only contain letters, numbers, hyphens (-) and underscores (_)",
        );
      }
      return true;
    }),

  body("password")
    .trim()
    .custom((value) => {
      // Check each validation rule in order and return first failure
      if (!value || value.length === 0) {
        throw new Error("Password is required");
      }
      if (value.length < 5) {
        throw new Error("Password must be at least 5 characters long");
      }
      if (!/\d/.test(value)) {
        throw new Error("Password must contain at least one number");
      }
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
        throw new Error("Password must contain at least one special character");
      }
      return true;
    }),

  body("full_name")
    .optional()
    .trim()
    .isLength({ min: 1, max: 40 })
    .withMessage("Full name must be between 1 and 40 characters"),
];

/**
 * Login validation rules
 */
export const validateLogin: ValidationChain[] = [
  body("email")
    .trim()
    .custom((value) => {
      // Check each validation rule in order and return first failure
      if (!value || value.length === 0) {
        throw new Error("Email is required");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        throw new Error("Please provide a valid email address");
      }
      if (value.length > 40) {
        throw new Error("Email must not exceed 40 characters");
      }
      return true;
    }),

  body("password")
    .trim()
    .custom((value) => {
      // Check each validation rule in order and return first failure
      if (!value || value.length === 0) {
        throw new Error("Password is required");
      }
      if (value.length < 5) {
        throw new Error("Password must be at least 5 characters long");
      }
      if (!/\d/.test(value)) {
        throw new Error("Password must contain at least one number");
      }
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
        throw new Error("Password must contain at least one special character");
      }
      return true;
    }),
];

/**
 * Email validation for password reset
 */
export const validateEmail: ValidationChain[] = [
  body("email")
    .trim()
    .custom((value) => {
      // Check each validation rule in order and return first failure
      if (!value || value.length === 0) {
        throw new Error("Email is required");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        throw new Error("Please provide a valid email address");
      }
      if (value.length > 40) {
        throw new Error("Email must not exceed 40 characters");
      }
      return true;
    }),
];

/**
 * Profile update validation
 */
export const validateProfileUpdate: ValidationChain[] = [
  body("full_name")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Full name must be between 1 and 100 characters"),

  body("avatar_url")
    .optional()
    .trim()
    .isURL()
    .withMessage("Please provide a valid URL for avatar"),

  body("metadata")
    .optional()
    .isObject()
    .withMessage("Metadata must be a valid JSON object"),
];

/**
 * Forgot password validation
 */
export const validateForgotPassword: ValidationChain[] = [
  body("email")
    .trim()
    .custom((value) => {
      if (!value || value.length === 0) {
        throw new Error("Email is required");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        throw new Error("Please provide a valid email address");
      }
      return true;
    }),
];

/**
 * Password reset validation
 */
export const validatePasswordReset: ValidationChain[] = [
  body("token").trim().notEmpty().withMessage("Reset token is required"),

  body("newPassword")
    .trim()
    .custom((value) => {
      if (!value || value.length === 0) {
        throw new Error("New password is required");
      }
      if (value.length < 5) {
        throw new Error("Password must be at least 5 characters long");
      }
      if (!/\d/.test(value)) {
        throw new Error("Password must contain at least one number");
      }
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
        throw new Error("Password must contain at least one special character");
      }
      return true;
    }),
];

// TODO: check all thing below this

/**
 * Password change validation
 */
export const validatePasswordChange: ValidationChain[] = [
  body("old_password").notEmpty().withMessage("Current password is required"),

  body("new_password")
    .isLength({ min: 5 })
    .withMessage("New password must be at least 5 characters long")
    .matches(/\d/)
    .withMessage("New password must contain at least one number")
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage("New password must contain at least one special character")
    .custom((value, { req }) => value !== req.body.old_password)
    .withMessage("New password must be different from current password"),
];

/**
 * Combined validation middleware generator
 * Use this to combine validation rules with error handling
 */
export const validate = (validations: ValidationChain[]) => {
  return [...validations, handleValidationErrors];
};
