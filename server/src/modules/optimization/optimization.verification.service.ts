
import type { PoolClient } from "pg";

import {
  labPool,
} from "../../config/database.js";

import {
  ApiError,
} from "../../utils/ApiError.js";

import {
  validateSqlQuery,
} from "../queries/queries.validator.js";

import {
  checkVerificationEligibility,
} from "./optimization.verification-policy.js";

import {
  verifyResultEquivalence,
  MAX_VERIFICATION_ROWS,
} from "./optimization.equivalence.js";

import {
  benchmarkQueryRewrite,
} from "./optimization.benchmark.js";

import type {
  VerifyOptimizationInput,
  OptimizationVerificationResult,
  EquivalenceResult,
} from "./optimization.types.js";

let verificationInProgress = false;

const createInconclusiveResult = (
  reason: string
): EquivalenceResult => ({

  status: "inconclusive",

  originalRowCount: null,
  optimizedRowCount: null,

  columnsMatch: null,
  rowsMatch: null,

  comparisonMethod: "multiset",

  rowLimit: MAX_VERIFICATION_ROWS,

  reason,

  verificationTimeMs: 0,

});

export const verifyOptimization = async (
  input: VerifyOptimizationInput
): Promise<OptimizationVerificationResult> => {

  // 1. Revalidate both incoming queries

  validateSqlQuery(input.originalQuery);
  validateSqlQuery(input.optimizedQuery);

  // 2. Check supported verification policy

  const originalEligibility =
    checkVerificationEligibility(
      input.originalQuery
    );

  const optimizedEligibility =
    checkVerificationEligibility(
      input.optimizedQuery
    );

  const baseResult = {

    datasetId: input.datasetId,

    originalQuery: input.originalQuery,

    optimizedQuery: input.optimizedQuery,

  };

  if (
    !originalEligibility.eligible ||
    !optimizedEligibility.eligible
  ) {

    const reason =
      !originalEligibility.eligible
        ? originalEligibility.reason
        : optimizedEligibility.reason;

    return {

      ...baseResult,

      verificationStatus: "inconclusive",

      equivalence:
        createInconclusiveResult(reason),

      benchmark: null,

      warnings: [reason],

      verifiedAt:
        new Date().toISOString(),

    };
  }

  // 3. Prevent overlapping verification runs

  if (verificationInProgress) {

    throw new ApiError(
      409,
      "Another SQL verification is already running"
    );
  }

  verificationInProgress = true;

  let client: PoolClient | undefined;

  let transactionStarted = false;

  let discardConnection = false;

  try {

    // 4. Use restricted lab database

    client = await labPool.connect();

    await client.query(
      "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY"
    );

    transactionStarted = true;

    await client.query(
      "SET LOCAL statement_timeout = '3000ms'"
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

    await client.query(
      "SET LOCAL jit = off"
    );

    await client.query(
      "SET LOCAL max_parallel_workers_per_gather = 0"
    );

    await client.query(
      "SET LOCAL transaction_timeout = '90000ms'"
    );

    // 5. Verify complete bounded results

    const equivalence =
      await verifyResultEquivalence(

        client,

        input.originalQuery,

        input.optimizedQuery,

      );

    // 6. Do not benchmark incorrect or
    // inconclusive rewrites

    if (
      equivalence.status !== "equivalent"
    ) {

      return {

        ...baseResult,

        verificationStatus:
          equivalence.status === "not_equivalent"
            ? "failed"
            : "inconclusive",

        equivalence,

        benchmark: null,

        warnings: [
          "Performance benchmarking was skipped because result equivalence was not established",
        ],

        verifiedAt:
          new Date().toISOString(),

      };
    }

    // 7. Benchmark only equivalent results

    const benchmark =
      await benchmarkQueryRewrite(

        client,

        input.originalQuery,

        input.optimizedQuery,

        input.iterations,

      );

    const warnings = [

      "Result equivalence was observed on the current dataset snapshot only. This is not a mathematical proof of equivalence.",

      "Benchmark timings depend on cache state, hardware and database configuration.",

    ];

    if (
      equivalence.originalRowCount === 0
    ) {

      warnings.push(
        "Both queries returned zero rows. Matching empty results provide limited evidence of equivalence."
      );
    }

    if (
      benchmark.comparison.verdict ===
      "regressed"
    ) {

      warnings.push(
        "The rewritten query returned equivalent results but performed worse in this benchmark."
      );
    }

    if (
      benchmark.comparison.verdict ===
      "inconclusive"
    ) {

      warnings.push(
        "The measured performance difference is too small to confidently classify as an improvement."
      );
    }

    return {

      ...baseResult,

      verificationStatus: "verified",

      equivalence,

      benchmark,

      warnings,

      verifiedAt:
        new Date().toISOString(),

    };

  } catch (error: unknown) {

    const pgError = error as {
      code?: string;
    };

    if (
      pgError.code === "57014" ||
      pgError.code === "25P04"
    ) {

      throw new ApiError(
        408,
        "SQL verification exceeded its time limit"
      );
    }

    if (pgError.code === "55P03") {

      throw new ApiError(
        409,
        "Database is temporarily locked"
      );
    }

    if (
      pgError.code?.startsWith("42") ||
      pgError.code?.startsWith("22")
    ) {

      throw new ApiError(
        400,
        "One of the verification queries is invalid or incompatible with the dataset"
      );
    }

    throw error;

  } finally {

    try {

      if (client) {

        try {

          if (transactionStarted) {

            await client.query("ROLLBACK");

          }

        } catch {

          discardConnection = true;

        } finally {

          client.release(
            discardConnection
          );
        }
      }

    } finally {

      verificationInProgress = false;

    }
  }
};
