/**
 * Request IP Middleware Configuration
 *
 * Simple IP extraction for logging purposes.
 */

import requestIp from "request-ip";
import { Express } from "express";
import logger from "@/common/logger";

/**
 * Configure and apply request IP middleware
 *
 * @param app - Express application instance
 */
export const configureRequestIp = (app: Express): void => {
  // Use request-ip middleware to extract client IP
  app.use(requestIp.mw());

  logger.debug("✓ Request IP middleware configured");
};
