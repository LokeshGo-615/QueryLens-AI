
import { appPool } from "../../config/database.js";
import { ApiError } from "../../utils/ApiError.js";

import type {
    RecordHistoryInput,
    HistoryFilters,
    SaveQueryInput,
} from "./history.types.js";

export const recordHistory = async (
    input: RecordHistoryInput
): Promise<void> => {
    const client = await appPool.connect();
    let discard = false;

    try {
        await client.query("BEGIN");

        const result = await client.query<{ id: string }>(
            `INSERT INTO query_history (
                user_id,
                dataset_id,
                query_text,
                operation,
                status,
                execution_time_ms,
                error_message
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7)
            RETURNING id`,
            [
                input.userId,
                input.datasetId,
                input.query,
                input.operation,
                input.status,
                input.executionTimeMs ?? null,
                input.errorMessage ?? null,
            ]
        );

        if (
            input.status === "success" &&
            input.reportType &&
            input.reportData
        ) {
            const serialized = JSON.stringify(
                input.reportData
            );

            // Limit individual stored report size.
            if (Buffer.byteLength(serialized) <= 2_000_000) {
                await client.query(
                    `INSERT INTO query_reports (
                        history_id,
                        report_type,
                        report_data
                    )
                    VALUES ($1,$2,$3::jsonb)`,
                    [
                        result.rows[0].id,
                        input.reportType,
                        serialized,
                    ]
                );
            }
        }

        await client.query("COMMIT");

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

export const getHistory = async (
    userId: string,
    filters: HistoryFilters
) => {
    const values: unknown[] = [userId];

    const conditions = ["user_id = $1"];

    if (filters.search) {
        values.push(`%${filters.search}%`);

        conditions.push(
            `query_text ILIKE $${values.length}`
        );
    }

    if (filters.operation) {
        values.push(filters.operation);

        conditions.push(
            `operation = $${values.length}`
        );
    }

    if (filters.status) {
        values.push(filters.status);

        conditions.push(
            `status = $${values.length}`
        );
    }

    const where = conditions.join(" AND ");

    const countResult = await appPool.query<{
        total: string;
    }>(
        `SELECT COUNT(*) AS total
         FROM query_history
         WHERE ${where}`,
        values
    );

    const total = Number(countResult.rows[0].total);

    const offset =
        (filters.page - 1) * filters.limit;

    const result = await appPool.query(
        `SELECT *
         FROM query_history
         WHERE ${where}
         ORDER BY created_at DESC, id DESC
         LIMIT $${values.length + 1}
         OFFSET $${values.length + 2}`,
        [...values, filters.limit, offset]
    );

    return {
        items: result.rows,
        pagination: {
            page: filters.page,
            limit: filters.limit,
            total,
            totalPages: Math.ceil(
                total / filters.limit
            ),
        },
    };
};

export const getHistoryDetails = async (
    userId: string,
    historyId: string
) => {
    const result = await appPool.query(
        `SELECT h.*,
            COALESCE(
                (
                    SELECT jsonb_agg(
                        jsonb_build_object(
                            'id', r.id,
                            'reportType', r.report_type,
                            'reportData', r.report_data,
                            'createdAt', r.created_at
                        )
                    )
                    FROM query_reports r
                    WHERE r.history_id = h.id
                ),
                '[]'::jsonb
            ) AS reports
         FROM query_history h
         WHERE h.id = $1
           AND h.user_id = $2`,
        [historyId, userId]
    );

    if (!result.rows[0]) {
        throw new ApiError(404, "History entry not found");
    }

    return result.rows[0];
};

export const deleteHistory = async (
    userId: string,
    historyId: string
): Promise<void> => {
    const result = await appPool.query(
        `DELETE FROM query_history
         WHERE id = $1 AND user_id = $2`,
        [historyId, userId]
    );

    if (!result.rowCount) {
        throw new ApiError(404, "History entry not found");
    }
};

export const clearHistory = async (
    userId: string
): Promise<void> => {
    await appPool.query(
        `DELETE FROM query_history
         WHERE user_id = $1`,
        [userId]
    );
};

export const saveQuery = async (
    userId: string,
    input: SaveQueryInput
) => {
    const result = await appPool.query(
        `INSERT INTO saved_queries (
            user_id,
            dataset_id,
            title,
            description,
            query_text
        )
        VALUES ($1,$2,$3,$4,$5)
        RETURNING *`,
        [
            userId,
            input.datasetId,
            input.title,
            input.description ?? null,
            input.query,
        ]
    );

    return result.rows[0];
};

export const getSavedQueries = async (
    userId: string
) => {
    const result = await appPool.query(
        `SELECT *
         FROM saved_queries
         WHERE user_id = $1
         ORDER BY is_favorite DESC,
                  updated_at DESC
         LIMIT 200`,
        [userId]
    );

    return result.rows;
};

export const updateSavedQuery = async (
    userId: string,
    queryId: string,
    input: {
        title?: string;
        description?: string | null;
        query?: string;
        isFavorite?: boolean;
    }
) => {
    const fields: string[] = [];
    const values: unknown[] = [];

    const addField = (
        column: string,
        value: unknown
    ) => {
        values.push(value);

        fields.push(
            `${column} = $${values.length}`
        );
    };

    if (input.title !== undefined)
        addField("title", input.title);

    if (input.description !== undefined)
        addField("description", input.description);

    if (input.query !== undefined)
        addField("query_text", input.query);

    if (input.isFavorite !== undefined)
        addField("is_favorite", input.isFavorite);

    if (!fields.length) {
        throw new ApiError(400, "No fields to update");
    }

    values.push(queryId, userId);

    const result = await appPool.query(
        `UPDATE saved_queries
         SET ${fields.join(", ")},
             updated_at = NOW()
         WHERE id = $${values.length - 1}
           AND user_id = $${values.length}
         RETURNING *`,
        values
    );

    if (!result.rows[0]) {
        throw new ApiError(404, "Saved query not found");
    }

    return result.rows[0];
};

export const deleteSavedQuery = async (
    userId: string,
    queryId: string
): Promise<void> => {
    const result = await appPool.query(
        `DELETE FROM saved_queries
         WHERE id = $1 AND user_id = $2`,
        [queryId, userId]
    );

    if (!result.rowCount) {
        throw new ApiError(404, "Saved query not found");
    }
};

export const getHistoryStats = async (
    userId: string
) => {
    const result = await appPool.query(
        `SELECT
            COUNT(*)::int AS total_queries,

            COUNT(*) FILTER (
                WHERE operation = 'analyze'
            )::int AS analyses,

            COUNT(*) FILTER (
                WHERE operation = 'optimize'
            )::int AS optimizations,

            COUNT(*) FILTER (
                WHERE operation = 'benchmark'
            )::int AS benchmarks,

            COUNT(*) FILTER (
                WHERE status = 'success'
            )::int AS successful_queries,

            COUNT(*) FILTER (
                WHERE status = 'failed'
            )::int AS failed_queries

         FROM query_history
         WHERE user_id = $1`,
        [userId]
    );

    return result.rows[0];
};
