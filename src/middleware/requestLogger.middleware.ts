/**
 * Request Logger Middleware
 *
 * Simple request logging for development.
 */

import { Request, Response, NextFunction } from "express";
import logger from "@/common/logger";

/**
 * Simple request logger middleware
 * Logs incoming requests in development mode
 */
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  // Log the request
  logger.debug(`${req.method} ${req.path}`, {
    ip: (req as any).clientIp,
    query: req.query,
  });

  // Track response time
  const startTime = Date.now();

  // Log response when finished
  res.on("finish", () => {
    const duration = Date.now() - startTime;

    // Log based on status code
    if (res.statusCode >= 400) {
      logger.warn(
        `${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`,
      );
    } else {
      logger.debug(
        `${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`,
      );
    }
  });

  next();
};
