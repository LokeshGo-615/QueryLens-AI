import { Router } from "express";

import {
  runIndexRecommendation,
} from "./indexes.controller.js";

import {
  authenticate,
} from "../../middlewares/authenticate.middleware.js";

import {
  trackHistory,
} from "../../middlewares/history.middleware.js";

const router = Router();

// Protect all index recommendation routes
router.use(authenticate);

// Index recommendation with history tracking
router.post(
  "/recommend",
  trackHistory(
    "index_recommendation",
    "index_recommendation"
  ),
  runIndexRecommendation
);

export default router;