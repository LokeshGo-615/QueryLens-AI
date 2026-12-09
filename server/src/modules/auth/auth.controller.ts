import type {
    Request,
    Response,
    NextFunction,
} from "express";

import { z } from "zod";

import { ApiError } from "../../utils/ApiError.js";

import {
    registerSchema,
    loginSchema,
} from "./auth.schema.js";

import {
    registerUser,
    loginUser,
    refreshSession,
    logoutByRefreshToken,
} from "./auth.service.js";

import {
    findUserById,
    toPublicUser,
    revokeSession,
    revokeAllSessions,
    listSessions,
} from "./auth.repository.js";

import {
    REFRESH_COOKIE_NAME,
    setRefreshTokenCookie,
    clearRefreshTokenCookie,
} from "./auth.cookies.js";

const sendAuthResponse = (
    res: Response,
    result: Awaited<ReturnType<typeof loginUser>>,
    status = 200
) => {
    setRefreshTokenCookie(
        res,
        result.refreshToken,
        result.expiresAt
    );

    res.set("Cache-Control", "no-store");

    res.status(status).json({
        success: true,
        data: {
            user: result.user,
            accessToken: result.accessToken,
        },
    });
};

export const register = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const input = registerSchema.parse(req.body);

        const result = await registerUser(
            input,
            req.get("user-agent")
        );

        sendAuthResponse(res, result, 201);
    } catch (error) {
        next(error);
    }
};

export const login = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const input = loginSchema.parse(req.body);

        const result = await loginUser(
            input,
            req.get("user-agent")
        );

        sendAuthResponse(res, result);
    } catch (error) {
        next(error);
    }
};

export const refresh = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const token = req.cookies?.[REFRESH_COOKIE_NAME];

        if (typeof token !== "string") {
            throw new ApiError(401, "Refresh token missing");
        }

        const result = await refreshSession(token);

        sendAuthResponse(res, result);
    } catch (error) {
        if (
            error instanceof ApiError &&
            error.statusCode === 401
        ) {
            clearRefreshTokenCookie(res);
        }

        next(error);
    }
};

export const logout = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const token = req.cookies?.[REFRESH_COOKIE_NAME];

        if (typeof token === "string") {
            await logoutByRefreshToken(token);
        }

        clearRefreshTokenCookie(res);

        res.json({
            success: true,
            message: "Logged out successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const logoutAll = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        await revokeAllSessions(req.auth!.userId);

        clearRefreshTokenCookie(res);

        res.json({
            success: true,
            message: "All sessions revoked",
        });
    } catch (error) {
        next(error);
    }
};

export const currentUser = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const user = await findUserById(req.auth!.userId);

        if (!user) {
            throw new ApiError(401, "User unavailable");
        }

        res.set("Cache-Control", "no-store");

        res.json({
            success: true,
            data: toPublicUser(user),
        });
    } catch (error) {
        next(error);
    }
};

export const sessions = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const result = await listSessions(
            req.auth!.userId
        );

        res.set("Cache-Control", "no-store");

        res.json({
            success: true,
            data: result.map((session) => ({
                ...session,
                current: session.id === req.auth!.sessionId,
            })),
        });
    } catch (error) {
        next(error);
    }
};

export const removeSession = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const sessionId = z.string().uuid().parse(
            req.params.id
        );

        await revokeSession(
            sessionId,
            req.auth!.userId
        );

        if (sessionId === req.auth!.sessionId) {
            clearRefreshTokenCookie(res);
        }

        res.json({
            success: true,
            message: "Session revoked",
        });
    } catch (error) {
        next(error);
    }
};