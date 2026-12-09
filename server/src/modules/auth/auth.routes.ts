import { Router } from "express";

import {
    register,
    login,
    refresh,
    logout,
    logoutAll,
    currentUser,
    sessions,
    removeSession,
} from "./auth.controller.js";

import {
    authenticate,
} from "../../middlewares/authenticate.middleware.js";

import {
    authRateLimiter,
    refreshRateLimiter,
} from "../../middlewares/rateLimit.middleware.js";

import {
    validateOrigin,
} from "../../middlewares/origin.middleware.js";

const router = Router();

router.post(
    "/register",
    validateOrigin,
    authRateLimiter,
    register
);

router.post(
    "/login",
    validateOrigin,
    authRateLimiter,
    login
);

router.post(
    "/refresh",
    validateOrigin,
    refreshRateLimiter,
    refresh
);

router.post(
    "/logout",
    validateOrigin,
    logout
);

router.post(
    "/logout-all",
    validateOrigin,
    authenticate,
    logoutAll
);

router.get("/me", authenticate, currentUser);

router.get("/sessions", authenticate, sessions);

router.delete(
    "/sessions/:id",
    validateOrigin,
    authenticate,
    removeSession
);

export default router;