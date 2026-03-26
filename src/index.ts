/**
 * Main entry point for chat-service
 * Based on zoop-admin-service/src/index.ts pattern
 */

import * as dotenv from "dotenv";
dotenv.config();

import App from "./app";
import logger from "./common/logger/index";

// Default port configuration
const PORT = parseInt(process.env.PORT || "3000");

const app = new App();

app.start(PORT).catch((error) => {
  logger.error("Failed to start chat service", { error: error.message });
  process.exit(1);
});
