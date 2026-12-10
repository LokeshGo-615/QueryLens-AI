import { useState } from "react";

import {
    useQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import PageHeader from
  "../../components/workspace/PageHeader";

import EmptyState from
  "../../components/ui/EmptyState";

import ErrorState from
  "../../components/ui/ErrorState";

import SearchToolbar from
  "../../components/ui/SearchToolbar";

import { useNavigate } from "react-router-dom";

import {
    Trash2,
    ArrowUpRight,
    Bookmark,
    RefreshCw,
} from "lucide-react";

import { toast } from "sonner";

import { historyApi } from "../../api/history.api";

import { useAuthStore } from "../../stores/auth.store";

import {
    getOptimizationError,
} from "../../hooks/useOptimization";

export default function HistoryPage() {
    const navigate = useNavigate();

    const queryClient = useQueryClient();

    const userId = useAuthStore(
        (state) => state.user?.id
    );

    const [page, setPage] = useState(1);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [operation, setOperation] = useState("");
    const [status, setStatus] = useState("");

    const [selectedId, setSelectedId] =
        useState<string | null>(null);

    const history = useQuery({
        queryKey: [
            "history",
            userId,
            page,
            search,
            operation,
            status,
        ],

        queryFn: () => historyApi.list({
            page,
            limit: 20,
            search: search || undefined,
            operation: operation || undefined,
            status: status || undefined,
        }),

        staleTime: 0,
    });

    const stats = useQuery({
        queryKey: ["history-stats", userId],
        queryFn: historyApi.stats,
        staleTime: 0,
    });

    const details = useQuery({
        queryKey: ["history-details", userId, selectedId],

        queryFn: () => historyApi.details(selectedId!),

        enabled: Boolean(selectedId),
    });

    const invalidateHistory = async () => {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: ["history", userId],
            }),

            queryClient.invalidateQueries({
                queryKey: ["history-stats", userId],
            }),
        ]);
    };

    const remove = useMutation({
        mutationFn: historyApi.remove,

        onSuccess: async () => {
            setSelectedId(null);
            await invalidateHistory();
            toast.success("History entry deleted");
        },

        onError: (error) =>
            toast.error(getOptimizationError(error)),
    });

    const clear = useMutation({
        mutationFn: historyApi.clear,

        onSuccess: async () => {
            setPage(1);
            setSelectedId(null);
            await invalidateHistory();
            toast.success("History cleared");
        },

        onError: (error) =>
            toast.error(getOptimizationError(error)),
    });

    const save = useMutation({
        mutationFn: historyApi.save,

        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: ["saved-queries", userId],
            });

            toast.success("Query saved");
        },

        onError: (error) =>
            toast.error(getOptimizationError(error)),
    });

    const metrics = [
        {
            label: "Total operations",
            value: stats.data?.total_queries,
        },
        {
            label: "Analyses",
            value: stats.data?.analyses,
        },
        {
            label: "AI optimizations",
            value: stats.data?.optimizations,
        },
        {
            label: "Benchmarks",
            value: stats.data?.benchmarks,
        },
    ];

    return (
        <main className="ql-v2-page ql-history-page">

            <div className="ql-history-heading">
                <PageHeader
                    title="Query History"
                    description="Review previous SQL executions, analyses and optimization reports."
                />

                <button
                    className="ql-auth-secondary"
                    disabled={clear.isPending}
                    onClick={() => {
                        if (window.confirm(
                            "Delete all your query history?"
                        )) {
                            clear.mutate();
                        }
                    }}
                >
                    <Trash2 size={16} />
                    Clear history
                </button>
            </div>

            <div className="ql-history-metrics">
                {metrics.map((metric) => (
                    <div key={metric.label}>
                        <span>{metric.label}</span>

                        <strong>
                            {metric.value ?? "—"}
                        </strong>
                    </div>
                ))}
            </div>

            {stats.isError && (
                <ErrorState message="Unable to load statistics." onRetry={() => { void stats.refetch(); }} />
            )}

            <form
                className="ql-history-filters"
                onSubmit={(event) => {
                    event.preventDefault();
                    setPage(1);
                    setSearch(searchInput);
                }}
            >
                <SearchToolbar
                    value={searchInput}
                    onChange={(value) => {
                        setSearchInput(value.slice(0, 200));
                        if (!value) {
                            setSearch("");
                            setPage(1);
                        }
                    }}
                    placeholder="Search query history..."
                />

                <button type="submit" className="ql-auth-secondary">
                    Search
                </button>

                <select
                    value={operation}
                    onChange={(e) => {
                        setOperation(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">All operations</option>
                    <option value="execute">Execute</option>
                    <option value="analyze">Analysis</option>
                    <option value="index_recommendation">
                        Index advisor
                    </option>
                    <option value="benchmark">Benchmark</option>
                    <option value="optimize">AI optimization</option>
                    <option value="verify">Verification</option>
                </select>

                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">All statuses</option>
                    <option value="success">Success</option>
                    <option value="failed">Failed</option>
                </select>

                <button
                    type="button"
                    className="ql-auth-secondary"
                    onClick={() => {
                        void history.refetch();
                        void stats.refetch();
                    }}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </form>

            {history.isPending && (
                <p>Loading query history...</p>
            )}

            {history.isError && (
                <ErrorState message={getOptimizationError(history.error)} onRetry={() => { void history.refetch(); }} />
            )}

            {history.isSuccess && history.data.items.length === 0 && (
                <EmptyState
                    title={search || operation || status ? "No matching history entries" : "No query history"}
                    description={search || operation || status
                        ? "Try changing your search or filters."
                        : "Execute or analyze a query to see your activity here."}
                />
            )}

            {history.isSuccess && history.data.items.length > 0 && (
                <div className="ql-v2-table-container">
            {history.data?.items.map((item) => (
                <article
                    className="ql-history-card"
                    key={item.id}
                >
                    <div className="ql-history-card-header">
                        <strong>
                            {item.operation.replace(/_/g, " ")}
                        </strong>

                        <span className={
                            `ql-history-status ${item.status}`
                        }>
                            {item.status}
                        </span>
                    </div>

                    <pre>{item.query_text}</pre>

                    <small>
                        {new Date(item.created_at)
                            .toLocaleString()}

                        {" · "}

                        {item.execution_time_ms === null
                            ? "No execution timing"
                            : `${item.execution_time_ms
                                .toFixed(3)} ms`}
                    </small>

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
                            <ArrowUpRight size={15} />
                            Open SQL
                        </button>

                        <button
                            className="ql-auth-secondary"
                            onClick={() =>
                                setSelectedId(item.id)
                            }
                        >
                            View report
                        </button>

                        <button
                            className="ql-auth-secondary"
                            disabled={save.isPending}
                            onClick={() => {
                                const title = window.prompt(
                                    "Enter a title for this query"
                                );

                                if (title?.trim()) {
                                    save.mutate({
                                        datasetId: item.dataset_id,
                                        title: title.trim(),
                                        query: item.query_text,
                                    });
                                }
                            }}
                        >
                            <Bookmark size={15} />
                            Save
                        </button>

                        <button
                            className="ql-auth-secondary"
                            disabled={remove.isPending}
                            onClick={() => {
                                if (window.confirm(
                                    "Delete this history entry?"
                                )) {
                                    remove.mutate(item.id);
                                }
                            }}
                        >
                            <Trash2 size={15} />
                            Delete
                        </button>
                    </div>
                </article>
            ))}

                </div>
            )}

            <div className="ql-history-pagination">
                <button
                    className="ql-auth-secondary"
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                >
                    Previous
                </button>

                <span>
                    Page {page} of {
                        Math.max(
                            1,
                            history.data?.pagination.totalPages ?? 1
                        )
                    }
                </span>

                <button
                    className="ql-auth-secondary"
                    disabled={
                        page >=
                        (history.data?.pagination.totalPages ?? 1)
                    }
                    onClick={() => setPage(page + 1)}
                >
                    Next
                </button>
            </div>

            {selectedId && (
                <div className="ql-history-modal">
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-label="Query report"
                        className="ql-history-dialog"
                    >
                        <div className="ql-history-card-header">
                            <h2>Stored report</h2>

                            <button
                                className="ql-auth-secondary"
                                onClick={() => setSelectedId(null)}
                            >
                                Close
                            </button>
                        </div>

                        {details.isPending && (
                            <p>Loading report...</p>
                        )}

                        {details.isError && (
                            <ErrorState message="Unable to load report." onRetry={() => { void details.refetch(); }} />
                        )}

                        {details.data && (
                            <>
                                <pre>
                                    {details.data.query_text}
                                </pre>

                                {details.data.reports.length === 0 && (
                                    <p>
                                        No detailed report was stored.
                                    </p>
                                )}

                                {details.data.reports.map((report) => (
                                    <section key={report.id}>
                                        <h3>{report.reportType}</h3>

                                        <pre>
                                            {JSON.stringify(
                                                report.reportData,
                                                null,
                                                2
                                            )}
                                        </pre>
                                    </section>
                                ))}
                            </>
                        )}
                    </section>
                </div>
            )}

        </main>
    );
}
