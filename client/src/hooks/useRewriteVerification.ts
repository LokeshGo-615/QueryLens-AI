
import {
  useMutation,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
  optimizationApi,
} from "../api/optimization.api";

import {
  getOptimizationError,
} from "./useOptimization";

export const useRewriteVerification = () => {

  return useMutation({

    mutationFn: optimizationApi.verify,

    retry: false,

    onSuccess: (result) => {

      if (
        result.verificationStatus === "failed"
      ) {

        toast.error(
          "The rewritten query returned different results"
        );

        return;
      }

      if (
        result.verificationStatus === "inconclusive"
      ) {

        toast.warning(
          "Query equivalence could not be established"
        );

        return;
      }

      if (
        result.benchmark?.comparison.verdict
          === "regressed"
      ) {

        toast.warning(
          "Results match, but the rewrite performed worse"
        );

        return;
      }

      toast.success(
        "SQL rewrite verification completed"
      );
    },

    onError: (error) => {

      toast.error(
        getOptimizationError(error)
      );
    },

  });
};
