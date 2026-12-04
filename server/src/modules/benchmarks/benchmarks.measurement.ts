
import type { PoolClient } from "pg";

import { ApiError } from "../../utils/ApiError.js";

import type {
  RawExplainResult,
  ExecutionPlanNode,
} from "../analysis/analysis.types.js";

import {
  parseExecutionPlan,
} from "../analysis/analysis.parser.js";

import {
  calculateStatistics,
} from "./benchmarks.statistics.js";

import type {
  BenchmarkRun,
  BenchmarkMeasurement,
} from "./benchmarks.types.js";

interface ExplainRow {
  "QUERY PLAN": RawExplainResult[];
}

export const executeBenchmarkQuery = async (
  client: PoolClient,
  query: string
) => {

  const result = await client.query<ExplainRow>(
    `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${query}`
  );

  const explain =
    result.rows[0]?.["QUERY PLAN"]?.[0];

  if (
    !explain?.Plan ||
    typeof explain["Execution Time"] !== "number" ||
    !Number.isFinite(explain["Execution Time"])
  ) {

    throw new ApiError(
      500,
      "Invalid benchmark execution plan"
    );
  }

  return explain;
};

export const measureQuery = async (
  client: PoolClient,
  query: string,
  iterations: number,
  warmupRuns: number
): Promise<BenchmarkMeasurement> => {

  // Warm-up runs are not recorded.

  for (
    let i = 0;
    i < warmupRuns;
    i++
  ) {

    await executeBenchmarkQuery(
      client,
      query
    );
  }

  const runs: BenchmarkRun[] = [];

  let executionPlan:
    ExecutionPlanNode | null = null;

  for (
    let i = 0;
    i < iterations;
    i++
  ) {

    const explain =
      await executeBenchmarkQuery(
        client,
        query
      );

    const plan =
      parseExecutionPlan(explain.Plan);

    runs.push({

      runNumber: i + 1,

      executionTimeMs:
        explain["Execution Time"]!,

      planningTimeMs:
        explain["Planning Time"] ?? 0,

      actualRows:
        plan.actualRows,

      sharedHitBlocks:
        plan.sharedHitBlocks,

      sharedReadBlocks:
        plan.sharedReadBlocks,

    });

    // Store the last measured execution plan.

    executionPlan = plan;
  }

  if (!executionPlan) {

    throw new ApiError(
      500,
      "No benchmark measurements collected"
    );
  }

  const statistics =
    calculateStatistics(
      runs.map(
        run => run.executionTimeMs
      )
    );

  return {
    runs,
    statistics,
    executionPlan,
  };
};
