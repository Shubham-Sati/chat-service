import { DataSource } from "typeorm";
import { getTypeORMConfig } from "../config/database";
import logger from "@/common/logger";

/**
 * Singleton Pattern Implementation for Database Connection
 *
 * This module implements a singleton pattern
 *
 * Key principles:
 * 1. Single instance: Only one database connection exists throughout the app lifecycle
 * 2. Lazy initialization: Connection is established only when needed
 * 3. Thread-safe: Prevents multiple initialization attempts
 * 4. Graceful shutdown: Properly closes connections on app termination
 */

// Private variables for singleton pattern
// These ensure only one instance exists
let dataSource: DataSource | null = null;
let isInitialized = false;

// Create the DataSource instance (not yet connected)
// This follows the pattern from zoop-admin-service where configuration is set up first
export const AppDataSource = new DataSource(getTypeORMConfig());

/**
 * Initialize database connection with singleton pattern
 *
 * - Returns existing connection if already initialized
 * - Creates new connection if not exists
 * - Handles connection events for monitoring
 *
 * @returns Promise<DataSource> The initialized database connection
 */
export const initializeDatabase = async (): Promise<DataSource> => {
  // Check if already initialized (singleton pattern guard)
  // This prevents multiple connections being created
  if (isInitialized && dataSource) {
    logger.info("[Database] Using existing connection");
    return dataSource;
  }

  try {
    // Initialize the connection
    dataSource = await AppDataSource.initialize();
    isInitialized = true;

    // Log connection details for monitoring
    const options = dataSource.options as any;
    logger.info("🎖️ Database connected successfully", {
      host: options.host || "unknown",
      database: options.database || "unknown",
      poolSize: options.poolSize || "default",
    });

    // Set up event listeners for connection monitoring
    setupConnectionEventListeners();

    return dataSource;
  } catch (error) {
    // Log and re-throw error for proper error handling upstream
    logger.error("[Database] ❌ Connection failed", { error });
    throw error;
  }
};

/**
 * Setup connection event listeners
 * Monitors database connection health and logs important events
 *
 * Note: TypeORM doesn't expose events like Mongoose does,
 * so we use the underlying PostgreSQL driver when available
 */
const setupConnectionEventListeners = (): void => {
  if (!dataSource) return;

  try {
    // TypeORM with PostgreSQL uses pg driver underneath
    // We can access the underlying pool for monitoring if available
    const driver = dataSource.driver as any;

    if (driver && driver.master) {
      // PostgreSQL specific event handling
      driver.master.on("error", (err: Error) => {
        logger.error("[Database] Connection pool error", {
          error: err.message,
        });
      });

      driver.master.on("connect", (client: any) => {
        logger.debug("[Database] New client connected to pool");
      });

      driver.master.on("remove", (client: any) => {
        logger.debug("[Database] Client removed from pool");
      });
    }
  } catch (error) {
    // If we can't access driver events, that's okay
    // TypeORM will handle connection management internally
    logger.debug("[Database] Driver events not available for monitoring");
  }
};

/**
 * Close database connection gracefully
 *
 * Equivalent to zoop-admin-service's db.disconnect() function
 * Ensures proper cleanup of resources
 *
 * @returns Promise<void>
 */
export const closeDatabase = async (): Promise<void> => {
  // Only close if connection exists and is initialized
  if (!dataSource || !isInitialized) {
    logger.debug("[Database] No active connection to close");
    return;
  }

  try {
    logger.info("[Database] Closing connection...");

    // Destroy the connection and clean up resources
    await dataSource.destroy();

    logger.info("[Database] Connection closed successfully");
  } catch (error) {
    // Log error but don't throw - connection might already be closed
    logger.warn("[Database] Error while closing connection (may already be closed)", { error });
  } finally {
    // Always reset singleton state
    isInitialized = false;
    dataSource = null;
  }
};

/**
 * Get the current database connection
 *
 * This ensures the singleton pattern is enforced
 * Throws error if database is not initialized
 *
 * @returns DataSource The active database connection
 * @throws Error if database is not initialized
 */
export const getDataSource = (): DataSource => {
  if (!dataSource || !isInitialized) {
    throw new Error(
      "Database not initialized. Call initializeDatabase() first.",
    );
  }
  return dataSource;
};

/**
 * Check if database is connected
 *
 * Similar to zoop-admin-service's db.state() function
 * Used for health checks and monitoring
 *
 * @returns boolean True if connected, false otherwise
 */
export const isConnected = (): boolean => {
  return isInitialized && dataSource !== null && dataSource.isInitialized;
};

/**
 * Run operations within a database transaction
 *
 * Provides transaction support for data consistency
 * Similar to transaction handling in billing-payment-service
 *
 * @param operation Function to run within transaction
 * @returns Promise<T> Result of the operation
 */
export const runInTransaction = async <T>(
  operation: (manager: any) => Promise<T>,
): Promise<T> => {
  const ds = getDataSource();

  // TypeORM handles transaction rollback automatically on error
  return ds.transaction(async (manager) => {
    return operation(manager);
  });
};
