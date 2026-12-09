
import {
    NavLink,
    Outlet,
} from "react-router-dom";

import {
    Database,
    Terminal,
    History,
    Bookmark,
    ShieldCheck,
    LogOut,
} from "lucide-react";
import ThemeSwitcher from "../ui/ThemeSwitcher";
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

const links = [
    {
        to: "/playground",
        label: "Playground",
        icon: Terminal,
    },
    {
        to: "/history",
        label: "History",
        icon: History,
    },
    {
        to: "/saved",
        label: "Saved Queries",
        icon: Bookmark,
    },
    {
        to: "/sessions",
        label: "Sessions",
        icon: ShieldCheck,
    },
];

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
            toast.error(getOptimizationError(error));
        },
    });

    return (
        <div className="ql-workspace">
            <aside className="ql-workspace-sidebar">
                <div className="ql-workspace-brand">
                    <Database size={24} />
                    QueryLens AI
                </div>

                <span className="ql-workspace-label">
                    WORKSPACE
                </span>

                <nav>
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) =>
                                isActive ? "active" : ""
                            }
                        >
                            <link.icon size={18} />
                            {link.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="ql-workspace-user">
                    <strong>{user?.name}</strong>

                    <small>{user?.email}</small>
                    <ThemeSwitcher />

                    <button
                        className="ql-auth-secondary"
                        disabled={logout.isPending}
                        onClick={() => logout.mutate()}
                    >
                        <LogOut size={16} />

                        {logout.isPending
                            ? "Signing out..."
                            : "Logout"}
                    </button>
                </div>
            </aside>

            <div className="ql-workspace-content">
                <Outlet />
            </div>
        </div>
    );
}
