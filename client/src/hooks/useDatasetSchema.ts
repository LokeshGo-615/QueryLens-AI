import { useQuery } from "@tanstack/react-query";

import { api } from "../api/axios";

import type {
  DatasetSchema,
} from "../types/datasets.types";

export function useDatasetSchema() {
  return useQuery({
    queryKey: ["datasets", "schema"],

    queryFn: async () => {
      const response = await api.get<{
        success: boolean;
        data: DatasetSchema;
      }>("/datasets/schema");

      return response.data.data;
    },

    staleTime: 60_000,
  });
}