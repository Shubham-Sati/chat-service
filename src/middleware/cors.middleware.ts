/**
 * CORS Middleware Configuration
 *
 * Simple CORS setup for cross-origin requests.
 */

import cors from "cors";
import { Express } from "express";
import logger from "@/common/logger";

/**
 * Configure and apply CORS middleware
 *
 * @param app - Express application instance
 */
export const configureCors = (app: Express): void => {
  // Get allowed origins from environment or use defaults
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",").map((origin) => origin.trim())
    : ["http://localhost:3000", "http://localhost:3001"];

  // Simple CORS configuration
  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );

  logger.debug("✓ CORS configured for origins:", allowedOrigins);
};
