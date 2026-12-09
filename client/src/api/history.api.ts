import { api } from "./axios";

import type {
    ApiResponse,
} from "../types/auth.types";

import type {
    HistoryResponse,
    HistoryDetails,
    HistoryStats,
    SavedQuery,
} from "../types/history.types";

export const historyApi = {
    list: async (params: {
        page: number;
        limit: number;
        search?: string;
        operation?: string;
        status?: string;
    }) => {
        const response =
            await api.get<ApiResponse<HistoryResponse>>(
                "/history",
                { params }
            );

        return response.data.data;
    },

    details: async (id: string) => {
        const response =
            await api.get<ApiResponse<HistoryDetails>>(
                `/history/${id}`
            );

        return response.data.data;
    },

    stats: async () => {
        const response =
            await api.get<ApiResponse<HistoryStats>>(
                "/history/stats"
            );

        return response.data.data;
    },

    remove: async (id: string) => {
        await api.delete(`/history/${id}`);
    },

    clear: async () => {
        await api.delete("/history");
    },

    saved: async () => {
        const response =
            await api.get<ApiResponse<SavedQuery[]>>(
                "/history/saved"
            );

        return response.data.data;
    },

    save: async (input: {
        datasetId: string;
        title: string;
        description?: string;
        query: string;
    }) => {
        const response =
            await api.post<ApiResponse<SavedQuery>>(
                "/history/saved",
                input
            );

        return response.data.data;
    },

    updateSaved: async (
        id: string,
        input: {
            title?: string;
            description?: string | null;
            query?: string;
            isFavorite?: boolean;
        }
    ) => {
        const response =
            await api.patch<ApiResponse<SavedQuery>>(
                `/history/saved/${id}`,
                input
            );

        return response.data.data;
    },

    removeSaved: async (id: string) => {
        await api.delete(`/history/saved/${id}`);
    },
};