
import jwt from "jsonwebtoken";

import {
    randomBytes,
    createHash,
} from "node:crypto";

import { z } from "zod";

import { env } from "../../config/env.js";

import { ApiError } from "../../utils/ApiError.js";

import type {
    AccessTokenPayload,
} from "./auth.types.js";


const JWT_ISSUER = "querylens-api";

const JWT_AUDIENCE = "querylens-client";


const accessTokenSchema = z.object({

    sub: z.string().uuid(),

    sid: z.string().uuid(),

    type: z.literal("access"),

    exp: z.number(),

    iat: z.number(),

});


export const generateAccessToken = (
    userId: string,
    sessionId: string
): string => {

    const payload: AccessTokenPayload = {

        sub: userId,

        sid: sessionId,

        type: "access",

    };

    return jwt.sign(

        payload,

        env.JWT_ACCESS_SECRET,

        {

            algorithm: "HS256",

            expiresIn:
                env.JWT_ACCESS_EXPIRY_MINUTES * 60,

            issuer: JWT_ISSUER,

            audience: JWT_AUDIENCE,

        }

    );

};


export const verifyAccessToken = (
    token: string
): AccessTokenPayload => {

    try {

        const decoded = jwt.verify(

            token,

            env.JWT_ACCESS_SECRET,

            {

                algorithms: ["HS256"],

                issuer: JWT_ISSUER,

                audience: JWT_AUDIENCE,

            }

        );

        const result =
            accessTokenSchema.safeParse(decoded);

        if (!result.success) {

            throw new Error(
                "Invalid access token payload"
            );

        }

        return {

            sub: result.data.sub,

            sid: result.data.sid,

            type: result.data.type,

        };

    } catch {

        throw new ApiError(
            401,
            "Invalid or expired access token"
        );

    }

};


export const generateRefreshToken = (): string => {

    return randomBytes(32).toString("hex");

};


export const hashRefreshToken = (
    token: string
): string => {

    return createHash("sha256")
        .update(token)
        .digest("hex");

};


export const getRefreshTokenExpiry = (): Date => {

    const expiryMs =

        env.REFRESH_TOKEN_EXPIRY_DAYS *

        24 *

        60 *

        60 *

        1000;

    return new Date(
        Date.now() + expiryMs
    );

};
