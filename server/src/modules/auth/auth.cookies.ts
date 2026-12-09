
import type {
    Response,
    CookieOptions,
} from "express";

import { env } from "../../config/env.js";


export const REFRESH_COOKIE_NAME =
    "ql_refresh_token";


const getCookieOptions = (): CookieOptions => ({

    httpOnly: true,

    secure: env.COOKIE_SECURE,

    sameSite: env.COOKIE_SAME_SITE,

    path: "/api/v1/auth",

});


export const setRefreshTokenCookie = (

    res: Response,

    refreshToken: string,

    expiresAt: Date

): void => {

    res.cookie(

        REFRESH_COOKIE_NAME,

        refreshToken,

        {

            ...getCookieOptions(),

            expires: expiresAt,

        }

    );

};


export const clearRefreshTokenCookie = (
    res: Response
): void => {

    res.clearCookie(

        REFRESH_COOKIE_NAME,

        getCookieOptions()

    );

};
