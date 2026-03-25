/**
 * Logging utility for chat-service
 * Based on zoop-admin-service logging patterns
 *
 * This provides structured logging throughout the application
 * with consistent formatting and different log levels.
 */

import config from "../../config";

/**
 * Log levels in order of priority
 * - error: Critical errors that need immediate attention
 * - warn: Warning conditions that should be monitored
 * - info: General information about application flow
 * - debug: Detailed information for debugging purposes
 */
type LogLevel = "error" | "warn" | "info" | "debug";

/**
 * Log entry structure for consistency
 */
interface LogEntry {
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
  data?: any;
  error?: Error;
}

/**
 * Simple console logger implementation
 * In production, this would be replaced with a proper logging service
 * like Winston, but for learning purposes, console logging is sufficient
 */
class Logger {
  private serviceName: string;
  private logLevel: LogLevel;

  constructor(serviceName: string, logLevel: LogLevel = "info") {
    this.serviceName = serviceName;
    this.logLevel = logLevel;
  }

  /**
   * Determines if a log level should be output based on current log level setting
   */
  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ["error", "warn", "info", "debug"];
    const currentLevelIndex = levels.indexOf(this.logLevel);
    const messageLevelIndex = levels.indexOf(level);

    // Only log if message level is equal or higher priority than current level
    return messageLevelIndex <= currentLevelIndex;
  }

  /**
   * Creates a structured log entry
   */
  private createLogEntry(
    level: LogLevel,
    message: string,
    data?: any,
    error?: Error,
  ): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      service: this.serviceName,
      message,
      data,
      error,
    };
  }

  /**
   * Formats and outputs log entry to console
   */
  private output(logEntry: LogEntry): void {
    if (!this.shouldLog(logEntry.level)) {
      return;
    }

    const { timestamp, level, service, message, data, error } = logEntry;

    // Color coding for different log levels (works in most terminals)
    const colors = {
      error: "\x1b[31m", // Red
      warn: "\x1b[33m", // Yellow
      info: "\x1b[36m", // Cyan
      debug: "\x1b[37m", // White
      reset: "\x1b[0m", // Reset
    };

    // Format: [timestamp] [LEVEL] [service] message
    let output = `[${timestamp}] [${colors[level]}${level.toUpperCase()}${colors.reset}] [${service}] ${message}`;

    // Add data if present
    if (data) {
      output += `\nData: ${JSON.stringify(data, null, 2)}`;
    }

    // Add error details if present
    if (error) {
      output += `\nError: ${error.message}\nStack: ${error.stack}`;
    }

    console.log(output);
  }

  // === Public logging methods ===

  /**
   * Log error messages - highest priority
   * Use for: Critical failures, exceptions, system errors
   */
  error(message: string, data?: any, error?: Error): void {
    this.output(this.createLogEntry("error", message, data, error));
  }

  /**
   * Log warning messages
   * Use for: Potential issues, deprecation warnings, recoverable errors
   */
  warn(message: string, data?: any): void {
    this.output(this.createLogEntry("warn", message, data));
  }

  /**
   * Log informational messages - default level
   * Use for: Application flow, important events, user actions
   */
  info(message: string, data?: any): void {
    this.output(this.createLogEntry("info", message, data));
  }

  /**
   * Log debug messages - lowest priority
   * Use for: Detailed execution flow, variable values, troubleshooting
   */
  debug(message: string, data?: any): void {
    this.output(this.createLogEntry("debug", message, data));
  }
}

// Create and export a singleton logger instance
// This ensures consistent logging configuration across the application
const logger = new Logger(
  config.logging.service,
  config.logging.level as LogLevel,
);

export default logger;
