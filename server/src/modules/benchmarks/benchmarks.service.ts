
import type { PoolClient } from "pg";

import { benchmarkPool } from "../../config/database.js";
import { ApiError } from "../../utils/ApiError.js";

import { validateBenchmarkInput } from "./benchmarks.validator.js";
import { measureQuery } from "./benchmarks.measurement.js";
import { compareBenchmarks } from "./benchmarks.statistics.js";

import type {
  BenchmarkInput,
  BenchmarkResult,
} from "./benchmarks.types.js";

const WARMUP_RUNS = 2;
const BENCHMARK_LOCK_ID = 81008001;

let benchmarkRunning = false;

export const runBenchmark = async (
  input: BenchmarkInput
): Promise<BenchmarkResult> => {

  if (benchmarkRunning) {
    throw new ApiError(
      409,
      "Another benchmark is currently running"
    );
  }

  benchmarkRunning = true;

  let client: PoolClient | undefined;
  let discardConnection = false;
  let transactionStarted = false;

  try {
    // 1. Validate query and candidate

    const validated = await validateBenchmarkInput(input);

    // 2. Acquire benchmark connection

    client = await benchmarkPool.connect();

    // 3. Start transaction

    await client.query("BEGIN");

    transactionStarted = true;

    // 4. Prevent simultaneous experiments

    const lockResult = await client.query<{
      acquired: boolean;
    }>(
      `SELECT pg_try_advisory_xact_lock($1::bigint)
       AS acquired`,
      [BENCHMARK_LOCK_ID]
    );

    if (!lockResult.rows[0]?.acquired) {
      throw new ApiError(
        409,
        "Benchmark database is busy"
      );
    }

    // 5. Configure experiment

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

    await client.query(
      "SET LOCAL jit = off"
    );

    await client.query(
      "SET LOCAL max_parallel_workers_per_gather = 0"
    );

    // 6. Check whether a supporting index already exists

    const existingIndex = await client.query(
      `
        SELECT idx.relname

        FROM pg_index i

        JOIN pg_class tbl
          ON tbl.oid = i.indrelid

        JOIN pg_class idx
          ON idx.oid = i.indexrelid

        JOIN pg_namespace ns
          ON ns.oid = tbl.relnamespace

        JOIN pg_am am
          ON am.oid = idx.relam

        JOIN pg_attribute attr
          ON attr.attrelid = tbl.oid
          AND attr.attnum = i.indkey[0]

        WHERE ns.nspname = 'public'
          AND tbl.relname = $1
          AND attr.attname = $2
          AND am.amname = 'btree'
          AND i.indisvalid
          AND i.indisready
          AND i.indpred IS NULL

        LIMIT 1
      `,
      [
        input.tableName,
        input.columnName,
      ]
    );

    if (existingIndex.rows.length > 0) {
      throw new ApiError(
        409,
        "Benchmark database already contains a supporting index"
      );
    }

    // 7. Baseline measurements

    const baseline = await measureQuery(
      client,
      validated.query,
      input.iterations,
      WARMUP_RUNS
    );

    // 8. Create experimental index

    const indexStart = performance.now();

    await client.query(validated.indexSql);

    const indexCreationTimeMs =
      performance.now() - indexStart;

    // 9. Optimized measurements

    const optimized = await measureQuery(
      client,
      validated.query,
      input.iterations,
      WARMUP_RUNS
    );

    // 10. Sanity-check result row counts

    const expectedRows = baseline.runs[0]?.actualRows;

    const allRuns = [
      ...baseline.runs,
      ...optimized.runs,
    ];

    if (
      expectedRows === undefined ||
      optimized.runs.length === 0 ||
      allRuns.some(
        (run) => run.actualRows !== expectedRows
      )
    ) {
      throw new ApiError(
        409,
        "Inconsistent benchmark row counts"
      );
    }

    // 11. Compare statistics

    const comparison = compareBenchmarks(
      baseline.statistics,
      optimized.statistics
    );

    // 12. Rollback before reporting success

    await client.query("ROLLBACK");

    transactionStarted = false;

    // 13. Return benchmark result

    return {
      datasetId: input.datasetId,

      query: input.query,

      tableName: input.tableName,

      columnName: input.columnName,

      indexSql: validated.indexSql,

      iterations: input.iterations,

      warmupRuns: WARMUP_RUNS,

      indexCreationTimeMs: Number(
        indexCreationTimeMs.toFixed(3)
      ),

      baseline,

      optimized,

      comparison,

      benchmarkedAt: new Date().toISOString(),
    };

  } catch (error) {

    const pgError = error as {
      code?: string;
    };

    if (pgError.code === "57014") {
      throw new ApiError(
        408,
        "Benchmark execution timed out"
      );
    }

    if (pgError.code === "55P03") {
      throw new ApiError(
        409,
        "Benchmark database lock timeout"
      );
    }

    if (pgError.code === "42P07") {
      throw new ApiError(
        409,
        "Experimental index already exists"
      );
    }

    throw error;

  } finally {

    try {

      // Rollback if transaction is still active

      if (client && transactionStarted) {

        try {

          await client.query("ROLLBACK");

        } catch (rollbackError) {

          discardConnection = true;

          console.error(
            "Benchmark rollback failed:",
            rollbackError
          );

        }
      }

    } finally {

      try {

        // Release database connection

        client?.release(discardConnection);

      } finally {

        // Reset benchmark execution state

        benchmarkRunning = false;

      }
    }
  }
};
