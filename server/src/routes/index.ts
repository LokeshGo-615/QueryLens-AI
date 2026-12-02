
import { Router } from "express";

import {
  appPool,
  labPool,
} from "../config/database.js";

import datasetRoutes from
  "../modules/datasets/datasets.routes.js";

import queryRoutes from
  "../modules/queries/queries.routes.js";

  import indexRoutes from "../modules/indexes/indexes.routes.js";

const router = Router();

router.get("/health", async (_req, res) => {
  const [appStatus, labStatus] =
    await Promise.allSettled([
      appPool.query("SELECT 1"),
      labPool.query("SELECT 1"),
    ]);

  const appConnected =
    appStatus.status === "fulfilled";

  const labConnected =
    labStatus.status === "fulfilled";

  const healthy = appConnected && labConnected;

  res.status(healthy ? 200 : 503).json({
    success: healthy,

    message: healthy
      ? "QueryLens API is running"
      : "Database connection unavailable",

    uptime: process.uptime(),

    timestamp: new Date().toISOString(),

    databases: {
      application: appConnected
        ? "connected"
        : "disconnected",

      lab: labConnected
        ? "connected"
        : "disconnected",
    },
  });
});

router.use("/datasets", datasetRoutes);

router.use("/queries", queryRoutes);

router.use("/indexes", indexRoutes);

export default router;
