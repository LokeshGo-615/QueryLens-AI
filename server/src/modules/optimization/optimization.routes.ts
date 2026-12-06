
import { Router } from "express";

import {
  executeOptimization,
} from "./optimization.controller.js";

const router = Router();

router.post(
  "/optimize",
  executeOptimization
);

export default router;
