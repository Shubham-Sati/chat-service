/**
 * Health Check Routes
 *
 * Simple health check endpoints for monitoring.
 */

import { Express, Request, Response } from "express";
import { isConnected } from "@/database/connection";

/**
 * Register health check routes
 *
 * @param app - Express application instance
 */
export default function healthRoutes(app: Express): void {
  /**
   * Basic health check
   */
  app.get("/health", (_req: Request, res: Response) => {
    const dbConnected = isConnected();
    const status = dbConnected ? "healthy" : "degraded";
    const statusCode = dbConnected ? 200 : 503;

    res.status(statusCode).json({
      status,
      service: "chat-service",
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      database: {
        connected: dbConnected,
      },
    });
  });

  /**
   * Quick ping check
   */
  app.get("/ping", (_req: Request, res: Response) => {
    res.send("pong");
  });
}
