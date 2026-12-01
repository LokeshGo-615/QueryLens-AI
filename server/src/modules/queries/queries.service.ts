
import { performance } from "node:perf_hooks";

import { labPool } from "../../config/database.js";
import { ApiError } from "../../utils/ApiError.js";

import { validateSqlQuery } from "./queries.validator.js";

import type {
  ExecuteQueryInput,
  QueryExecutionResult,
} from "./queries.types.js";

export const executeQuery = async (
  input: ExecuteQueryInput
): Promise<QueryExecutionResult> => {
  const { datasetId, query, limit } = input;

  const validatedQuery = validateSqlQuery(query);

  const client = await labPool.connect();

  let discardConnection = false;

  try {
    await client.query("BEGIN READ ONLY");

    await client.query(
      "SET LOCAL statement_timeout = '5000ms'"
    );

    await client.query(
      "SET LOCAL lock_timeout = '2000ms'"
    );

    await client.query(
      "SET LOCAL search_path = pg_catalog, public"
    );

    await client.query(
      "SET LOCAL work_mem = '4MB'"
    );

    const limitedQuery = `
      SELECT *
      FROM (
        ${validatedQuery.replace(/;\s*$/, "")}
      ) AS querylens_result
      LIMIT $1
    `;

    const startTime = performance.now();

    const result = await client.query({
      text: limitedQuery,
      values: [limit + 1],
      rowMode: "array",
    });

    const endTime = performance.now();

    const truncated = result.rows.length > limit;

    const rows = result.rows.slice(0, limit);

    return {
      datasetId,
      query,

      columns: result.fields.map((field) => ({
        name: field.name,
        dataTypeId: field.dataTypeID,
      })),

      rows,

      rowCount: rows.length,

      executionTimeMs: Number(
        (endTime - startTime).toFixed(3)
      ),

      truncated,
      limit,
    };

  } catch (error: unknown) {
    const pgError = error as {
      code?: string;
      message?: string;
    };

    if (pgError.code === "57014") {
      throw new ApiError(
        408,
        "Query exceeded the execution time limit"
      );
    }

    if (pgError.code === "55P03") {
      throw new ApiError(
        409,
        "Query could not acquire a database lock"
      );
    }

    if (
      pgError.code === "25006" ||
      pgError.code === "42501"
    ) {
      throw new ApiError(
        403,
        "This database operation is not permitted"
      );
    }

    if (
      pgError.code?.startsWith("42") ||
      pgError.code?.startsWith("22")
    ) {
      throw new ApiError(
        400,
        pgError.message || "Invalid SQL query"
      );
    }

    throw error;

  } finally {
    try {
      await client.query("ROLLBACK");
    } catch {
      discardConnection = true;
    }

    client.release(discardConnection);
  }
};
