import { useEffect, useState } from "react";
import { toast } from "sonner";

import { useLocation } from "react-router-dom";

import SqlEditor from
    "../../components/playground/SqlEditor";

import PageHeader from "../../components/workspace/PageHeader";
import SchemaExplorer from "../../components/playground/SchemaExplorer";
import { useDatasetSchema } from "../../hooks/useDatasetSchema";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import "../../styles/playground.css";

import {
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import { historyApi } from "../../api/history.api";

import { useAuthStore } from "../../stores/auth.store";

import {
    Database,
    Activity,
    LoaderCircle,
    RotateCcw,
    Bookmark,
} from "lucide-react";

import IndexAdvisor from
    "../../components/index-advisor/IndexAdvisor";

import OptimizationPanel from
    "../../components/optimization/OptimizationPanel";

import { useAnalyzeQuery } from
    "../../hooks/useAnalyzeQuery";

import PlanVisualizer from
    "../../components/execution-plan/PlanVisualizer";

import NodeDetails from
    "../../components/execution-plan/NodeDetails";

import AnalysisMetrics from
    "../../components/execution-plan/AnalysisMetrics";

import type { ExecutionPlanNode } from
    "../../types/analysis.types";

const DATASET_ID = "ecommerce";

const DEFAULT_QUERY = `SELECT *
FROM orders
WHERE customer_id = 105;`;

const EXAMPLE_QUERIES = [
    {
        label: "Sequential Scan",
        query: `SELECT *
FROM orders
WHERE customer_id = 105;`,
    },
    {
        label: "Index Scan",
        query: `SELECT *
FROM orders
WHERE id = 105;`,
    },
    {
        label: "JOIN Query",
        query: `SELECT c.name, o.total_amount
FROM customers c
JOIN orders o
ON c.id = o.customer_id;`,
    },
    {
        label: "Aggregation",
        query: `SELECT status, COUNT(*) AS total
FROM orders
GROUP BY status;`,
    },
    {
        label: "Sorting",
        query: `SELECT *
FROM order_items
ORDER BY unit_price DESC;`,
    },
    {
        label: "AI Rewrite",
        query: `SELECT *
FROM orders
WHERE customer_id + 0 = 105;`,
    },
];

export default function Playground() {
    const schema = useDatasetSchema();

    const [query, setQuery] =
        useState(DEFAULT_QUERY);

    const [selectedNode, setSelectedNode] =
        useState<ExecutionPlanNode | null>(null);

    const {
        mutate,
        data,
        isPending,
        isError,
        reset,
    } = useAnalyzeQuery();

    const location = useLocation();

    const queryClient = useQueryClient();

    const userId = useAuthStore(
        (state) => state.user?.id
    );

    useEffect(() => {
        const restoredQuery = location.state?.query;

        if (
            typeof restoredQuery === "string" &&
            restoredQuery.trim() &&
            restoredQuery.length <= 10000
        ) {
            setQuery(restoredQuery);
            setSelectedNode(null);
            reset();
        }
    }, [location.key, location.state, reset]);

    const saveQueryMutation = useMutation({
        mutationFn: (title: string) =>
            historyApi.save({
                datasetId: DATASET_ID,
                title,
                query,
            }),

        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: ["saved-queries", userId],
            });

            toast.success("Query saved successfully");
        },

        onError: () => {
            toast.error("Unable to save query");
        },
    });

    const handleSaveQuery = () => {
        if (!query.trim()) return;

        const title = window.prompt(
            "Enter a title for your query"
        );

        if (title?.trim()) {
            saveQueryMutation.mutate(title.trim());
        }
    };

    // Analyze SQL query
    const handleAnalyze = () => {

        if (!query.trim() || isPending) return;

        setSelectedNode(null);

        mutate(
            {
                datasetId: DATASET_ID,
                query,
            },
            {
                onSuccess: (result) => {
                    setSelectedNode(
                        result.executionPlan
                    );
                },
            }
        );
    };

    // Reset SQL editor and analysis
    const handleReset = () => {

        setQuery(DEFAULT_QUERY);
        setSelectedNode(null);
        reset();
    };

    // Apply AI-generated verified SQL rewrite
    const handleApplyOptimizedQuery = (
        optimizedQuery: string
    ) => {

        if (isPending) {
            toast.warning(
                "Wait for the current analysis to finish."
            );
            return;
        }

        if (!optimizedQuery.trim()) {
            toast.error(
                "Optimized query is empty."
            );
            return;
        }

        setQuery(optimizedQuery);

        setSelectedNode(null);

        reset();

        toast.success(
            "Rewrite applied. Run analysis to inspect the new query."
        );
    };

    return (

        <div className="ql-v2-page">
            <PageHeader
                title="SQL Playground"
                description="Analyze, optimize and understand PostgreSQL query performance."
                actions={<span className="ql-v2-dataset-label"><Database size={16} /> E-Commerce Dataset</span>}
            />
            <div className="ql-v2-playground-layout">
                <SchemaExplorer
                    tables={schema.data?.tables ?? []}
                    datasetName="E-Commerce"
                    loading={schema.isPending}
                    error={schema.isError ? "Unable to load database schema." : undefined}
                />
                <div className="ql-v2-playground-main">
                {/* SQL Editor */}

                <section className="ql-panel">

                    <div className="ql-panel-heading">

                        <h2>SQL Editor</h2>

                        <span>PostgreSQL</span>

                    </div>

                    <div className="ql-v2-query-toolbar ql-examples">

                        {EXAMPLE_QUERIES.map((example) => (

                            <button

                                key={example.label}

                                type="button"

                                className="ql-example-button"

                                disabled={isPending}

                                onClick={() =>
                                    setQuery(example.query)
                                }

                            >

                                {example.label}

                            </button>

                        ))}

                    </div>

                    <SqlEditor
                        query={query}
                        onChange={setQuery}
                        disabled={isPending}
                        onRun={handleAnalyze}
                    />

                    <div className="ql-v2-query-toolbar">

                        <span className="ql-muted">

                            Read-only lab queries

                        </span>

                        <div className="ql-actions">

                            <button

                                type="button"

                                className="ql-secondary-button"

                                disabled={isPending}

                                onClick={handleReset}

                            >

                                <RotateCcw size={16} />

                                Reset

                            </button>

                            <button
                                type="button"
                                className="ql-secondary-button"
                                disabled={
                                    !query.trim() ||
                                    saveQueryMutation.isPending
                                }
                                onClick={handleSaveQuery}
                            >
                                <Bookmark size={16} />

                                {saveQueryMutation.isPending
                                    ? "Saving..."
                                    : "Save Query"}
                            </button>

                            <button

                                type="button"

                                className="ql-primary-button"

                                disabled={
                                    isPending || !query.trim()
                                }

                                onClick={handleAnalyze}

                            >

                                {isPending ? (

                                    <LoaderCircle

                                        size={17}

                                        className="ql-spinner"

                                    />

                                ) : (

                                    <Activity size={17} />

                                )}

                                {isPending
                                    ? "Analyzing..."
                                    : "Analyze Query"}

                            </button>

                        </div>

                    </div>

                </section>

                {/* Analysis loading state */}

                {isPending && (

                    <div className="ql-panel ql-empty">

                        <LoaderCircle

                            className="ql-spinner"

                            size={30}

                        />

                        <h3>Analyzing execution plan</h3>

                        <p>

                            PostgreSQL is collecting
                            performance statistics.

                        </p>

                    </div>

                )}

                {/* Analysis error state */}
                {isError && !isPending && (
                    <ErrorState
                        title="Query analysis failed"
                        message="Check the SQL syntax and backend connection, then retry."
                        onRetry={handleAnalyze}
                    />
                )}

                {/* Analysis empty state */}
                {!data && !isPending && !isError && (
                    <EmptyState
                        title="Ready to analyze"
                        description="Write a SQL query and click Analyze Query to get started."
                        icon={<Activity size={26} />}
                    />
                )}

                {/* Analysis results */}

                {data && !isPending && !isError && (

                    <>

                        <div className="ql-analyzed-query">

                            <span>Analyzed SQL</span>

                            <pre>{data.query}</pre>

                            {query.trim() !== data.query.trim() && (

                                <p>

                                    Editor query has changed.
                                    Analyze again for updated results.

                                </p>

                            )}

                        </div>

                        {/* Analysis metrics */}

                        <AnalysisMetrics metrics={data.metrics} />

                        {/* Execution plan and node details */}

                        <div className="ql-analysis-grid">

                            <PlanVisualizer
                                key={data.analyzedAt}
                                root={data.executionPlan}
                                bottlenecks={data.bottlenecks}
                                selectedNodeId={selectedNode?.id ?? null}
                                onSelectNode={setSelectedNode}
                            />

                            <NodeDetails
                                node={selectedNode}
                                bottlenecks={data.bottlenecks}
                            />

                        </div>

                        {/* Index Advisor and Performance Lab */}

                        <IndexAdvisor

                            key={data.analyzedAt}

                            datasetId={data.datasetId}

                            query={data.query}

                        />

                        {/* Performance findings */}

                        <section className="ql-panel">

                            <div className="ql-panel-heading">

                                <h2>All Performance Findings</h2>

                                <span>

                                    {data.bottlenecks.length} findings

                                </span>

                            </div>

                            <div className="ql-findings">

                                {data.bottlenecks.length === 0 ? (

                                    <p className="ql-muted">

                                        No issues detected by
                                        current analysis rules.

                                    </p>

                                ) : (

                                    data.bottlenecks.map((item) => (

                                        <div

                                            key={item.id}

                                            className={`ql-finding ql-${item.severity}`}

                                        >

                                            <strong>

                                                {item.title}

                                            </strong>

                                            <small>

                                                {item.severity.toUpperCase()}

                                            </small>

                                            <p>

                                                {item.description}

                                            </p>

                                            <p>

                                                {item.recommendation}

                                            </p>

                                        </div>

                                    ))

                                )}

                            </div>

                        </section>

                    </>

                )}

                {/* AI Optimization Studio */}

                <OptimizationPanel

                    datasetId={DATASET_ID}

                    query={query}

                    onApplyQuery={handleApplyOptimizedQuery}

                />

                </div>
            </div>

        </div>

    );
}
