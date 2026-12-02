
import { Router } from "express";

import {
  runIndexRecommendation,
} from "./indexes.controller.js";

const router = Router();

router.post(
  "/recommend",
  runIndexRecommendation
);

export default router;
