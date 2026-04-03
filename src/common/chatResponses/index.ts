/**
 * Chat Service Response Handler
 * Centralized response formatting for all API responses
 * Based on billing-payment-service's zooperrors pattern
 */

import { Response } from "express";
import logger from "@/common/logger";

/**
 * Standard response structure
 */
export interface IResponse<T = any> {
  success: boolean;
  statusCode: number;
  message?: string;
  data?: T;
  error?: IErrorDetails;
  metadata?: IMetadata;
}

/**
 * Error details structure
 */
export interface IErrorDetails {
  code: string;
  message: string;
  details?: any[];
  stack?: string;
}

/**
 * Response metadata
 */
export interface IMetadata {
  timestamp?: string;
  requestId?: string;
  version?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Base response class
 */
abstract class BaseResponse {
  protected success: boolean;
  protected statusCode: number;
  protected message?: string;
  protected data?: any;
  protected error?: IErrorDetails;
  protected metadata?: IMetadata;

  constructor(statusCode: number, success: boolean) {
    this.statusCode = statusCode;
    this.success = success;
    this.metadata = {
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Send response to client
   */
  send(res: Response): Response {
    const response: IResponse = {
      success: this.success,
      statusCode: this.statusCode,
    };

    if (this.message) response.message = this.message;
    if (this.data) response.data = this.data;
    if (this.error) response.error = this.error;
    if (this.metadata) response.metadata = this.metadata;

    // Log response (debug level for success, error level for failures)
    if (this.success) {
      logger.debug("[Response] Success response", {
        statusCode: this.statusCode,
        message: this.message,
      });
    } else {
      logger.error("[Response] Error response", {
        statusCode: this.statusCode,
        error: this.error,
      });
    }

    return res.status(this.statusCode).json(response);
  }
}

/**
 * Success Responses (2xx)
 */

// 200 OK - Standard success response
export class OkResponse<T = any> extends BaseResponse {
  constructor(data?: T, message: string = "Success") {
    super(200, true);
    this.data = data;
    this.message = message;
  }
}

// 201 Created - Resource created successfully
export class CreatedResponse<T = any> extends BaseResponse {
  constructor(data?: T, message: string = "Resource created successfully") {
    super(201, true);
    this.data = data;
    this.message = message;
  }
}

// 202 Accepted - Request accepted for processing
export class AcceptedResponse<T = any> extends BaseResponse {
  constructor(data?: T, message: string = "Request accepted") {
    super(202, true);
    this.data = data;
    this.message = message;
  }
}

// 204 No Content - Success with no response body
export class NoContentResponse extends BaseResponse {
  constructor(message: string = "No content") {
    super(204, true);
    this.message = message;
  }
}

/**
 * Client Error Responses (4xx)
 */

// 400 Bad Request - Invalid request data
export class BadRequestError extends BaseResponse {
  constructor(
    message: string = "Bad request",
    code: string = "BAD_REQUEST",
    details?: any[],
  ) {
    super(400, false);
    this.error = {
      code,
      message,
      details,
    };
  }
}

// 401 Unauthorized - Authentication required
export class UnauthorizedError extends BaseResponse {
  constructor(
    message: string = "Unauthorized",
    code: string = "UNAUTHORIZED",
  ) {
    super(401, false);
    this.error = {
      code,
      message,
    };
  }
}

// 403 Forbidden - Access denied
export class ForbiddenError extends BaseResponse {
  constructor(
    message: string = "Forbidden",
    code: string = "FORBIDDEN",
  ) {
    super(403, false);
    this.error = {
      code,
      message,
    };
  }
}

// 404 Not Found - Resource not found
export class NotFoundError extends BaseResponse {
  constructor(
    message: string = "Resource not found",
    code: string = "NOT_FOUND",
  ) {
    super(404, false);
    this.error = {
      code,
      message,
    };
  }
}

// 409 Conflict - Resource conflict
export class ConflictError extends BaseResponse {
  constructor(
    message: string = "Resource conflict",
    code: string = "CONFLICT",
  ) {
    super(409, false);
    this.error = {
      code,
      message,
    };
  }
}

// 422 Unprocessable Entity - Validation error
export class ValidationError extends BaseResponse {
  constructor(
    message: string = "Validation failed",
    code: string = "VALIDATION_ERROR",
    details?: any[],
  ) {
    super(422, false);
    this.error = {
      code,
      message,
      details,
    };
  }
}

// 429 Too Many Requests - Rate limit exceeded
export class TooManyRequestsError extends BaseResponse {
  constructor(
    message: string = "Too many requests",
    code: string = "RATE_LIMIT_EXCEEDED",
  ) {
    super(429, false);
    this.error = {
      code,
      message,
    };
  }
}

/**
 * Server Error Responses (5xx)
 */

// 500 Internal Server Error - Generic server error
export class InternalServerError extends BaseResponse {
  constructor(
    message: string = "Internal server error",
    code: string = "INTERNAL_ERROR",
    stack?: string,
  ) {
    super(500, false);
    this.error = {
      code,
      message,
    };

    // Only include stack in development
    if (process.env.NODE_ENV === "development" && stack) {
      this.error.stack = stack;
    }
  }
}

// 502 Bad Gateway - Upstream service error
export class BadGatewayError extends BaseResponse {
  constructor(
    message: string = "Bad gateway",
    code: string = "BAD_GATEWAY",
  ) {
    super(502, false);
    this.error = {
      code,
      message,
    };
  }
}

// 503 Service Unavailable - Service temporarily unavailable
export class ServiceUnavailableError extends BaseResponse {
  constructor(
    message: string = "Service unavailable",
    code: string = "SERVICE_UNAVAILABLE",
  ) {
    super(503, false);
    this.error = {
      code,
      message,
    };
  }
}

/**
 * Authentication specific errors
 */

// Invalid credentials error
export class InvalidCredentialsError extends UnauthorizedError {
  constructor() {
    super("Invalid email or password", "INVALID_CREDENTIALS");
  }
}

// Token expired error
export class TokenExpiredError extends UnauthorizedError {
  constructor(tokenType: "access" | "refresh" = "access") {
    super(
      `${tokenType.charAt(0).toUpperCase() + tokenType.slice(1)} token has expired`,
      `${tokenType.toUpperCase()}_TOKEN_EXPIRED`,
    );
  }
}

// Invalid token error
export class InvalidTokenError extends UnauthorizedError {
  constructor(tokenType: "access" | "refresh" = "access") {
    super(
      `Invalid ${tokenType} token`,
      `INVALID_${tokenType.toUpperCase()}_TOKEN`,
    );
  }
}

// Account locked error
export class AccountLockedError extends ForbiddenError {
  constructor(lockoutDuration: string = "15 minutes") {
    super(
      `Account is locked due to multiple failed login attempts. Please try again after ${lockoutDuration}`,
      "ACCOUNT_LOCKED",
    );
  }
}

// Email already exists error
export class EmailExistsError extends ConflictError {
  constructor() {
    super("Email address is already registered", "EMAIL_EXISTS");
  }
}

// Username already exists error
export class UsernameExistsError extends ConflictError {
  constructor() {
    super("Username is already taken", "USERNAME_EXISTS");
  }
}

/**
 * Utility functions for common responses
 */

// Success response helper
export const sendSuccess = <T = any>(
  res: Response,
  data?: T,
  message: string = "Success",
  statusCode: number = 200,
) => {
  const response = new OkResponse(data, message);
  response["statusCode"] = statusCode;
  return response.send(res);
};

// Error response helper
export const sendError = (
  res: Response,
  error: Error | BaseResponse,
  statusCode: number = 500,
) => {
  // If it's already a BaseResponse, just send it
  if (error instanceof BaseResponse) {
    return error.send(res);
  }

  // Otherwise, create an InternalServerError
  const response = new InternalServerError(
    error.message || "An unexpected error occurred",
    "INTERNAL_ERROR",
    error.stack,
  );
  return response.send(res);
};

// Paginated response helper
export const sendPaginatedResponse = <T = any>(
  res: Response,
  data: T[],
  page: number,
  limit: number,
  total: number,
  message: string = "Success",
) => {
  const response = new OkResponse(data, message);
  response["metadata"] = {
    ...response["metadata"],
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
  return response.send(res);
};