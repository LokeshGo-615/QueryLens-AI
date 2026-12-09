BEGIN;

CREATE TABLE IF NOT EXISTS used_refresh_tokens (
    token_hash VARCHAR(64) PRIMARY KEY,

    session_id UUID NOT NULL
        REFERENCES auth_sessions(id)
        ON DELETE CASCADE,

    used_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS
    idx_used_refresh_tokens_session
ON used_refresh_tokens(session_id);

COMMIT;