import { Router } from "express";

import {
    authenticate,
} from "../../middlewares/authenticate.middleware.js";

import * as controller from "./history.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", controller.listHistory);

router.get("/stats", controller.historyStats);

router.delete("/", controller.clearAllHistory);

router.get("/saved", controller.listSavedQueries);

router.post("/saved", controller.createSavedQuery);

router.patch("/saved/:id", controller.editSavedQuery);

router.delete("/saved/:id", controller.removeSavedQuery);

router.get("/:id", controller.historyDetails);

router.delete("/:id", controller.removeHistory);

export default router;