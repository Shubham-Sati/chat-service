/**
 * Body Parser Middleware Configuration
 *
 * Simple configuration for parsing JSON and URL-encoded request bodies.
 */

import bodyParser from "body-parser";
import { Express } from "express";
import logger from "@/common/logger";

/**
 * Configure and apply body parser middleware
 *
 * @param app - Express application instance
 */
export const configureBodyParser = (app: Express): void => {
  const limit = process.env.BODY_LIMIT || "10mb";

  // Parse JSON bodies
  app.use(
    bodyParser.json({
      limit,
      strict: true,
    }),
  );

  // Parse URL-encoded bodies (HTML forms)
  app.use(
    bodyParser.urlencoded({
      limit,
      extended: true,
    }),
  );

  logger.debug("✓ Body parser configured", {
    limit,
  });
};

/**
 * Simple body parser error handler
 */
export const bodyParserErrorHandler = (
  err: any,
  req: any,
  res: any,
  next: any,
): void => {
  if (err.type === "entity.parse.failed") {
    logger.warn("Body parsing failed", {
      error: err.message,
      path: req.path,
    });

    res.status(400).json({
      error: {
        code: "INVALID_BODY",
        message: "Invalid request body",
      },
    });
  } else if (err.type === "entity.too.large") {
    res.status(413).json({
      error: {
        code: "PAYLOAD_TOO_LARGE",
        message: "Request body too large",
      },
    });
  } else {
    next(err);
  }
};
