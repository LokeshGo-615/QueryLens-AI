
import {
  env,
} from "../../config/env.js";

import {
  ApiError,
} from "../../utils/ApiError.js";

import {
  isAIConfigured,
} from "../../config/gemini.js";

import {
  validateSqlQuery,
} from "../queries/queries.validator.js";

import {
  buildOptimizationContext,
} from "./optimization.context.js";

import {
  generateAIOptimization,
} from "./optimization.ai.js";

import {
  validateOptimizedQuery,
} from "./optimization.validator.js";

import type {
  OptimizeQueryInput,
  OptimizationResult,
  VerificationStatus,
} from "./optimization.types.js";

export const optimizeQuery = async (
  input: OptimizeQueryInput
): Promise<OptimizationResult> => {

  // 1. Check AI availability

  if (!isAIConfigured()) {

    throw new ApiError(
      503,
      "AI optimization service is not configured"
    );
  }

  // 2. Validate original SQL

  const originalNormalizedQuery =
    validateSqlQuery(input.query)
      .trim()
      .replace(/;\s*$/, "");

  // 3. Build database context

  const context =
    await buildOptimizationContext({

      datasetId: input.datasetId,

      query: input.query,

    });

  // 4. Generate AI optimization

  const startedAt =
    performance.now();

  const aiOutput =
    await generateAIOptimization(context);

  const generationTimeMs =
    performance.now() - startedAt;

  // 5. Validate generated SQL

  let rewriteValidation =
    await validateOptimizedQuery(
      aiOutput.optimizedQuery
    );

  const warnings = [
    ...aiOutput.warnings,
  ];

  // 6. Detect identical normalized queries

  if (
    rewriteValidation.status === "valid" &&
    rewriteValidation.normalizedQuery ===
      originalNormalizedQuery
  ) {

    rewriteValidation = {

      status: "not_required",

      normalizedQuery: null,

      message:
        "AI-generated SQL is identical to the original normalized query",

    };

    warnings.push(
      "No meaningful SQL rewrite was detected"
    );
  }

  // 7. Determine verification status

  let verificationStatus: VerificationStatus =
    "not_required";

  let optimizedQuery: string | null = null;

  let rewriteExplanation: string | null = null;

  if (rewriteValidation.status === "valid") {

    optimizedQuery =
      rewriteValidation.normalizedQuery;

    rewriteExplanation =
      aiOutput.rewriteExplanation;

    verificationStatus = "pending";

    warnings.push(
      "Generated SQL passed initial validation, but result equivalence and performance have not been verified"
    );

  } else if (
    rewriteValidation.status === "invalid"
  ) {

    verificationStatus = "failed";

    warnings.push(
      "AI-generated SQL was rejected by the backend validator"
    );
  }

  // 8. Build final optimization report

  return {

    datasetId: input.datasetId,

    originalQuery: input.query,

    optimizedQuery,

    summary: aiOutput.summary,

    rewriteExplanation,

    suggestions: aiOutput.suggestions,

    warnings: [...new Set(warnings)],

    rewriteValidation,

    verificationStatus,

    contextSummary: {

      tables:
        context.schema.tables.length,

      bottlenecks:
        context.analysis.bottlenecks.length,

      indexRecommendations:
        context.indexRecommendations.length,

      executionTimeMs:
        context.analysis.metrics.executionTimeMs,

      planningTimeMs:
        context.analysis.metrics.planningTimeMs,

      totalCost:
        context.analysis.metrics.totalCost,

    },

    model: env.GEMINI_MODEL,

    generationTimeMs:
      Number(generationTimeMs.toFixed(2)),

    generatedAt:
      new Date().toISOString(),

  };
};
