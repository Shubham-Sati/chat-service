/**
 * Main Application class for chat-service
 * Based on zoop-admin-service/src/app.ts pattern
 *
 * This class sets up the Express server following clean architecture principles
 * with proper separation of concerns for middleware, routes, and error handling.
 */

import express, { Express } from "express";
import { Server as NetServer } from "net";
import logger from "@/common/logger";
import { initializeDatabase, closeDatabase } from "@/database/connection";
import { initializeMiddleware } from "@/middleware";
import { initializeRoutes } from "@/routes";
import { initializeErrorHandling } from "@/middleware/errorHandler";

export default class App {
  private httpServer: Express = express();

  constructor() {
    logger.info("Initializing Chat Service Application...");

    // Initialize components in the correct order
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();

    logger.info("🎖️ Application initialized successfully");
  }

  /**
   * Initialize all middleware
   * Security, parsing, logging, etc.
   */
  private initializeMiddleware(): void {
    initializeMiddleware(this.httpServer);
  }

  /**
   * Initialize all routes
   * Health checks, API endpoints, etc.
   */
  private initializeRoutes(): void {
    initializeRoutes(this.httpServer);
  }

  /**
   * Initialize error handling
   * Must be called LAST to catch all errors
   */
  private initializeErrorHandling(): void {
    initializeErrorHandling(this.httpServer);
  }

  /**
   * Starts the Express HTTP server
   *
   * 1. Initialize database connection first
   * 2. Start HTTP server only after database is ready
   * 3. Setup graceful shutdown handlers
   */
  async start(port: number): Promise<NetServer> {
    try {
      // Initialize database connection before starting server
      await initializeDatabase();
    } catch (error) {
      // If database connection fails, don't start the server
      // This prevents the app from running without database
      logger.error("❌ Failed to connect to database", { error });
      throw error;
    }

    return new Promise((resolve, reject) => {
      try {
        // Start the HTTP server after database is connected
        const server = this.httpServer.listen(port, () => {
          logger.info(`🎖️ Chat service started successfully`, {
            port,
            environment: process.env.NODE_ENV || "development",
            nodeVersion: process.version,
            pid: process.pid,
          });

          // logger.info("📡 Server endpoints:", {
          //   health: `http://localhost:${port}/health`,
          // api: `http://localhost:${port}/api`,
          // docs: `http://localhost:${port}/api/docs`,
          // });

          resolve(server);
        });

        // Handle server errors
        server.on("error", (error: any) => {
          if (error.syscall !== "listen") {
            throw error;
          }

          const bind =
            typeof port === "string" ? `Pipe ${port}` : `Port ${port}`;

          // Handle specific listen errors with friendly messages
          switch (error.code) {
            case "EACCES":
              logger.error(`${bind} requires elevated privileges`);
              process.exit(1);
              break;
            case "EADDRINUSE":
              logger.error(`${bind} is already in use`);
              process.exit(1);
              break;
            default:
              throw error;
          }
        });

        // Handle server close event
        server.on("close", () => {
          logger.info("🛬 Server closing initiated");
        });

        // Setup graceful shutdown handlers
        this.setupGracefulShutdown(server);
      } catch (error) {
        logger.error("Failed to start server", { error });
        reject(error);
      }
    });
  }

  /**
   * Setup graceful shutdown handlers
   * Ensures proper cleanup of resources on exit
   */
  private setupGracefulShutdown(server: NetServer): void {
    const gracefulShutdown = async (signal: string) => {
      logger.info(`⚠️  Received ${signal}, starting graceful shutdown...`);

      // Stop accepting new connections
      server.close(async () => {
        logger.info("✅ Server closed for new connections");

        // Cleanup resources
        await this.cleanup();

        logger.info("✅ Graceful shutdown complete.");
        logger.info("👋 Server closed successfully");
        process.exit(0);
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        logger.error(
          "❌ Could not close connections in time, forcefully shutting down",
        );
        process.exit(1);
      }, 30000);
    };

    // Listen for termination signals
    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  }

  /**
   * Cleanup resources before shutdown
   * Close database connections, clear caches, etc.
   */
  private async cleanup(): Promise<void> {
    logger.info("Cleaning up resources...");

    // Close database connection
    await closeDatabase();

    // Future cleanup tasks can be added here:
    // - Close Redis connections
    // - Flush caches
    // - Save state
    // - Close WebSocket connections

    logger.info("✓ Cleanup complete");
  }

  /**
   * Get the Express application instance
   * Useful for testing or extending the app
   */
  public getApp(): Express {
    return this.httpServer;
  }
}
