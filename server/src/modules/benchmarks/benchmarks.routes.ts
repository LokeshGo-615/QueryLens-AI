
import { Router } from "express";

import {
  executeBenchmark,
} from "./benchmarks.controller.js";

const router = Router();

router.post(
  "/run",
  executeBenchmark
);

export default router;
