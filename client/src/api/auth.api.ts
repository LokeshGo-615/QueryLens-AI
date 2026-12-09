import {
    api,
    authClient,
    waitForRefresh,
} from "./axios";

import type {
    ApiResponse,
    AuthData,
    LoginInput,
    RegisterInput,
    User,
    Session,
} from "../types/auth.types";

export const authApi = {
    login: async (input: LoginInput) => {
        const response =
            await authClient.post<ApiResponse<AuthData>>(
                "/auth/login",
                input
            );

        return response.data.data;
    },

    register: async (input: RegisterInput) => {
        const response =
            await authClient.post<ApiResponse<AuthData>>(
                "/auth/register",
                input
            );

        return response.data.data;
    },

    logout: async () => {
        await waitForRefresh();

        await authClient.post("/auth/logout");
    },

    logoutAll: async () => {
        await api.post("/auth/logout-all");
    },

    me: async () => {
        const response =
            await api.get<ApiResponse<User>>("/auth/me");

        return response.data.data;
    },

    sessions: async () => {
        const response =
            await api.get<ApiResponse<Session[]>>(
                "/auth/sessions"
            );

        return response.data.data;
    },

    revokeSession: async (id: string) => {
        await api.delete(`/auth/sessions/${id}`);
    },
};