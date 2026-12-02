
import { api } from "./axios";

import type {
  RecommendIndexesInput,
  IndexRecommendationResponse,
  IndexRecommendationResult,
} from "../types/indexes.types";

export const indexesApi = {

  recommend: async (
    input: RecommendIndexesInput
  ): Promise<IndexRecommendationResult> => {

    const response =
      await api.post<IndexRecommendationResponse>(
        "/indexes/recommend",
        input
      );

    return response.data.data;
  },
};
