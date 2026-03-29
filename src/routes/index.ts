/**
 * Routes Configuration
 *
 * Central location for all application routes.
 * Routes are organized by feature/domain for better maintainability.
 */

import { Express, Request, Response } from "express";
import logger from "@/common/logger";
import { isConnected } from "@/database/connection";
import healthRoutes from "./health.routes";
import { apiRouter } from "./api";

/**
 * Initialize all application routes
 *
 * Routes are registered in order of specificity:
 * 1. Health check routes (always available)
 * 2. API routes (feature-specific)
 * 3. Default/fallback routes
 *
 * @param app - Express application instance
 */
export const initializeRoutes = (app: Express): void => {
  // Health Check Routes
  healthRoutes(app);

  // API Routes (will be used for future features)
  app.use("/api", apiRouter);

  // Default Route
  app.get("/", (_req: Request, res: Response) => {
    res.json({
      service: "chat-service",
      status: "operational",
      version: process.env.npm_package_version || "1.0.0",
      environment: process.env.NODE_ENV || "development",
      message: "Welcome to Chat Service API",
      health: "/health",
    });
  });

  logger.info("✓ All routes initialized successfully");
};
