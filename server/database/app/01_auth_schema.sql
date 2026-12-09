
BEGIN;

CREATE TABLE IF NOT EXISTS users (

    id UUID PRIMARY KEY
        DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,

    email VARCHAR(254) NOT NULL UNIQUE,

    password_hash TEXT NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT users_email_normalized
        CHECK (email = LOWER(TRIM(email)))

);


CREATE TABLE IF NOT EXISTS auth_sessions (

    id UUID PRIMARY KEY
        DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    refresh_token_hash VARCHAR(64)
        NOT NULL UNIQUE,

    user_agent VARCHAR(512),

    expires_at TIMESTAMPTZ NOT NULL,

    revoked_at TIMESTAMPTZ,

    last_used_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    CONSTRAINT session_expiry_valid
        CHECK (expires_at > created_at)

);


CREATE INDEX IF NOT EXISTS
    idx_auth_sessions_user_id
ON auth_sessions(user_id);


CREATE INDEX IF NOT EXISTS
    idx_auth_sessions_active
ON auth_sessions(user_id, expires_at)
WHERE revoked_at IS NULL;


CREATE INDEX IF NOT EXISTS
    idx_auth_sessions_expiry
ON auth_sessions(expires_at);

COMMIT;
