import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { toast } from "sonner";
import {
    useThemeStore,
} from "../../stores/theme.store";

import { useLocation } from "react-router-dom";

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
    AlertTriangle,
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

    const [query, setQuery] =
        useState(DEFAULT_QUERY);

    const [selectedNode, setSelectedNode] =
        useState<ExecutionPlanNode | null>(null);

    const resolvedTheme = useThemeStore(
        (state) => state.resolvedTheme
    );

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

        <div className="ql-app">

            <header className="ql-header">

                <div className="ql-brand">

                    <Database size={26} />

                    <span>QueryLens</span>

                </div>

                <span className="ql-muted">
                    SQL Intelligence Platform
                </span>

            </header>

            <main className="ql-main">

                {/* Page heading */}

                <section className="ql-page-title">

                    <div>

                        <span className="ql-eyebrow">
                            PERFORMANCE WORKSPACE
                        </span>

                        <h1>SQL Playground</h1>

                        <p>
                            Analyze, optimize and understand
                            how PostgreSQL executes your queries.
                        </p>

                    </div>

                    <div className="ql-dataset">

                        <Database size={16} />

                        E-Commerce Dataset

                    </div>

                </section>

                {/* SQL Editor */}

                <section className="ql-panel">

                    <div className="ql-panel-heading">

                        <h2>SQL Editor</h2>

                        <span>PostgreSQL</span>

                    </div>

                    <div className="ql-examples">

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

                    <Editor

                        height="260px"

                        defaultLanguage="sql"

                        theme={resolvedTheme === "dark" ? "vs-dark" : "light"}

                        value={query}

                        onChange={(value) =>
                            setQuery(value ?? "")
                        }

                        options={{

                            minimap: {
                                enabled: false,
                            },

                            fontFamily: "'Geist Mono Variable', monospace",
                            fontSize: 14,
                            lineHeight: 24,
                            fontLigatures: true,
                            smoothScrolling: true,
                            cursorSmoothCaretAnimation: "on",

                            automaticLayout: true,

                            scrollBeyondLastLine: false,

                            padding: {
                                top: 16,
                                bottom: 16,
                            },

                            wordWrap: "on",

                            readOnly: isPending,

                        }}

                    />

                    <div className="ql-editor-footer">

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

                    <div className="ql-panel ql-empty">

                        <AlertTriangle

                            size={30}

                            color="#ef4444"

                        />

                        <h3>Query analysis failed</h3>

                        <p>

                            Check the SQL syntax and
                            backend connection, then retry.

                        </p>

                    </div>

                )}

                {/* Analysis empty state */}

                {!data && !isPending && !isError && (

                    <div className="ql-panel ql-empty">

                        <Activity size={35} />

                        <h3>Ready to analyze</h3>

                        <p>

                            Write a SQL query and click
                            Analyze Query to get started.

                        </p>

                    </div>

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

                        <AnalysisMetrics analysis={data} />

                        {/* Execution plan and node details */}

                        <div className="ql-analysis-grid">

                            <PlanVisualizer

                                key={data.analyzedAt}

                                root={data.executionPlan}

                                bottlenecks={data.bottlenecks}

                                selectedNodeId={
                                    selectedNode?.id ?? null
                                }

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

            </main>

        </div>

    );
}
