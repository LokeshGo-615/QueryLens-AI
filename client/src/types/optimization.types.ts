
import type {
  BenchmarkMeasurement,
  BenchmarkComparison,
} from "./benchmarks.types";

export type OptimizationCategory =
  | "indexing"
  | "query_rewrite"
  | "filtering"
  | "join_optimization"
  | "aggregation"
  | "sorting"
  | "projection"
  | "general";

export type OptimizationPriority =
  | "low"
  | "medium"
  | "high";

export type VerificationStatus =
  | "not_required"
  | "pending"
  | "verified"
  | "failed"
  | "inconclusive";

export interface OptimizeQueryInput {
  datasetId: string;
  query: string;
}

export interface OptimizationSuggestion {
  title: string;
  category: OptimizationCategory;
  priority: OptimizationPriority;
  explanation: string;
  recommendation: string;
  expectedImpact: string;
  tradeOffs: string[];
}

export interface RewriteValidationResult {
  status:
    | "not_required"
    | "valid"
    | "invalid";

  normalizedQuery: string | null;
  message: string;
}

export interface OptimizationResult {
  datasetId: string;
  originalQuery: string;
  optimizedQuery: string | null;

  summary: string;
  rewriteExplanation: string | null;

  suggestions: OptimizationSuggestion[];
  warnings: string[];

  rewriteValidation: RewriteValidationResult;
  verificationStatus: VerificationStatus;

  contextSummary: {
    tables: number;
    bottlenecks: number;
    indexRecommendations: number;
    executionTimeMs: number;
    planningTimeMs: number;
    totalCost: number;
  };

  model: string;
  generationTimeMs: number;
  generatedAt: string;
}

export interface OptimizationResponse {
  success: boolean;
  message: string;
  data: OptimizationResult;
}

export interface VerifyOptimizationInput {
  datasetId: string;
  originalQuery: string;
  optimizedQuery: string;
  iterations: number;
}

export interface EquivalenceResult {
  status:
    | "equivalent"
    | "not_equivalent"
    | "inconclusive";

  originalRowCount: number | null;
  optimizedRowCount: number | null;

  columnsMatch: boolean | null;
  rowsMatch: boolean | null;

  comparisonMethod: "multiset";
  rowLimit: number;
  reason: string;
  verificationTimeMs: number;
}

export interface RewriteBenchmarkResult {
  iterations: number;
  warmupRuns: number;

  original: BenchmarkMeasurement;
  optimized: BenchmarkMeasurement;

  comparison: BenchmarkComparison;
}

export interface OptimizationVerificationResult {
  datasetId: string;

  originalQuery: string;
  optimizedQuery: string;

  verificationStatus: VerificationStatus;

  equivalence: EquivalenceResult;
  benchmark: RewriteBenchmarkResult | null;

  warnings: string[];
  verifiedAt: string;
}

export interface OptimizationVerificationResponse {
  success: boolean;
  message: string;
  data: OptimizationVerificationResult;
}
