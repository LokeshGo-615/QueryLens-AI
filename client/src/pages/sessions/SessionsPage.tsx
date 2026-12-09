
import {
    useQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import { ShieldCheck, Monitor } from "lucide-react";

import { toast } from "sonner";

import { authApi } from "../../api/auth.api";
import { useAuthStore } from "../../stores/auth.store";

import {
    getOptimizationError,
} from "../../hooks/useOptimization";

export default function SessionsPage() {
    const queryClient = useQueryClient();

    const userId = useAuthStore(
        (state) => state.user?.id
    );

    const key = ["sessions", userId];

    const sessions = useQuery({
        queryKey: key,
        queryFn: authApi.sessions,
    });

    const clearLocalSession = async () => {
        await queryClient.cancelQueries();

        queryClient.clear();

        useAuthStore.getState().clearAuth();
    };

    const revoke = useMutation({
        mutationFn: ({
            id,
        }: {
            id: string;
            current: boolean;
        }) => authApi.revokeSession(id),

        onSuccess: async (_, variables) => {
            if (variables.current) {
                await clearLocalSession();
                return;
            }

            await queryClient.invalidateQueries({
                queryKey: key,
            });

            toast.success("Session revoked");
        },

        onError: (error) =>
            toast.error(getOptimizationError(error)),
    });

    const logoutAll = useMutation({
        mutationFn: authApi.logoutAll,

        onSuccess: clearLocalSession,

        onError: (error) =>
            toast.error(getOptimizationError(error)),
    });

    return (
        <main className="ql-history-page">
            <div className="ql-history-heading">
                <div>
                    <h1>
                        <ShieldCheck size={25} />
                        Active Sessions
                    </h1>

                    <p>Manage access to your account.</p>
                </div>

                <button
                    className="ql-auth-secondary"
                    disabled={logoutAll.isPending}
                    onClick={() => {
                        if (window.confirm(
                            "Sign out of all sessions?"
                        )) {
                            logoutAll.mutate();
                        }
                    }}
                >
                    Logout all devices
                </button>
            </div>

            {sessions.isPending && (
                <p>Loading sessions...</p>
            )}

            {sessions.isError && (
                <p className="ql-auth-error">
                    {getOptimizationError(sessions.error)}
                </p>
            )}

            {sessions.data?.map((session) => (
                <article
                    className="ql-history-card"
                    key={session.id}
                >
                    <div className="ql-history-card-header">
                        <strong>
                            <Monitor size={18} />
                            {session.current
                                ? "Current session"
                                : "Other session"}
                        </strong>

                        <button
                            className="ql-auth-secondary"
                            disabled={revoke.isPending}
                            onClick={() => {
                                if (window.confirm(
                                    "Revoke this session?"
                                )) {
                                    revoke.mutate({
                                        id: session.id,
                                        current: session.current,
                                    });
                                }
                            }}
                        >
                            Revoke
                        </button>
                    </div>

                    <p>
                        {session.user_agent ?? "Unknown device"}
                    </p>

                    <small>
                        Last refreshed: {
                            new Date(session.last_used_at)
                                .toLocaleString()
                        }
                    </small>

                    <small>
                        Expires: {
                            new Date(session.expires_at)
                                .toLocaleString()
                        }
                    </small>
                </article>
            ))}
        </main>
    );
}
