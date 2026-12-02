
import {
  analyzeQuery,
} from "../analysis/analysis.service.js";

import {
  generateIndexRecommendations,
} from "./indexes.recommender.js";

import type {
  RecommendIndexesInput,
  IndexRecommendationResult,
} from "./indexes.types.js";

export const recommendIndexes = async (
  input: RecommendIndexesInput
): Promise<IndexRecommendationResult> => {

  const analysis = await analyzeQuery({
    datasetId: input.datasetId,
    query: input.query,
  });

  const recommendations =
    await generateIndexRecommendations(
      analysis.executionPlan
    );

  return {
    datasetId: input.datasetId,

    query: input.query,

    recommendations,

    totalRecommendations:
      recommendations.length,

    analyzedAt:
      new Date().toISOString(),
  };
};
