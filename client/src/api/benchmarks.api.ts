
import { api } from "./axios";

import type {
  BenchmarkInput,
  BenchmarkResponse,
  BenchmarkResult,
} from "../types/benchmarks.types";

export const benchmarksApi = {

  run: async (
    input: BenchmarkInput
  ): Promise<BenchmarkResult> => {

    const response =
      await api.post<BenchmarkResponse>(
        "/benchmarks/run",
        input,
        {
          timeout: 150000,
        }
      );

    return response.data.data;
  },

};
