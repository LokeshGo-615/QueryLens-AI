
import { Router } from "express";

import {
  runQuery,
} from "./queries.controller.js";

import {
  runAnalysis,
} from "../analysis/analysis.controller.js";

const router = Router();

router.post("/execute", runQuery);

router.post("/analyze", runAnalysis);

export default router;
