
export interface UserRecord {

    id: string;

    name: string;

    email: string;

    password_hash: string;

    is_active: boolean;

    created_at: Date;

    updated_at: Date;

}


export interface PublicUser {

    id: string;

    name: string;

    email: string;

    createdAt: string;

}


export interface SessionRecord {

    id: string;

    user_id: string;

    refresh_token_hash: string;

    user_agent: string | null;

    expires_at: Date;

    revoked_at: Date | null;

    last_used_at: Date;

    created_at: Date;

}


export interface RegisterInput {

    name: string;

    email: string;

    password: string;

}


export interface LoginInput {

    email: string;

    password: string;

}


export interface AccessTokenPayload {

    sub: string;

    sid: string;

    type: "access";

}


export interface AuthenticatedUser {

    userId: string;

    sessionId: string;

}


export interface AuthResult {

    user: PublicUser;

    accessToken: string;

    refreshToken: string;

}
