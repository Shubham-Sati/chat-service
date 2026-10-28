/**
 * Token Generation Utility
 * Generates access and refresh token pairs for users
 */

import { generateTokenPair } from "./jwtUtils";
import { User } from "@/entities/User";

/**
 * Generate tokens for a user
 * @param user - User entity
 * @returns Object containing access and refresh tokens
 */
export const generateTokens = (user: User) => {
  return generateTokenPair(user);
};
