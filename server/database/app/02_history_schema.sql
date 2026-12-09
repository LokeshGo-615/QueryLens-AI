
BEGIN;

CREATE TABLE IF NOT EXISTS query_history (

    id UUID PRIMARY KEY
        DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    dataset_id VARCHAR(100) NOT NULL,

    query_text TEXT NOT NULL,

    operation VARCHAR(30) NOT NULL,

    status VARCHAR(20) NOT NULL,

    execution_time_ms DOUBLE PRECISION,

    error_message TEXT,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_history_operation
        CHECK (
            operation IN (
                'execute',
                'analyze',
                'index_recommendation',
                'benchmark',
                'optimize',
                'verify'
            )
        ),

    CONSTRAINT valid_history_status
        CHECK (
            status IN (
                'success',
                'failed'
            )
        ),

    CONSTRAINT valid_execution_time
        CHECK (
            execution_time_ms IS NULL
            OR execution_time_ms >= 0
        )

);


CREATE INDEX IF NOT EXISTS
    idx_query_history_user_created
ON query_history(
    user_id,
    created_at DESC,
    id DESC
);


CREATE INDEX IF NOT EXISTS
    idx_query_history_user_operation
ON query_history(
    user_id,
    operation,
    created_at DESC
);


CREATE TABLE IF NOT EXISTS saved_queries (

    id UUID PRIMARY KEY
        DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    dataset_id VARCHAR(100) NOT NULL,

    title VARCHAR(150) NOT NULL,

    description TEXT,

    query_text TEXT NOT NULL,

    is_favorite BOOLEAN
        NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW()

);


CREATE INDEX IF NOT EXISTS
    idx_saved_queries_user_updated
ON saved_queries(
    user_id,
    updated_at DESC
);


CREATE TABLE IF NOT EXISTS query_reports (

    id UUID PRIMARY KEY
        DEFAULT gen_random_uuid(),

    history_id UUID NOT NULL
        REFERENCES query_history(id)
        ON DELETE CASCADE,

    report_type VARCHAR(30) NOT NULL,

    report_data JSONB NOT NULL,

    created_at TIMESTAMPTZ
        NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_report_type
        CHECK (
            report_type IN (
                'analysis',
                'index_recommendation',
                'benchmark',
                'optimization',
                'verification'
            )
        ),

    CONSTRAINT valid_report_data
        CHECK (
            jsonb_typeof(report_data) = 'object'
        )

);


CREATE INDEX IF NOT EXISTS
    idx_query_reports_history
ON query_reports(history_id);

COMMIT;
