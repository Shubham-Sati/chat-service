import { Request, Response, NextFunction } from "express";
import logger from "@/common/logger";

export const requestLogger = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (req.path.startsWith("/api/")) {
    logger.info(`[API] [${req.method}] ${req.path}`, {
      body: req.body,
      query: req.query,
      params: req.params,
    });
  }
  next();
};
