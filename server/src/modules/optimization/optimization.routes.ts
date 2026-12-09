import { Router } from "express";

import {
  executeOptimization,
  executeVerification,
} from "./optimization.controller.js";

import {
  expensiveOperationLimiter,
} from "../../middlewares/rateLimit.middleware.js";

import {
  authenticate,
} from "../../middlewares/authenticate.middleware.js";

import {
  trackHistory,
} from "../../middlewares/history.middleware.js";

const router = Router();

// Protect all optimization routes
router.use(authenticate);

// AI query optimization
router.post(
  "/optimize",
  expensiveOperationLimiter,
  trackHistory("optimize", "optimization"),
  executeOptimization
);

// Optimized query verification
router.post(
  "/verify",
  expensiveOperationLimiter,
  trackHistory("verify", "verification"),
  executeVerification
);

export default router;