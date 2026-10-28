/**
 * Main Routes Index
 * Aggregates all route modules and exports them
 * Based on zoop-admin-service pattern
 */

import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";

const router = Router();

// API version prefix
const API_V1 = "/api/v1";

// Mount route modules
router.use(`${API_V1}/auth`, authRoutes);
router.use(`${API_V1}/user`, userRoutes);

// API status endpoint
router.get(`${API_V1}/status`, (_req, res) => {
  res.json({
    status: "online",
    service: "chat-service",
    version: "1.0.0",
    endpoints: {
      auth: [
        "POST /api/v1/auth/register",
        "POST /api/v1/auth/login",
        "POST /api/v1/auth/refresh",
        "POST /api/v1/auth/logout",
        "POST /api/v1/auth/verify-email",
        "POST /api/v1/auth/reset-password",
      ],
      users: [
        "GET /api/v1/users/profile",
        "PUT /api/v1/users/profile",
        "DELETE /api/v1/users/account",
        "GET /api/v1/users/:id",
      ],
    },
  });
});

export default router;
