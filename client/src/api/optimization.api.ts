
import { api } from "./axios";

import type {
  OptimizeQueryInput,
  OptimizationResponse,
  VerifyOptimizationInput,
  OptimizationVerificationResponse,
} from "../types/optimization.types";

export const optimizationApi = {

  optimize: async (
    input: OptimizeQueryInput
  ) => {

    const response =
      await api.post<OptimizationResponse>(

        "/optimization/optimize",

        input,

        {
          timeout: 150000,
        }

      );

    return response.data.data;
  },

  verify: async (
    input: VerifyOptimizationInput
  ) => {

    const response =
      await api.post<OptimizationVerificationResponse>(

        "/optimization/verify",

        input,

        {
          timeout: 150000,
        }

      );

    return response.data.data;
  },

};
