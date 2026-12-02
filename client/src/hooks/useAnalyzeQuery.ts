
import { useMutation } from "@tanstack/react-query";

import axios from "axios";

import { toast } from "sonner";

import { queriesApi } from "../api/queries.api";

export const useAnalyzeQuery = () => {

  return useMutation({
    mutationKey: ["analyze-query"],

    mutationFn: queriesApi.analyze,

    retry: false,

    onSuccess: () => {
      toast.success(
        "Query analyzed successfully"
      );
    },

    onError: (error: unknown) => {

      if (axios.isAxiosError(error)) {

        const message =
          error.response?.data?.message ||
          "Failed to analyze query";

        toast.error(message);

        return;
      }

      toast.error(
        "An unexpected error occurred"
      );
    },
  });
};
