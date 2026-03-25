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
import requestIp from "request-ip";
import { Server as NetServer } from "net";
import logger from "./common/logger";

export default class App {
  private httpServer: Express = express();

  constructor() {
    // Initialize App Middlewares (same pattern as zoop-admin-service)
    this.httpServer.use(helmet());
    
    this.httpServer.use(cors());
    this.httpServer.use(requestIp.mw());
    this.httpServer.use(
      bodyParser.urlencoded({ limit: "70mb", extended: true })
    );
    this.httpServer.use(bodyParser.json({ limit: "70mb" }));

    // Default route (same as zoop-admin-service)
    this.httpServer.get("/", (req: Request, res: Response) => {
      res.send("Up");
    });

    // Health check route for basic monitoring
    this.httpServer.get("/health", (req: Request, res: Response) => {
      res.json({
        status: "healthy",
        service: "chat-service",
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
      });
    });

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
   * Same signature as zoop-admin-service
   */
  start(port: number): Promise<NetServer> {
    return new Promise((resolve, reject) => {
      const server = this.httpServer.listen(port, () => {
        logger.info(`Chat service started on port ${port}`, {
          port: port,
        });
        resolve(server);
      });
      
      server.on("close", () => {
        logger.info("Chat service shutting down");
        process.exit();
      });
    });
  }
}