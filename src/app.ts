/**
 * Main Application class for chat-service
 *
 * This class sets up the Express server
 */

import express, { Express, Request, Response } from "express";
import bodyParser from "body-parser";
import helmet from "helmet";
import cors from "cors";
import requestIp from "request-ip";
import { Server as NetServer } from "net";
import logger from "./common/logger/index";

export default class App {
  private httpServer: Express = express();

  constructor() {
    // Initialize App Middlewares

    // It automatically adds a bunch of security-related headers to your responses to protect against common attacks like:
    // XSS (Cross-Site Scripting)
    // Clickjacking
    // MIME sniffing
    // Data injection attacks

    // NOTE: Sometimes CSP can break frontend apps (React/Vite) → you may need to configure it as below commented line
    this.httpServer.use(helmet());

    // const isDev = process.env.NODE_ENV !== "production";
    // this.httpServer.use(
    //   helmet({
    //     contentSecurityPolicy: isDev
    //       ? false
    //       : {
    //           directives: {
    //             defaultSrc: ["'self'"],
    //             scriptSrc: ["'self'", "'unsafe-inline'"],
    //             styleSrc: ["'self'", "'unsafe-inline'", "https:"],
    //             imgSrc: ["'self'", "data:", "https:"],
    //             connectSrc: ["'self'", "https://api.yourdomain.com"],
    //             fontSrc: ["'self'", "https:", "data:"],
    //             objectSrc: ["'none'"],
    //           },
    //         },
    //   }),
    // );

    this.httpServer.use(cors());
    this.httpServer.use(requestIp.mw());
    this.httpServer.use(
      bodyParser.urlencoded({ limit: "70mb", extended: true }),
    );
    this.httpServer.use(bodyParser.json({ limit: "70mb" }));

    // Default route
    this.httpServer.get("/", (req: Request, res: Response) => {
      const clientIp = req.clientIp;
      logger.info(`Your service is UP`, { clientIP: clientIp });

      res.send("Up");
    });

    // Health check route for basic monitoring
    this.httpServer.get("/health", (req: Request, res: Response) => {
      const uptimeSeconds = process.uptime();
      const uptimeMinutes = Math.floor(uptimeSeconds / 60);

      res.json({
        status: "healthy",
        service: "chat-service",
        timestamp: new Date().toISOString(),
        uptime: uptimeMinutes,
      });
    });

    // Handle 404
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
   */
  start(port: number): Promise<NetServer> {
    return new Promise((resolve, reject) => {
      const server = this.httpServer.listen(port, () => {
        logger.info(`🚀 Chat service started on port ${port}`, {
          port: port,
        });
        resolve(server);
      });

      server.on("close", (e: any) => {
        logger.info("🔻 Chat service shutting down", { data: e });
        process.exit();
      });
    });
  }
}
