
import { Router } from "express";

import {
  listDatasets,
  fetchDatasetSchema,
} from "./datasets.controller.js";

const router = Router();

router.get("/", listDatasets);

router.get("/schema", fetchDatasetSchema);

export default router;
