import type {
    Request,
    Response,
    NextFunction,
} from "express";

import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const allowedOrigin = new URL(env.CLIENT_URL).origin;

export const validateOrigin = (
    req: Request,
    _res: Response,
    next: NextFunction
): void => {
    const origin = req.get("origin");

    if (origin !== allowedOrigin) {
        next(new ApiError(403, "Origin not allowed"));
        return;
    }

    next();
};