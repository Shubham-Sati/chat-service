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
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .isLength({ max: 40 })
    .withMessage("Email must not exceed 40 characters"),

  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username is required")
    .isLength({ min: 3, max: 15 })
    .withMessage("Username must be between 3 and 15 characters")
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage(
      "Username can only contain letters, numbers, hyphens (-) and underscores (_)",
    ),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 5 })
    .withMessage("Password must be at least 5 characters long")
    .matches(/\d/)
    .withMessage("Password must contain at least one number")
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage("Password must contain at least one special character"),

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
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .isLength({ max: 40 })
    .withMessage("Email must not exceed 40 characters"),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 5 })
    .withMessage("Password must be at least 5 characters long")
    .matches(/\d/)
    .withMessage("Password must contain at least one number")
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage("Password must contain at least one special character"),
];

/**
 * Email validation for password reset
 */
export const validateEmail: ValidationChain[] = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .isLength({ max: 40 })
    .withMessage("Email must not exceed 40 characters"),
];

/**
 * Password reset validation
 */
export const validatePasswordReset: ValidationChain[] = [
  body("token")
    .trim()
    .notEmpty()
    .withMessage("Reset token is required")
    .isLength({ min: 20 })
    .withMessage("Invalid reset token"),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 5 })
    .withMessage("Password must be at least 5 characters long")
    .matches(/\d/)
    .withMessage("Password must contain at least one number")
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage("Password must contain at least one special character"),
];

// TODO: need to check all the validation below

/**
 * Profile update validation
 */
export const validateProfileUpdate: ValidationChain[] = [
  body("full_name")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Full name must be between 1 and 100 characters")
    .escape(),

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
 * Sanitize and validate request body
 * Generic middleware for basic sanitization
 */
export const sanitizeInput = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  // Remove any fields that shouldn't be set by users
  const protectedFields = [
    "user_id",
    "user_pid",
    "is_active",
    "is_deleted",
    "created_at",
    "updated_at",
    "last_seen_at",
  ];

  protectedFields.forEach((field) => {
    delete req.body[field];
  });

  next();
};

/**
 * Combined validation middleware generator
 * Use this to combine validation rules with error handling
 */
export const validate = (validations: ValidationChain[]) => {
  return [sanitizeInput, ...validations, handleValidationErrors];
};
