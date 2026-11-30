
import { useQuery } from "@tanstack/react-query";
import { healthApi } from "../api/health.api";

export const useHealth = () => {
  return useQuery({
    queryKey: ["health"],
    queryFn: healthApi.check,
    refetchInterval: 30000,
  });
};
