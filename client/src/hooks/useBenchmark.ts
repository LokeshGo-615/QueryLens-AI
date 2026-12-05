
import { useMutation } from "@tanstack/react-query";

import axios from "axios";

import { toast } from "sonner";

import {
  benchmarksApi,
} from "../api/benchmarks.api";

export const useBenchmark = () => {

  return useMutation({

    mutationKey: ["run-benchmark"],

    mutationFn: benchmarksApi.run,

    retry: false,

    onSuccess: (result) => {

      if (
        result.comparison.verdict === "improved"
      ) {

        toast.success(
          "Benchmark completed: performance improved"
        );

      } else if (
        result.comparison.verdict === "regressed"
      ) {

        toast.warning(
          "Benchmark completed: performance regressed"
        );

      } else {

        toast.info(
          "Benchmark completed: improvement inconclusive"
        );

      }
    },

    onError: (error: unknown) => {

      if (axios.isAxiosError(error)) {

        toast.error(
          error.response?.data?.message ||
          "Benchmark execution failed"
        );

        return;
      }

      toast.error(
        "An unexpected error occurred"
      );
    },

  });
};
