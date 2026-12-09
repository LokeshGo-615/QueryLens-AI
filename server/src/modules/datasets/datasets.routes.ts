
import { Router } from "express";

import {
    authenticate,
} from "../../middlewares/authenticate.middleware.js";

import {
  listDatasets,
  fetchDatasetSchema,
} from "./datasets.controller.js";

const router = Router();
router.use(authenticate);

router.get("/", listDatasets);

router.get("/schema", fetchDatasetSchema);

export default router;
