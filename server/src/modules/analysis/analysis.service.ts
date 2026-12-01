
import { labPool } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";

import {
  validateSqlQuery,
} from "../queries/queries.validator.js";

import {
  parseExecutionPlan,
  extractAnalysisMetrics,
} from "./analysis.parser.js";

import {
  detectBottlenecks,
} from "./analysis.detector.js";

import type {
  AnalyzeQueryInput,
  QueryAnalysisResult,
  RawExplainResult,
} from "./analysis.types.js";

export const analyzeQuery = async (
  input: AnalyzeQueryInput
): Promise<QueryAnalysisResult> => {

  const { datasetId, query } = input;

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

    const explainQuery = `
      EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
      ${validatedQuery.replace(/;\s*$/, "")}
    `;

   const result = await client.query<{
  "QUERY PLAN": RawExplainResult[];
}>({
  text: explainQuery,
  values: [],
  name: undefined,
});

const rawExplain = result.rows[0]?.["QUERY PLAN"];

    if (
      !Array.isArray(rawExplain) ||
      !rawExplain[0]?.Plan
    ) {
      throw new ApiError(
        500,
        "Invalid execution plan received from PostgreSQL"
      );
    }

    const explain =
      rawExplain[0] as RawExplainResult;

    // Normalize PostgreSQL execution plan
    const executionPlan =
      parseExecutionPlan(explain.Plan);

    // Extract performance metrics
    const metrics =
      extractAnalysisMetrics(
        explain,
        executionPlan
      );

    // Detect potential performance issues
    const bottlenecks =
      detectBottlenecks(executionPlan);

    return {
      datasetId,
      query,
      metrics,
      executionPlan,
      bottlenecks,
      analyzedAt: new Date().toISOString(),
    };

  } catch (error: unknown) {

    if (error instanceof ApiError) {
      throw error;
    }

    const pgError = error as {
      code?: string;
      message?: string;
    };

    if (pgError.code === "57014") {
      throw new ApiError(
        408,
        "Query analysis exceeded the execution time limit"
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
