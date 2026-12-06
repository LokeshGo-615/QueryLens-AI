
import {
  useMutation,
} from "@tanstack/react-query";

import { isAxiosError } from "axios";
import { toast } from "sonner";

import {
  optimizationApi,
} from "../api/optimization.api";

export const getOptimizationError = (
  error: unknown
): string => {

  if (isAxiosError(error)) {

    const message =
      error.response?.data?.message;

    if (typeof message === "string") {
      return message;
    }

    if (error.code === "ECONNABORTED") {
      return "The request timed out. Please try again.";
    }
  }

  return error instanceof Error
    ? error.message
    : "An unexpected optimization error occurred";
};

export const useOptimization = () => {

  return useMutation({

    mutationFn: optimizationApi.optimize,

    retry: false,

    onSuccess: () => {

      toast.success(
        "AI optimization report generated"
      );
    },

    onError: (error) => {

      toast.error(
        getOptimizationError(error)
      );
    },

  });
};
