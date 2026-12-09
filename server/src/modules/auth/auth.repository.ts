import { appPool } from "../../config/database.js";

import type {
    UserRecord,
    SessionRecord,
    PublicUser,
} from "./auth.types.js";

export const toPublicUser = (
    user: UserRecord
): PublicUser => ({
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.created_at.toISOString(),
});

export const findUserByEmail = async (
    email: string
): Promise<UserRecord | null> => {
    const result = await appPool.query<UserRecord>(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );

    return result.rows[0] ?? null;
};

export const findUserById = async (
    userId: string
): Promise<UserRecord | null> => {
    const result = await appPool.query<UserRecord>(
        `SELECT * FROM users
         WHERE id = $1 AND is_active = TRUE`,
        [userId]
    );

    return result.rows[0] ?? null;
};

export const findActiveSession = async (
    sessionId: string,
    userId: string
): Promise<SessionRecord | null> => {
    const result = await appPool.query<SessionRecord>(
        `SELECT s.*
         FROM auth_sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.id = $1
           AND s.user_id = $2
           AND s.revoked_at IS NULL
           AND s.expires_at > NOW()
           AND u.is_active = TRUE`,
        [sessionId, userId]
    );

    return result.rows[0] ?? null;
};

export const revokeSession = async (
    sessionId: string,
    userId: string
): Promise<void> => {
    await appPool.query(
        `UPDATE auth_sessions
         SET revoked_at = NOW()
         WHERE id = $1
           AND user_id = $2
           AND revoked_at IS NULL`,
        [sessionId, userId]
    );
};

export const revokeAllSessions = async (
    userId: string
): Promise<void> => {
    await appPool.query(
        `UPDATE auth_sessions
         SET revoked_at = NOW()
         WHERE user_id = $1
           AND revoked_at IS NULL`,
        [userId]
    );
};

export const listSessions = async (
    userId: string
) => {
    const result = await appPool.query(
        `SELECT id, user_agent, created_at,
                last_used_at, expires_at
         FROM auth_sessions
         WHERE user_id = $1
           AND revoked_at IS NULL
           AND expires_at > NOW()
         ORDER BY last_used_at DESC
         LIMIT 100`,
        [userId]
    );

    return result.rows;
};