/**
 * Password Utility Functions
 * Handles password hashing and validation using bcrypt
 * Based on security requirements from TODO.md
 */

import bcrypt from "bcrypt";

// Configuration from environment
const SALT_ROUNDS = Number(process.env.BCRYPT_ROUNDS) || 10;

/**
 * Validate password strength according to requirements
 * @param password - Plain text password to validate
 * @returns Object with isValid flag and error message if invalid
 */
export const validatePasswordStrength = (
  password: string,
): { isValid: boolean; error?: string } => {
  if (!password) {
    return { isValid: false, error: "Password is required" };
  }

  if (password.length < 5) {
    return {
      isValid: false,
      error: "Password must be at least 5 characters long",
    };
  }

  // Check for at least one number
  if (!/\d/.test(password)) {
    return {
      isValid: false,
      error: "Password must contain at least one number",
    };
  }

  // Check for at least one special character
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return {
      isValid: false,
      error: "Password must contain at least one special character",
    };
  }

  return { isValid: true };
};

/**
 * Hash a password using bcrypt with configured salt rounds
 * @param password - Plain text password to hash
 * @returns Promise<string> - Hashed password
 * @throws Error if password validation fails
 */
export const hashPassword = async (password: string): Promise<string> => {
  const validation = validatePasswordStrength(password);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  return bcrypt.hash(password, SALT_ROUNDS);
};

/**
 * Compare a plain text password with a hashed password
 * @param password - Plain text password to compare
 * @param hash - Hashed password from database
 * @returns Promise<boolean> - True if passwords match, false otherwise
 */
export const comparePassword = async (
  password: string,
  hash: string,
): Promise<boolean> => {
  if (!password || !hash) {
    return false;
  }

  try {
    return await bcrypt.compare(password, hash);
  } catch (error) {
    // Handle bcrypt comparison errors (e.g., invalid hash format)
    return false;
  }
};
