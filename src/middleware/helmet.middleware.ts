/**
 * Helmet Security Middleware Configuration
 *
 * Simple helmet configuration for basic security headers.
 */

import helmet from "helmet";
import { Express } from "express";
import logger from "@/common/logger";

/**
 * Configure and apply Helmet security middleware
 *
 * @param app - Express application instance
 */
export const configureHelmet = (app: Express): void => {
  const isDevelopment = process.env.NODE_ENV === "development";

  // Basic helmet configuration
  // In development, disable CSP to avoid issues with hot-reload
  app.use(
    helmet({
      contentSecurityPolicy: isDevelopment ? false : undefined,
    }),
  );

  // Initialize App Middlewares
  // helmet() automatically adds a bunch of security-related headers to your responses to protect against common attacks like:
  // XSS (Cross-Site Scripting)
  // Clickjacking
  // MIME sniffing
  // Data injection attacks
  // NOTE: Sometimes CSP can break frontend apps (React/Vite) → you may need to configure

  logger.debug("✓ Helmet security headers configured");
};
