/**
 * API Routes with Versioning
 *
 * Supports version-based routing like /api/v1/users, /api/v2/users
 */

import { Router } from "express";
import v1Routes from "./v1";

// Create the main API router
export const apiRouter = Router();

// Mount version-specific routes
apiRouter.use("/v1", v1Routes);

// When v2 is ready, uncomment:
// import v2Routes from "./v2";
// apiRouter.use("/v2", v2Routes);

// API version information endpoint
apiRouter.get("/version", (req, res) => {
  res.json({
    current: "v1",
    supported: ["v1"],
    deprecated: [],
  });
});
