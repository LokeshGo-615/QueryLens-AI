import type { PoolClient, QueryConfig } from "pg";

import {
  ApiError,
} from "../../utils/ApiError.js";

import {
  parseExecutionPlan,
} from "../analysis/analysis.parser.js";

import type {
  RawExplainResult,
} from "../analysis/analysis.types.js";

import {
  calculateStatistics,
  compareBenchmarks,
} from "../benchmarks/benchmarks.statistics.js";

import type {
  BenchmarkRun,
  BenchmarkMeasurement,
} from "../benchmarks/benchmarks.types.js";

import type {
  RewriteBenchmarkResult,
} from "./optimization.types.js";

const WARMUP_RUNS = 2;

// Extended PostgreSQL query configuration

interface ExtendedQueryConfig extends QueryConfig {
  queryMode: "extended";
}

interface ExplainRow {
  "QUERY PLAN": RawExplainResult[];
}

const measureSingleRun = async (
  client: PoolClient,
  query: string,
  runNumber: number
) => {

  const normalizedQuery =
    query.trim().replace(/;\s*$/, "");

  // Use explicitly typed query configuration

  const queryConfig: ExtendedQueryConfig = {

    text:
      `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${normalizedQuery}`,

    queryMode: "extended",

  };

  const result =
    await client.query<ExplainRow>(queryConfig);

  const explain =
    result.rows[0]?.["QUERY PLAN"]?.[0];

  if (
    !explain?.Plan ||

    typeof explain["Execution Time"]
      !== "number" ||

    !Number.isFinite(
      explain["Execution Time"]
    )
  ) {

    throw new ApiError(
      500,
      "Invalid PostgreSQL benchmark response"
    );
  }

  const run: BenchmarkRun = {

    runNumber,

    executionTimeMs:
      explain["Execution Time"],

    planningTimeMs:
      explain["Planning Time"] ?? 0,

    actualRows:
      explain.Plan["Actual Rows"] ?? 0,

    sharedHitBlocks:
      explain.Plan["Shared Hit Blocks"] ?? 0,

    sharedReadBlocks:
      explain.Plan["Shared Read Blocks"] ?? 0,

  };

  return {

    run,

    executionPlan:
      parseExecutionPlan(explain.Plan),

  };
};

export const benchmarkQueryRewrite = async (
  client: PoolClient,
  originalQuery: string,
  optimizedQuery: string,
  iterations: number
): Promise<RewriteBenchmarkResult> => {

  if (
    !Number.isInteger(iterations) ||
    iterations < 3 ||
    iterations > 10
  ) {

    throw new ApiError(
      400,
      "Benchmark iterations must be between 3 and 10"
    );
  }

  // 1. Warm-up both queries

  for (let i = 0; i < WARMUP_RUNS; i++) {

    if (i % 2 === 0) {

      await measureSingleRun(
        client, originalQuery, 0
      );

      await measureSingleRun(
        client, optimizedQuery, 0
      );

    } else {

      await measureSingleRun(
        client, optimizedQuery, 0
      );

      await measureSingleRun(
        client, originalQuery, 0
      );
    }
  }

  // 2. Collect measured runs

  const originalRuns: BenchmarkRun[] = [];
  const optimizedRuns: BenchmarkRun[] = [];

  let originalPlan:
    BenchmarkMeasurement["executionPlan"]
    | undefined;

  let optimizedPlan:
    BenchmarkMeasurement["executionPlan"]
    | undefined;

  for (let i = 1; i <= iterations; i++) {

    const runOriginal = async () => {

      const result = await measureSingleRun(
        client,
        originalQuery,
        i
      );

      originalRuns.push(result.run);

      originalPlan =
        result.executionPlan;
    };

    const runOptimized = async () => {

      const result = await measureSingleRun(
        client,
        optimizedQuery,
        i
      );

      optimizedRuns.push(result.run);

      optimizedPlan =
        result.executionPlan;
    };

    // Alternate execution order

    if (i % 2 === 1) {

      await runOriginal();
      await runOptimized();

    } else {

      await runOptimized();
      await runOriginal();

    }
  }

  if (!originalPlan || !optimizedPlan) {

    throw new ApiError(
      500,
      "Rewrite benchmark did not produce execution plans"
    );
  }

  // 3. Calculate statistics

  const original: BenchmarkMeasurement = {

    runs: originalRuns,

    statistics: calculateStatistics(
      originalRuns.map(
        run => run.executionTimeMs
      )
    ),

    executionPlan: originalPlan,

  };

  const optimized: BenchmarkMeasurement = {

    runs: optimizedRuns,

    statistics: calculateStatistics(
      optimizedRuns.map(
        run => run.executionTimeMs
      )
    ),

    executionPlan: optimizedPlan,

  };

  // 4. Compare measured performance

  const comparison = compareBenchmarks(
    original.statistics,
    optimized.statistics
  );

  return {

    iterations,

    warmupRuns: WARMUP_RUNS,

    original,

    optimized,

    comparison,

  };
};