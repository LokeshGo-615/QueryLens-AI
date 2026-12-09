import { create } from "zustand";

import type {
    User,
    AuthData,
} from "../types/auth.types";

interface AuthState {
    user: User | null;
    accessToken: string | null;
    initialized: boolean;
    revision: number;

    setAuth: (data: AuthData) => void;
    clearAuth: () => void;
    setInitialized: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    accessToken: null,
    initialized: false,
    revision: 0,

    setAuth: (data) => set((state) => ({
        user: data.user,
        accessToken: data.accessToken,
        revision: state.revision + 1,
    })),

    clearAuth: () => set((state) => ({
        user: null,
        accessToken: null,
        revision: state.revision + 1,
    })),

    setInitialized: (value) => set({
        initialized: value,
    }),
}));