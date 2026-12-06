
import type {
  QueryAnalysisResult,
} from "../analysis/analysis.types.js";

import type {
  IndexRecommendation,
} from "../indexes/indexes.types.js";

import type {
  DatasetSchema,
} from "../datasets/datasets.types.js";

export interface OptimizeQueryInput {
  datasetId: string;
  query: string;
}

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

export interface OptimizationSuggestion {
  title: string;
  category: OptimizationCategory;
  priority: OptimizationPriority;
  explanation: string;
  recommendation: string;
  expectedImpact: string;
  tradeOffs: string[];
}

export interface AIOptimizationOutput {
  summary: string;

  optimizedQuery: string | null;

  rewriteExplanation: string | null;

  suggestions: OptimizationSuggestion[];

  warnings: string[];

  requiresVerification: boolean;
}

export interface OptimizationContext {
  datasetId: string;

  originalQuery: string;

  schema: DatasetSchema;

  analysis: QueryAnalysisResult;

  indexRecommendations: IndexRecommendation[];
}

export type VerificationStatus =
  | "not_required"
  | "pending"
  | "verified"
  | "failed"
  | "inconclusive";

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


export interface RewriteValidationResult {
  status:
    | "not_required"
    | "valid"
    | "invalid";

  normalizedQuery: string | null;

  message: string;
}