/**
 * Redis Configuration and Connection
 * Handles Redis connection for caching, rate limiting, and session management
 */

import Redis from "ioredis";
import logger from "@/common/logger";

/**
 * Redis Configuration
 * Uses environment variables with sensible defaults
 */
export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db: number;
  retryStrategy: (times: number) => number | null;
}

/**
 * Get Redis configuration from environment
 */
export const getRedisConfig = (): RedisConfig => {
  return {
    host: process.env.REDIS_HOST || "localhost",
    port: parseInt(process.env.REDIS_PORT || "6379", 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB || "0", 10),
    retryStrategy: (times: number) => {
      // Reconnect after
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  };
};

/**
 * Redis client singleton instance
 */
let redisClient: Redis | null = null;

/**
 * Initialize Redis connection
 */
export const initializeRedis = async (): Promise<Redis> => {
  if (redisClient) {
    return redisClient;
  }

  const config = getRedisConfig();

  redisClient = new Redis({
    host: config.host,
    port: config.port,
    password: config.password,
    db: config.db,
    retryStrategy: config.retryStrategy,
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    connectTimeout: 10000,
  });

  // Connection event handlers
  redisClient.on("connect", () => {
    logger.info("[Redis] Connecting to Redis server...");
  });

  redisClient.on("ready", () => {
    logger.info("[Redis] ✅ Connected successfully", {
      host: config.host,
      port: config.port,
      db: config.db,
    });
  });

  redisClient.on("error", (error) => {
    logger.error("[Redis] Connection error", { error: error.message });
  });

  redisClient.on("close", () => {
    logger.info("[Redis] Connection closed");
  });

  redisClient.on("reconnecting", (delay: number) => {
    logger.info(`[Redis] Reconnecting in ${delay}ms...`);
  });

  // Test the connection
  try {
    await redisClient.ping();
  } catch (error) {
    logger.error("[Redis] Failed to ping Redis server", { error });
    throw error;
  }

  return redisClient;
};

/**
 * Get Redis client instance
 */
export const getRedisClient = (): Redis => {
  if (!redisClient) {
    throw new Error(
      "Redis client not initialized. Call initializeRedis() first.",
    );
  }
  return redisClient;
};

/**
 * Close Redis connection
 */
export const closeRedis = async (): Promise<void> => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    logger.info("[Redis] Connection closed gracefully");
  }
};

/**
 * Check if Redis is connected
 */
export const isRedisConnected = (): boolean => {
  return redisClient?.status === "ready";
};
