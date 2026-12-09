
import {
    useQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import { useNavigate } from "react-router-dom";

import {
    Bookmark,
    Star,
    Trash2,
    ArrowUpRight,
} from "lucide-react";

import { toast } from "sonner";

import { historyApi } from "../../api/history.api";
import { useAuthStore } from "../../stores/auth.store";

import {
    getOptimizationError,
} from "../../hooks/useOptimization";

export default function SavedQueriesPage() {
    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const userId = useAuthStore(
        (state) => state.user?.id
    );

    const key = ["saved-queries", userId];

    const saved = useQuery({
        queryKey: key,
        queryFn: historyApi.saved,
    });

    const update = useMutation({
        mutationFn: ({
            id,
            isFavorite,
        }: {
            id: string;
            isFavorite: boolean;
        }) => historyApi.updateSaved(id, { isFavorite }),

        onSuccess: () =>
            queryClient.invalidateQueries({
                queryKey: key,
            }),

        onError: (error) =>
            toast.error(getOptimizationError(error)),
    });

    const remove = useMutation({
        mutationFn: historyApi.removeSaved,

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: key,
            });

            toast.success("Saved query deleted");
        },

        onError: (error) =>
            toast.error(getOptimizationError(error)),
    });

    return (
        <main className="ql-history-page">
            <div className="ql-history-heading">
                <div>
                    <h1>
                        <Bookmark size={25} />
                        Saved Queries
                    </h1>

                    <p>Your personal SQL collection.</p>
                </div>
            </div>

            {saved.isPending && (
                <p>Loading saved queries...</p>
            )}

            {saved.isError && (
                <p className="ql-auth-error">
                    {getOptimizationError(saved.error)}
                </p>
            )}

            {saved.data?.length === 0 && (
                <div className="ql-history-card">
                    Save a query from your history or playground.
                </div>
            )}

            {saved.data?.map((item) => (
                <article
                    className="ql-history-card"
                    key={item.id}
                >
                    <div className="ql-history-card-header">
                        <h3>{item.title}</h3>

                        <button
                            className="ql-auth-secondary"
                            disabled={update.isPending}
                            aria-label="Toggle favorite"
                            onClick={() => update.mutate({
                                id: item.id,
                                isFavorite: !item.is_favorite,
                            })}
                        >
                            <Star
                                size={18}
                                fill={
                                    item.is_favorite
                                        ? "#eab308"
                                        : "none"
                                }
                            />
                        </button>
                    </div>

                    {item.description && (
                        <p>{item.description}</p>
                    )}

                    <pre>{item.query_text}</pre>

                    <div className="ql-history-actions">
                        <button
                            className="ql-auth-secondary"
                            onClick={() =>
                                navigate("/playground", {
                                    state: {
                                        query: item.query_text,
                                    },
                                })
                            }
                        >
                            <ArrowUpRight size={16} />
                            Open SQL
                        </button>

                        <button
                            className="ql-auth-secondary"
                            disabled={remove.isPending}
                            onClick={() => {
                                if (window.confirm(
                                    "Delete this saved query?"
                                )) {
                                    remove.mutate(item.id);
                                }
                            }}
                        >
                            <Trash2 size={16} />
                            Delete
                        </button>
                    </div>
                </article>
            ))}
        </main>
    );
}
