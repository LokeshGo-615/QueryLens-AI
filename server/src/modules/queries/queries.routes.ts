
import { Router } from "express";

import { runQuery } from "./queries.controller.js";

const router = Router();

router.post("/execute", runQuery);

export default router;
