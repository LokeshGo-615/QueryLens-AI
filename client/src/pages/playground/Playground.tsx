
import { useState } from "react";

import Editor from "@monaco-editor/react";

import IndexAdvisor from
    "../../components/index-advisor/IndexAdvisor";

import {
    Database,
    Activity,
    LoaderCircle,
    RotateCcw,
    AlertTriangle,
} from "lucide-react";

import {
    useAnalyzeQuery,
} from "../../hooks/useAnalyzeQuery";

import PlanVisualizer from
    "../../components/execution-plan/PlanVisualizer";

import NodeDetails from
    "../../components/execution-plan/NodeDetails";

import AnalysisMetrics from
    "../../components/execution-plan/AnalysisMetrics";

import type {
    ExecutionPlanNode,
} from "../../types/analysis.types";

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
];

export default function Playground() {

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

    const handleAnalyze = () => {

        if (!query.trim() || isPending) return;

        setSelectedNode(null);

        mutate(
            {
                datasetId: "ecommerce",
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

    const handleReset = () => {
        setQuery(DEFAULT_QUERY);
        setSelectedNode(null);
        reset();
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

                <section className="ql-page-title">
                    <div>
                        <span className="ql-eyebrow">
                            PERFORMANCE WORKSPACE
                        </span>

                        <h1>SQL Playground</h1>

                        <p>
                            Analyze queries and understand
                            how PostgreSQL executes them.
                        </p>
                    </div>

                    <div className="ql-dataset">
                        <Database size={16} />
                        E-Commerce Dataset
                    </div>
                </section>

                <section className="ql-panel">

                    <div className="ql-panel-heading">
                        <h2>SQL Editor</h2>

                        <span>PostgreSQL</span>
                    </div>

                    <div className="ql-examples">

                        {EXAMPLE_QUERIES.map((example) => (
                            <button
                                key={example.label}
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
                        theme="vs-dark"
                        value={query}
                        onChange={(value) =>
                            setQuery(value ?? "")
                        }
                        options={{
                            minimap: {
                                enabled: false,
                            },
                            fontSize: 14,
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
                                className="ql-secondary-button"
                                disabled={isPending}
                                onClick={handleReset}
                            >
                                <RotateCcw size={16} />
                                Reset
                            </button>

                            <button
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

                        <AnalysisMetrics analysis={data} />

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

                        <IndexAdvisor
                            key={data.analyzedAt}
                            datasetId={data.datasetId}
                            query={data.query}
                        />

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
                                            <strong>{item.title}</strong>
                                            <small>
                                                {item.severity.toUpperCase()}
                                            </small>
                                            <p>{item.description}</p>
                                            <p>{item.recommendation}</p>
                                        </div>
                                    ))
                                )}

                            </div>

                        </section>
                    </>
                )}

            </main>

        </div>
    );
}
