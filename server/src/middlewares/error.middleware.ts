
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });

    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: err.issues,
    });

    return;
  }

  console.error(err);

  res.status(500).json({
    success: false,
    message: "Internal server error",

    ...(env.NODE_ENV === "development" &&
    err instanceof Error
      ? { stack: err.stack }
      : {}),
  });
};
