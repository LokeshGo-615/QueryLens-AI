
import { Router } from "express";

import {
  appPool,
  labPool,
  benchmarkPool,
} from "../config/database.js";

import historyRoutes from
    "../modules/history/history.routes.js";

import datasetRoutes from
  "../modules/datasets/datasets.routes.js";

  import authRoutes from "../modules/auth/auth.routes.js";

import queryRoutes from
  "../modules/queries/queries.routes.js";

  import benchmarkRoutes from
  "../modules/benchmarks/benchmarks.routes.js";

  import optimizationRoutes from
  "../modules/optimization/optimization.routes.js";

  import indexRoutes from "../modules/indexes/indexes.routes.js";

const router = Router();


router.get("/health", async (_req, res) => {

  const results = await Promise.allSettled([

    appPool.query("SELECT 1"),

    labPool.query("SELECT 1"),

    benchmarkPool.query("SELECT 1"),

  ]);

  const appConnected =
    results[0].status === "fulfilled";

  const labConnected =
    results[1].status === "fulfilled";

  const benchmarkConnected =
    results[2].status === "fulfilled";

  const healthy =
    appConnected &&
    labConnected &&
    benchmarkConnected;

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

      benchmark: benchmarkConnected
        ? "connected"
        : "disconnected",

    },

  });

});


router.use("/datasets", datasetRoutes);

router.use("/queries", queryRoutes);

router.use("/indexes", indexRoutes);

router.use("/benchmarks", benchmarkRoutes);

router.use("/auth", authRoutes);

router.use("/history", historyRoutes);

router.use(
  "/optimization",
  optimizationRoutes
);

export default router;
