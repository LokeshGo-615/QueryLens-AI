
import {
  analyzeQuery,
} from "../analysis/analysis.service.js";

import {
  getDatasetSchema,
} from "../datasets/datasets.service.js";

import {
  generateIndexRecommendations,
} from "../indexes/indexes.recommender.js";

import type {
  OptimizeQueryInput,
  OptimizationContext,
} from "./optimization.types.js";

export const buildOptimizationContext =
  async (
    input: OptimizeQueryInput
  ): Promise<OptimizationContext> => {

    const [analysis, schema] =
      await Promise.all([

        analyzeQuery({
          datasetId: input.datasetId,
          query: input.query,
        }),

        getDatasetSchema(),

      ]);

    const indexRecommendations =
      await generateIndexRecommendations(
        analysis.executionPlan
      );

    return {

      datasetId: input.datasetId,

      originalQuery: input.query,

      schema,

      analysis,

      indexRecommendations,

    };
  };
