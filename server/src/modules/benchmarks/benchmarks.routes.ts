
import { Router } from "express";

import {
    expensiveOperationLimiter,
} from "../../middlewares/rateLimit.middleware.js";

import {
    authenticate,
} from "../../middlewares/authenticate.middleware.js";

import {
    trackHistory,
} from "../../middlewares/history.middleware.js";

import {
  executeBenchmark,
} from "./benchmarks.controller.js";

const router = Router();

router.post(
  "/run",
  executeBenchmark
);

router.use(authenticate);

router.post(
    "/run",
    expensiveOperationLimiter,
    trackHistory("benchmark", "benchmark"),
    executeBenchmark
);

export default router;
