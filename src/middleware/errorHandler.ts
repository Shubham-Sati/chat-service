/**
 * Error Handling Middleware
 *
 * Centralized error handling for the application.
 * Catches and processes all errors in a consistent manner.
 */

import { Express, Request, Response, NextFunction } from "express";
import logger from "@/common/logger";

/**
 * Custom error class for application-specific errors
 */
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;
  details?: any;

  constructor(
    message: string,
    statusCode: number = 500,
    isOperational: boolean = true,
    details?: any,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Initialize error handling middleware
 *
 * Must be registered LAST in the middleware stack
 * to catch all errors from previous middleware and routes.
 *
 * @param app - Express application instance
 */
export const initializeErrorHandling = (app: Express): void => {
  // 404 Handler - Catch unmatched routes
  app.use("*", (req: Request, res: Response) => {
    logger.warn(`404 - Route not found: ${req.method} ${req.originalUrl}`, {
      ip: req.clientIp,
      userAgent: req.headers["user-agent"],
    });

    res.status(404).json({
      error: {
        code: "ROUTE_NOT_FOUND",
        message: "The requested endpoint does not exist",
        path: req.originalUrl,
        method: req.method,
      },
      timestamp: new Date().toISOString(),
    });
  });

  // Global Error Handler
  app.use(
    (
      err: Error | AppError,
      req: Request,
      res: Response,
      next: NextFunction,
    ) => {
      // Default to 500 server error
      let statusCode = 500;
      let message = "Internal Server Error";
      let code = "INTERNAL_ERROR";
      let details = undefined;

      // Handle known operational errors
      if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
        code = err.name || "APP_ERROR";
        details = err.details;
      }
      // Handle validation errors (from body-parser, etc.)
      else if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Validation Error";
        code = "VALIDATION_ERROR";
        details = err.message;
      }
      // Handle JWT errors (for future auth implementation)
      else if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid token";
        code = "AUTH_ERROR";
      }
      // Handle MongoDB/Database errors (for future use)
      else if (err.name === "MongoError" || err.name === "QueryFailedError") {
        statusCode = 503;
        message = "Database operation failed";
        code = "DATABASE_ERROR";
        // Don't expose database details in production
        if (process.env.NODE_ENV !== "production") {
          details = err.message;
        }
      }

      // Log the error
      if (statusCode >= 500) {
        logger.error(`Error ${statusCode}: ${message}`, {
          error: err.message,
          stack: err.stack,
          path: req.originalUrl,
          method: req.method,
          ip: req.clientIp,
        });
      } else {
        logger.warn(`Error ${statusCode}: ${message}`, {
          error: err.message,
          path: req.originalUrl,
          method: req.method,
        });
      }

      // Send error response
      const errorResponse: any = {
        error: {
          code,
          message,
          statusCode,
        },
        timestamp: new Date().toISOString(),
      };

      // Include details in development mode
      if (process.env.NODE_ENV === "development") {
        errorResponse.error.details = details;
        errorResponse.error.stack = err.stack;
      }

      // Add request ID if available (for tracking)
      if (req.headers["x-request-id"]) {
        errorResponse.requestId = req.headers["x-request-id"];
      }

      res.status(statusCode).json(errorResponse);
    },
  );

  // Handle uncaught exceptions (last resort)
  process.on("uncaughtException", (error: Error) => {
    logger.error("Uncaught Exception:", {
      error: error.message,
      stack: error.stack,
    });

    // Give time to log the error before shutting down
    setTimeout(() => {
      process.exit(1);
    }, 1000);
  });

  // Handle unhandled promise rejections
  process.on("unhandledRejection", (reason: any, promise: Promise<any>) => {
    logger.error("Unhandled Rejection:", {
      reason: reason?.message || reason,
      stack: reason?.stack,
    });

    // Give time to log the error before shutting down
    setTimeout(() => {
      process.exit(1);
    }, 1000);
  });

  logger.info("✓ Error handling initialized successfully");
};

/**
 * Async error wrapper for route handlers
 * Catches async errors and passes them to error handler
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Common HTTP error responses
 */
export const HttpErrors = {
  BadRequest: (message: string = "Bad Request", details?: any) =>
    new AppError(message, 400, true, details),

  Unauthorized: (message: string = "Unauthorized") =>
    new AppError(message, 401, true),

  Forbidden: (message: string = "Forbidden") =>
    new AppError(message, 403, true),

  NotFound: (message: string = "Not Found", details?: any) =>
    new AppError(message, 404, true, details),

  Conflict: (message: string = "Conflict", details?: any) =>
    new AppError(message, 409, true, details),

  UnprocessableEntity: (
    message: string = "Unprocessable Entity",
    details?: any,
  ) => new AppError(message, 422, true, details),

  InternalServer: (message: string = "Internal Server Error") =>
    new AppError(message, 500, false),

  ServiceUnavailable: (message: string = "Service Unavailable") =>
    new AppError(message, 503, false),
};
