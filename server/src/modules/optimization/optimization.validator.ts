import type { PoolClient, QueryConfig } from "pg";

import { labPool } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";

import {
  validateSqlQuery,
} from "../queries/queries.validator.js";

import type {
  RewriteValidationResult,
} from "./optimization.types.js";

interface ExtendedQueryConfig extends QueryConfig {
  queryMode: "extended";
}

export const validateOptimizedQuery = async (
  query: string | null
): Promise<RewriteValidationResult> => {

  // 1. No rewrite proposed

  if (query === null) {
    return {
      status: "not_required",
      normalizedQuery: null,
      message: "AI did not propose a SQL rewrite",
    };
  }

  // 2. Validate query structure

  let normalizedQuery: string;

  try {
    normalizedQuery = validateSqlQuery(query)
      .trim()
      .replace(/;\s*$/, "");

  } catch (error) {

    if (
      error instanceof ApiError &&
      error.statusCode === 400
    ) {
      return {
        status: "invalid",
        normalizedQuery: null,
        message:
          "Generated SQL does not satisfy supported read-only query restrictions",
      };
    }

    throw error;
  }

  // 3. Acquire restricted lab connection

  let client: PoolClient | undefined;

  let discardConnection = false;

  let transactionStarted = false;

  try {

    client = await labPool.connect();

    await client.query("BEGIN READ ONLY");

    transactionStarted = true;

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

    // 4. Validate PostgreSQL planning compatibility
    // Do not use ANALYZE here.

    const queryConfig: ExtendedQueryConfig = {
      text: `EXPLAIN (FORMAT JSON) ${normalizedQuery}`,
      queryMode: "extended",
    };

    await client.query(queryConfig);

    // 5. Return successful validation

    return {
      status: "valid",

      normalizedQuery,

      message:
        "Generated SQL passed read-only validation and PostgreSQL planning checks. Result equivalence is not yet verified.",
    };

  } catch (error: unknown) {

    const pgError = error as {
      code?: string;
    };

    // Syntax, missing table, missing column,
    // invalid types or unsupported operations

    if (
      pgError.code?.startsWith("42") ||
      pgError.code?.startsWith("22") ||
      pgError.code === "25006"
    ) {
      return {
        status: "invalid",

        normalizedQuery: null,

        message:
          "Generated SQL failed PostgreSQL schema, permission or compatibility checks",
      };
    }

    if (pgError.code === "57014") {
      throw new ApiError(
        408,
        "SQL rewrite validation timed out"
      );
    }

    if (pgError.code === "55P03") {
      throw new ApiError(
        409,
        "Database is temporarily locked"
      );
    }

    throw error;

  } finally {

    if (client) {

      try {

        if (transactionStarted) {
          await client.query("ROLLBACK");
        }

      } catch (rollbackError) {

        discardConnection = true;

        console.error(
          "Rewrite validation rollback failed:",
          rollbackError
        );

      } finally {

        client.release(discardConnection);

      }
    }
  }
};