
import { Outlet } from "react-router-dom";

import WorkspaceShell from "../workspace/WorkspaceShell";

import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import { authApi } from "../../api/auth.api";

import { useAuthStore } from "../../stores/auth.store";

import {
    getOptimizationError,
} from "../../hooks/useOptimization";

export default function WorkspaceLayout() {

    const user = useAuthStore(
        (state) => state.user
    );

    const queryClient = useQueryClient();

    const logout = useMutation({

        mutationFn: authApi.logout,

        onSuccess: async () => {

            await queryClient.cancelQueries();

            queryClient.clear();

            useAuthStore.getState().clearAuth();

            toast.success("Logged out");
        },

        onError: (error) => {

            toast.error(
                getOptimizationError(error)
            );
        },
    });

    const handleLogout = () => {

        if (!logout.isPending) {
            logout.mutate();
        }
    };

    if (!user) {
        return null;
    }

    return (
        <WorkspaceShell
            userName={user.name}
            onLogout={handleLogout}
        >
            <Outlet />
        </WorkspaceShell>
    );
}