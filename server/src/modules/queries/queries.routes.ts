
import { Router } from "express";

import {
    authenticate,
} from "../../middlewares/authenticate.middleware.js";

import {
    trackHistory,
} from "../../middlewares/history.middleware.js";

import {
  runQuery,
} from "./queries.controller.js";

import {
  runAnalysis,
} from "../analysis/analysis.controller.js";

const router = Router();

router.post("/execute", runQuery);

router.post("/analyze", runAnalysis);
router.use(authenticate);

router.post(
    "/execute",
    trackHistory("execute"),
    runQuery
);

router.post(
    "/analyze",
    trackHistory("analyze", "analysis"),
    runAnalysis
);

export default router;
