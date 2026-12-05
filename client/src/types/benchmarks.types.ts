
import type {
  ExecutionPlanNode,
} from "./analysis.types";

export interface BenchmarkInput {
  datasetId: string;
  query: string;
  tableName: string;
  columnName: string;
  iterations: number;
}

export interface BenchmarkRun {
  runNumber: number;
  executionTimeMs: number;
  planningTimeMs: number;
  actualRows: number;
  sharedHitBlocks: number;
  sharedReadBlocks: number;
}

export interface BenchmarkStatistics {
  min: number;
  max: number;
  mean: number;
  median: number;
  standardDeviation: number;
  p95: number;
  totalRuns: number;
}

export interface BenchmarkMeasurement {
  runs: BenchmarkRun[];
  statistics: BenchmarkStatistics;
  executionPlan: ExecutionPlanNode;
}

export interface BenchmarkComparison {
  baselineMedianMs: number;
  optimizedMedianMs: number;
  timeSavedMs: number;
  improvementPercentage: number | null;
  speedup: number | null;

  verdict:
    | "improved"
    | "regressed"
    | "inconclusive";
}

export interface BenchmarkResult {
  datasetId: string;
  query: string;
  tableName: string;
  columnName: string;
  indexSql: string;
  iterations: number;
  warmupRuns: number;
  indexCreationTimeMs: number;

  baseline: BenchmarkMeasurement;
  optimized: BenchmarkMeasurement;
  comparison: BenchmarkComparison;

  benchmarkedAt: string;
}

export interface BenchmarkResponse {
  success: boolean;
  message: string;
  data: BenchmarkResult;
}
