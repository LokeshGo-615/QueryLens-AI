
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { ApiError } from "./utils/ApiError.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.disable("x-powered-by");

if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: new URL(env.CLIENT_URL).origin,
    credentials: true,
  })
);

// Request body parsing
app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

app.use(cookieParser());

// Request logging
app.use(
  morgan(
    env.NODE_ENV === "development"
      ? "dev"
      : "combined"
  )
);

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "QueryLens AI",
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use("/api/v1", routes);

// Unknown routes
app.use((req, _res, next) => {
  next(
    new ApiError(
      404,
      `Route not found: ${req.originalUrl}`
    )
  );
});

// Global error handler
app.use(errorHandler);

export default app;
