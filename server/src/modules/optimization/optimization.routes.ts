
import { Router } from "express";

import {
  executeOptimization,
  executeVerification,
} from "./optimization.controller.js";

const router = Router();

router.post(
  "/optimize",
  executeOptimization
);

router.post(
  "/verify",
  executeVerification
);

export default router;
