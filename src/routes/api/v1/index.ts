/**
 * API Version 1 Routes
 *
 * All v1 API routes are registered here.
 * Routes will be accessible at /api/v1/*
 */

import { Router } from "express";

const v1Router = Router();

// V1 API root
v1Router.get("/", (req, res) => {
  res.json({
    version: "v1",
    message: "API Version 1",
    endpoints: {
      // List available endpoints as they are added
      "/api/v1/": "This message",
      "/api/v1/users": "User management (coming soon)",
      "/api/v1/auth": "Authentication (coming soon)",
      "/api/v1/rooms": "Chat rooms (coming soon)",
      "/api/v1/messages": "Messages (coming soon)",
    },
  });
});

// Future v1 routes - uncomment as implemented:
// import authRoutes from './auth.routes';
// import userRoutes from './user.routes';
// import roomRoutes from './room.routes';
// import messageRoutes from './message.routes';

// v1Router.use('/auth', authRoutes);
// v1Router.use('/users', userRoutes);
// v1Router.use('/rooms', roomRoutes);
// v1Router.use('/messages', messageRoutes);

export default v1Router;
