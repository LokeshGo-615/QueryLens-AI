import type { PoolClient } from "pg";

import { appPool } from "../../config/database.js";
import { ApiError } from "../../utils/ApiError.js";

import {
    hashPassword,
    verifyPassword,
} from "./auth.password.js";

import {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken,
    getRefreshTokenExpiry,
} from "./auth.tokens.js";

import {
    findUserByEmail,
    toPublicUser,
} from "./auth.repository.js";

import type {
    RegisterInput,
    LoginInput,
    UserRecord,
    SessionRecord,
    AuthResult,
} from "./auth.types.js";

type SessionResult = AuthResult & {
    expiresAt: Date;
};

const createSession = async (
    client: PoolClient,
    user: UserRecord,
    userAgent?: string
): Promise<SessionResult> => {
    const refreshToken = generateRefreshToken();
    const expiresAt = getRefreshTokenExpiry();

    const result = await client.query<SessionRecord>(
        `INSERT INTO auth_sessions
            (user_id, refresh_token_hash,
             user_agent, expires_at)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [
            user.id,
            hashRefreshToken(refreshToken),
            userAgent?.slice(0, 512) ?? null,
            expiresAt,
        ]
    );

    const session = result.rows[0];

    return {
        user: toPublicUser(user),
        accessToken: generateAccessToken(
            user.id,
            session.id
        ),
        refreshToken,
        expiresAt,
    };
};

export const registerUser = async (
    input: RegisterInput,
    userAgent?: string
): Promise<SessionResult> => {
    const passwordHash =
        await hashPassword(input.password);

    const client = await appPool.connect();
    let discard = false;

    try {
        await client.query("BEGIN");

        const result = await client.query<UserRecord>(
            `INSERT INTO users
                (name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [
                input.name,
                input.email,
                passwordHash,
            ]
        );

        const auth = await createSession(
            client,
            result.rows[0],
            userAgent
        );

        await client.query("COMMIT");

        return auth;

    } catch (error) {
        try {
            await client.query("ROLLBACK");
        } catch {
            discard = true;
        }

        if ((error as { code?: string }).code === "23505") {
            throw new ApiError(
                409,
                "Unable to register with this email"
            );
        }

        throw error;
    } finally {
        client.release(discard);
    }
};

// Perform password verification even for unknown users.
let dummyHashPromise: Promise<string> | undefined;

export const loginUser = async (
    input: LoginInput,
    userAgent?: string
): Promise<SessionResult> => {
    const user = await findUserByEmail(input.email);

    const passwordHash = user?.password_hash ??
        await (dummyHashPromise ??=
            hashPassword(generateRefreshToken()));

    const valid = await verifyPassword(
        passwordHash,
        input.password
    );

    if (!user || !user.is_active || !valid) {
        throw new ApiError(
            401,
            "Invalid email or password"
        );
    }

    const client = await appPool.connect();
    let discard = false;

    try {
        await client.query("BEGIN");

        const activeUser = await client.query<UserRecord>(
            `SELECT * FROM users
             WHERE id = $1 AND is_active = TRUE
             FOR SHARE`,
            [user.id]
        );

        if (!activeUser.rows[0]) {
            throw new ApiError(401, "Invalid credentials");
        }

        const auth = await createSession(
            client,
            activeUser.rows[0],
            userAgent
        );

        await client.query("COMMIT");

        return auth;
    } catch (error) {
        try {
            await client.query("ROLLBACK");
        } catch {
            discard = true;
        }

        throw error;
    } finally {
        client.release(discard);
    }
};

export const refreshSession = async (
    token: string
): Promise<SessionResult> => {
    if (!/^[a-f0-9]{64}$/.test(token)) {
        throw new ApiError(401, "Invalid refresh token");
    }

    const tokenHash = hashRefreshToken(token);
    const client = await appPool.connect();

    let transactionOpen = false;
    let discard = false;

    try {
        await client.query("BEGIN");
        transactionOpen = true;

        const result = await client.query<SessionRecord>(
            `SELECT * FROM auth_sessions
             WHERE refresh_token_hash = $1
             FOR UPDATE`,
            [tokenHash]
        );

        const session = result.rows[0];

        if (!session) {
            // Check whether this token was already rotated.
            await client.query(
                `UPDATE auth_sessions
                 SET revoked_at = NOW()
                 WHERE id IN (
                     SELECT session_id
                     FROM used_refresh_tokens
                     WHERE token_hash = $1
                 )
                 AND revoked_at IS NULL`,
                [tokenHash]
            );

            await client.query("COMMIT");
            transactionOpen = false;

            throw new ApiError(
                401,
                "Invalid or previously used refresh token"
            );
        }

        if (
            session.revoked_at ||
            session.expires_at.getTime() <= Date.now()
        ) {
            throw new ApiError(401, "Session expired");
        }

        const userResult = await client.query<UserRecord>(
            `SELECT * FROM users
             WHERE id = $1 AND is_active = TRUE`,
            [session.user_id]
        );

        const user = userResult.rows[0];

        if (!user) {
            throw new ApiError(401, "Account unavailable");
        }

        const newRefreshToken = generateRefreshToken();

        await client.query(
            `INSERT INTO used_refresh_tokens
                (token_hash, session_id)
             VALUES ($1, $2)`,
            [tokenHash, session.id]
        );

        await client.query(
            `UPDATE auth_sessions
             SET refresh_token_hash = $1,
                 last_used_at = NOW()
             WHERE id = $2`,
            [
                hashRefreshToken(newRefreshToken),
                session.id,
            ]
        );

        const auth: SessionResult = {
            user: toPublicUser(user),

            accessToken: generateAccessToken(
                user.id,
                session.id
            ),

            refreshToken: newRefreshToken,

            // Fixed absolute session lifetime.
            expiresAt: session.expires_at,
        };

        await client.query("COMMIT");
        transactionOpen = false;

        return auth;

    } catch (error) {
        if (transactionOpen) {
            try {
                await client.query("ROLLBACK");
            } catch {
                discard = true;
            }
        }

        throw error;
    } finally {
        client.release(discard);
    }
};

export const logoutByRefreshToken = async (
    token: string
): Promise<void> => {
    if (!/^[a-f0-9]{64}$/.test(token)) return;

    await appPool.query(
        `UPDATE auth_sessions
         SET revoked_at = NOW()
         WHERE refresh_token_hash = $1
           AND revoked_at IS NULL`,
        [hashRefreshToken(token)]
    );
};