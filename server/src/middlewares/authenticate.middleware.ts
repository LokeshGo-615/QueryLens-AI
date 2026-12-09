import type {
    Request,
    Response,
    NextFunction,
} from "express";

import { ApiError } from "../utils/ApiError.js";

import {
    verifyAccessToken,
} from "../modules/auth/auth.tokens.js";

import {
    findActiveSession,
} from "../modules/auth/auth.repository.js";

import type {
    AuthenticatedUser,
} from "../modules/auth/auth.types.js";

declare global {
    namespace Express {
        interface Request {
            auth?: AuthenticatedUser;
        }
    }
}

export const authenticate = async (
    req: Request,
    _res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const header = req.headers.authorization;

        if (!header?.startsWith("Bearer ")) {
            throw new ApiError(
                401,
                "Authentication required"
            );
        }

        const token = header.slice(7);

        const payload = verifyAccessToken(token);

        const session = await findActiveSession(
            payload.sid,
            payload.sub
        );

        if (!session) {
            throw new ApiError(
                401,
                "Session expired or revoked"
            );
        }

        req.auth = {
            userId: payload.sub,
            sessionId: payload.sid,
        };

        next();
    } catch (error) {
        next(error);
    }
};