import type { Request, Response, NextFunction } from "express";
import { ValidationError } from "../services/aphorism.service.js";
import { config } from "../config.js";

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ValidationError) {
    res.status(400).json({
      error: err.message,
      details: err.details,
    });
    return;
  }

  if (err.name === "CastError") {
    res.status(400).json({ error: "Invalid ID format" });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({
    error: config.isProduction ? "Internal server error" : err.message,
  });
}
