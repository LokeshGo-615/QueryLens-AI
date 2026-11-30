
import { api } from "./axios";

export interface HealthResponse {
  success: boolean;
  message: string;
  uptime: number;
  timestamp: string;
}

export const healthApi = {
  check: async (): Promise<HealthResponse> => {
    const response = await api.get<HealthResponse>("/health");

    return response.data;
  },
};
