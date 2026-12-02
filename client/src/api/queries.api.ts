
import { api } from "./axios";

import type {
  AnalyzeQueryInput,
  AnalyzeQueryResponse,
  QueryAnalysisResult,
} from "../types/analysis.types";

export const queriesApi = {
  analyze: async (
    input: AnalyzeQueryInput
  ): Promise<QueryAnalysisResult> => {

    const response =
      await api.post<AnalyzeQueryResponse>(
        "/queries/analyze",
        input
      );

    return response.data.data;
  },
};
