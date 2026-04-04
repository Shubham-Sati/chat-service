/**
 * Main Application class for chat-service
 * Based on zoop-admin-service/src/app.ts pattern
 *
 * This class sets up the Express server following the exact same pattern
 * as the reference zoop-admin-service implementation.
 */

import express, { Express, Request, Response } from "express";
import bodyParser from "body-parser";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import requestIp from "request-ip";
import { Server as NetServer } from "net";
import logger from "@/common/logger";
import {
  initializeDatabase,
  closeDatabase,
  isConnected,
} from "@/db/connection";
import { initializeRedis, closeRedis, isRedisConnected } from "@/config/redis";
import routes from "@/routes";
import { requestLogger } from "@/common/middleware/requestLogger.middleware";

export default class App {
  private httpServer: Express = express();

  constructor() {
    // Initialize App Middlewares
    // helmet() automatically adds a bunch of security-related headers to your responses to protect against common attacks like:
    // XSS (Cross-Site Scripting)
    // Clickjacking
    // MIME sniffing
    // Data injection attacks
    // NOTE: Sometimes CSP can break frontend apps (React/Vite) → you may need to configure it as below commented line
    this.httpServer.use(helmet());

    this.httpServer.use(cors());
    this.httpServer.use(cookieParser());
    this.httpServer.use(requestIp.mw());
    this.httpServer.use(
      bodyParser.urlencoded({ limit: "70mb", extended: true }),
    );
    this.httpServer.use(bodyParser.json({ limit: "70mb" }));

    // API request logging middleware
    this.httpServer.use(requestLogger);

    // Default route (same as zoop-admin-service)
    this.httpServer.get("/", (req: Request, res: Response) => {
      res.send("Up");
    });

    // Health check route for basic monitoring
    this.httpServer.get("/health", (req: Request, res: Response) => {
      const uptimeMinutes = Math.floor(process.uptime() / 60);
      res.json({
        status: "healthy",
        service: "chat-service",
        timestamp: new Date().toISOString(),
        uptime: uptimeMinutes,
        database: {
          connected: isConnected(),
        },
        redis: {
          connected: isRedisConnected(),
        },
      });
    });

    // Mount API routes
    this.httpServer.use(routes);

    // Handle 404 (same pattern as zoop-admin-service)
    this.httpServer.use("*", (req: Request, res: Response) => {
      res.status(404).send({
        err: "That's a bad endpoint!",
        data: null,
      });
    });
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
      logger.info(`🏅 Database connection established`);

      // Initialize Redis connection
      try {
        await initializeRedis();
        logger.info(`🏅 Redis connection established`);
      } catch (redisError) {
        logger.warn(
          "⚠️ Redis connection failed - some features may be unavailable",
          {
            error: (redisError as Error).message,
          },
        );
        // Continue without Redis
      }
    } catch (error) {
      // If database connection fails, don't start the server
      // This prevents the app from running without database
      logger.error("❌ Failed to connect to database", { error });
      throw error;
    }

    return new Promise((resolve, reject) => {
      // Start the HTTP server after database is connected
      const server = this.httpServer.listen(port, () => {
        logger.info(`🏅 Chat service started on port ${port}`);
        resolve(server);
      });

      // Handle server close event
      server.on("close", async (e: any) => {
        logger.info("🔻 Chat service shutting down", { data: e });

        // Close database and Redis connections before exit
        await closeDatabase();
        await closeRedis();
        process.exit();
      });

      // Graceful shutdown on SIGINT (Ctrl+C)
      // This pattern ensures database connections are properly closed
      process.on("SIGINT", async () => {
        logger.info("Received SIGINT, shutting down gracefully");
        await closeDatabase();
        await closeRedis();
        server.close();
      });

      // Graceful shutdown on SIGTERM (kill command)
      // Important for container environments like Docker/K8s
      process.on("SIGTERM", async () => {
        logger.info("Received SIGTERM, shutting down gracefully");
        await closeDatabase();
        await closeRedis();
        server.close();
      });
    });
  }
}
