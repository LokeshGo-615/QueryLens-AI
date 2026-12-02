
import { useMutation } from "@tanstack/react-query";

import axios from "axios";

import { toast } from "sonner";

import {
  indexesApi,
} from "../api/indexes.api";

export const useIndexRecommendations = () => {

  return useMutation({

    mutationKey: [
      "index-recommendations",
    ],

    mutationFn: indexesApi.recommend,

    retry: false,

    onSuccess: (result) => {

      if (result.totalRecommendations === 0) {

        toast.info(
          "No new index candidates detected"
        );

        return;
      }

      toast.success(
        `${result.totalRecommendations} index recommendation(s) generated`
      );
    },

    onError: (error: unknown) => {

      if (axios.isAxiosError(error)) {

        toast.error(
          error.response?.data?.message ||
          "Failed to generate recommendations"
        );

        return;
      }

      toast.error(
        "An unexpected error occurred"
      );
    },
  });
};
