/**
 * Configuration management for chat-service
 * Based on zoop-admin-service/src/config.ts pattern
 * 
 * This file centralizes all environment variables and configuration settings
 * making them type-safe and easily manageable across the application.
 */

import * as dotenv from "dotenv";

// Load environment variables from .env file
// This must be called before accessing process.env variables
dotenv.config();

/**
 * Application configuration object
 * Contains all settings needed to run the chat service
 */
const appConfig = {
  // === Server Configuration ===
  // Environment: development, staging, production
  nodeEnv: process.env.NODE_ENV || "development",
  
  // Server port - defaults to 3000 if not specified
  port: parseInt(process.env.PORT || "3000"),

  // === Database Configuration ===
  // PostgreSQL connection settings
  database: {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    name: process.env.DB_NAME || "postgres", 
    username: process.env.DB_USERNAME || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    sslMode: process.env.DB_SSLMODE || "disable",
    
    // Connection pool settings for performance
    maxOpenConns: parseInt(process.env.DB_MAX_OPEN_CONNS || "100"),
    maxIdleConns: parseInt(process.env.DB_MAX_IDLE_CONNS || "10"),
  },

  // === Logging Configuration ===
  logging: {
    level: process.env.LOG_LEVEL || "info",
    service: "chat-service",
    version: "v1",
    env: process.env.NODE_ENV || "development",
  },
};

export default appConfig;