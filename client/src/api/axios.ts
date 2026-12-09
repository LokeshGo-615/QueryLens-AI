
import axios from "axios";

import type {
    InternalAxiosRequestConfig,
} from "axios";

import { env } from "../config/env";

import { useAuthStore } from "../stores/auth.store";

import type {
    ApiResponse,
    AuthData,
} from "../types/auth.types";

interface RetryConfig
    extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

const options = {
    baseURL: env.VITE_API_URL,
    timeout: 10000,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
};

// Separate client prevents refresh interceptor recursion.
export const authClient = axios.create(options);

export const api = axios.create(options);

let refreshPromise: Promise<AuthData> | null = null;

export const refreshAccessToken = (): Promise<AuthData> => {
    if (!refreshPromise) {
        const revision =
            useAuthStore.getState().revision;

        refreshPromise = authClient
            .post<ApiResponse<AuthData>>("/auth/refresh")
            .then((response) => {
                const data = response.data.data;

                if (
                    useAuthStore.getState().revision !==
                    revision
                ) {
                    throw new Error(
                        "Authentication state changed"
                    );
                }

                useAuthStore.getState().setAuth(data);

                return data;
            })
            .catch((error) => {
                if (
                    useAuthStore.getState().revision ===
                    revision
                ) {
                    useAuthStore.getState().clearAuth();
                }

                throw error;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
};

export const waitForRefresh = async (): Promise<void> => {
    if (refreshPromise) {
        await refreshPromise.catch(() => undefined);
    }
};

api.interceptors.request.use((config) => {
    const token =
        useAuthStore.getState().accessToken;

    if (token) {
        config.headers.Authorization =
            `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const original =
            error.config as RetryConfig | undefined;

        if (
            error.response?.status !== 401 ||
            !original ||
            original._retry ||
            !useAuthStore.getState().user
        ) {
            return Promise.reject(error);
        }

        original._retry = true;

        const userId =
            useAuthStore.getState().user?.id;

        try {
            const currentToken =
                useAuthStore.getState().accessToken;

            const sentToken =
                original.headers.Authorization;

            const token =
                currentToken &&
                sentToken !== `Bearer ${currentToken}`
                    ? currentToken
                    : (await refreshAccessToken())
                        .accessToken;

            if (
                useAuthStore.getState().user?.id !==
                userId
            ) {
                return Promise.reject(error);
            }

            original.headers.Authorization =
                `Bearer ${token}`;

            return api(original);

        } catch (refreshError) {
            return Promise.reject(refreshError);
        }
    }
);
