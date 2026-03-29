/**
 * Main Middleware Configuration
 *
 * Orchestrates all middleware initialization in the correct order.
 */

import { Express } from "express";
import logger from "@/common/logger";

// Import individual middleware configurators
import { configureHelmet } from "./helmet.middleware";
import { configureCors } from "./cors.middleware";
import {
  configureBodyParser,
  bodyParserErrorHandler,
} from "./bodyParser.middleware";
import { configureRequestIp } from "./requestIp.middleware";
import { requestLogger } from "./requestLogger.middleware";

/**
 * Initialize all application middleware
 *
 * Order matters! The middleware pipeline is:
 * 1. Security (Helmet)
 * 2. CORS
 * 3. Request IP extraction
 * 4. Request logging
 * 5. Body parsing
 *
 * @param app - Express application instance
 */
export const initializeMiddleware = (app: Express): void => {
  // Security headers
  configureHelmet(app);

  // CORS
  configureCors(app);

  // Request IP extraction
  configureRequestIp(app);

  // Request logging (development only)
  if (process.env.NODE_ENV === "development") {
    app.use(requestLogger);
  }

  // Body parsing
  configureBodyParser(app);

  // Body parser error handling
  app.use(bodyParserErrorHandler);

  logger.info("✓ All middleware initialized successfully");
};
