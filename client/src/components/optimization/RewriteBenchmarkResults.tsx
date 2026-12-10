import { useState } from "react";

import {
    TrendingUp,
    TrendingDown,
    Minus,
    Activity,
} from "lucide-react";

import {
    ResponsiveContainer,
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    Cell,
} from "recharts";

import PlanVisualizer from
    "../execution-plan/PlanVisualizer";

import type {
    RewriteBenchmarkResult,
} from "../../types/optimization.types";

interface Props {
    result: RewriteBenchmarkResult;
}

const baselineColor = "#94a3b8";
const optimizedColor = "#6366f1";

const tooltipStyle = {
    background: "var(--surface-raised)",
    border: "1px solid var(--border)",
    borderRadius: 9,
    color: "var(--foreground)",
    fontSize: 12,
};

const axisTickStyle = {
    fill: "var(--muted-foreground)",
    fontSize: 11,
};

const tooltipTextStyle = {
    color: "var(--foreground)",
};

export default function RewriteBenchmarkResults({
    result,
}: Props) {

    const [plan, setPlan] =
        useState<"original" | "optimized">(
            "original"
        );

    const [selectedNodeId, setSelectedNodeId] =
        useState<string | null>(null);

    const comparison = result.comparison;

    const improved =
        comparison.verdict === "improved";

    const regressed =
        comparison.verdict === "regressed";

    const VerdictIcon = improved
        ? TrendingUp
        : regressed
            ? TrendingDown
            : Minus;

    const lineData = result.original.runs.map(
        (run, index) => ({

            run: run.runNumber,

            original: run.executionTimeMs,

            optimized:
                result.optimized.runs[index]
                    ?.executionTimeMs ?? null,
        })
    );

    const barData = [

        {
            name: "Original",
            latency: comparison.baselineMedianMs,
        },

        {
            name: "Optimized",
            latency: comparison.optimizedMedianMs,
        },

    ];

    const activePlan =
        plan === "original"
            ? result.original.executionPlan
            : result.optimized.executionPlan;

    return (

        <section className="ql-opt-benchmark">

            {/* Benchmark heading */}

            <div className="ql-opt-section-header">

                <div className="ql-opt-section-heading">

                    <Activity size={19} />

                    <h3>Rewrite performance</h3>

                </div>

                <span
                    className={
                        improved
                            ? "ql-opt-success"
                            : regressed
                                ? "ql-opt-danger"
                                : "ql-opt-warning"
                    }
                >

                    <VerdictIcon size={16} />

                    {comparison.verdict}

                </span>

            </div>

            {/* Benchmark metrics */}

            <div className="ql-opt-metrics">

                <div className="ql-opt-metric">

                    <span>Original median</span>

                    <strong>

                        {comparison.baselineMedianMs
                            .toFixed(3)} ms

                    </strong>

                </div>

                <div className="ql-opt-metric">

                    <span>Optimized median</span>

                    <strong>

                        {comparison.optimizedMedianMs
                            .toFixed(3)} ms

                    </strong>

                </div>

                <div className="ql-opt-metric">

                    <span>Latency reduction</span>

                    <strong
                        className={
                            improved
                                ? "ql-opt-success"
                                : regressed
                                    ? "ql-opt-danger"
                                    : ""
                        }
                    >

                        {comparison.improvementPercentage
                            === null
                            ? "—"
                            : `${comparison.improvementPercentage.toFixed(2)}%`
                        }

                    </strong>

                </div>

                <div className="ql-opt-metric">

                    <span>Speedup</span>

                    <strong>

                        {comparison.speedup === null
                            ? "—"
                            : `${comparison.speedup.toFixed(2)}×`
                        }

                    </strong>

                </div>

            </div>

            {/* Benchmark charts */}

            <div className="ql-opt-charts">

                {/* Median execution time */}

                <div className="ql-opt-chart">

                    <h4>Median execution time</h4>

                    <ResponsiveContainer
                        width="100%"
                        height={240}
                    >

                        <BarChart data={barData}>

                            <CartesianGrid
                                stroke="var(--border)"
                                strokeDasharray="4 4"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="name"
                                tick={axisTickStyle}
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                tick={axisTickStyle}
                                axisLine={false}
                                tickLine={false}
                                unit=" ms"
                            />

                            <Tooltip
                                contentStyle={tooltipStyle}
                                labelStyle={tooltipTextStyle}
                                itemStyle={tooltipTextStyle}
                                cursor={{
                                    fill: "var(--border)",
                                    fillOpacity: 0.2,
                                }}
                            />

                            <Bar
                                dataKey="latency"
                                name="Median latency"
                                radius={[6, 6, 0, 0]}
                                maxBarSize={70}
                            >

                                <Cell fill={baselineColor} />

                                <Cell fill={optimizedColor} />

                            </Bar>

                        </BarChart>

                    </ResponsiveContainer>

                </div>

                {/* Execution time per run */}

                <div className="ql-opt-chart">

                    <h4>Execution time per run</h4>

                    <ResponsiveContainer
                        width="100%"
                        height={240}
                    >

                        <LineChart data={lineData}>

                            <CartesianGrid
                                stroke="var(--border)"
                                strokeDasharray="4 4"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="run"
                                tick={axisTickStyle}
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                tick={axisTickStyle}
                                axisLine={false}
                                tickLine={false}
                                unit=" ms"
                            />

                            <Tooltip
                                contentStyle={tooltipStyle}
                                labelStyle={tooltipTextStyle}
                                itemStyle={tooltipTextStyle}
                                cursor={{
                                    stroke: "var(--border-strong)",
                                }}
                            />

                            <Legend
                                formatter={(value) => (
                                    <span
                                        style={{
                                            color: "var(--muted-foreground)",
                                            fontSize: 12,
                                        }}
                                    >
                                        {value}
                                    </span>
                                )}
                            />

                            <Line
                                type="monotone"
                                dataKey="original"
                                name="Original"
                                stroke={baselineColor}
                                strokeWidth={2}
                            />

                            <Line
                                type="monotone"
                                dataKey="optimized"
                                name="Optimized"
                                stroke={optimizedColor}
                                strokeWidth={2}
                            />

                        </LineChart>

                    </ResponsiveContainer>

                </div>

            </div>

            {/* Detailed benchmark statistics */}

            <div className="ql-opt-table-wrapper">

                <table className="ql-opt-table">

                    <thead>

                        <tr>
                            <th>Statistic</th>
                            <th>Original</th>
                            <th>Optimized</th>
                        </tr>

                    </thead>

                    <tbody>

                        {([
                            ["Minimum", "min"],
                            ["Maximum", "max"],
                            ["Mean", "mean"],
                            ["Median", "median"],
                            ["P95", "p95"],
                            ["Std. deviation", "standardDeviation"],
                        ] as const).map(([label, key]) => (

                            <tr key={key}>

                                <td>{label}</td>

                                <td>

                                    {result.original.statistics[key]
                                        .toFixed(3)} ms

                                </td>

                                <td>

                                    {result.optimized.statistics[key]
                                        .toFixed(3)} ms

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            {/* Benchmark metadata */}

            <div className="ql-opt-meta">

                <span>
                    {result.iterations} measured runs per query
                </span>

                <span>
                    {result.warmupRuns} warm-up runs per query
                </span>

            </div>

            {/* Execution plan comparison */}

            <div className="ql-opt-section-header">

                <h3>Execution plan comparison</h3>

                <div className="ql-opt-tabs">

                    <button
                        type="button"
                        className={
                            plan === "original"
                                ? "active"
                                : ""
                        }
                        onClick={() => {

                            setPlan("original");
                            setSelectedNodeId(null);

                        }}
                    >
                        Original
                    </button>

                    <button
                        type="button"
                        className={
                            plan === "optimized"
                                ? "active"
                                : ""
                        }
                        onClick={() => {

                            setPlan("optimized");
                            setSelectedNodeId(null);

                        }}
                    >
                        Optimized
                    </button>

                </div>

            </div>

            <div className="ql-opt-plan">

                <PlanVisualizer
                    key={plan}
                    root={activePlan}
                    bottlenecks={[]}
                    selectedNodeId={selectedNodeId}
                    onSelectNode={(node) => {
                        setSelectedNodeId(node.id);
                    }}
                />

            </div>

            <p className="ql-opt-muted">

                PostgreSQL EXPLAIN ANALYZE execution times.
                Network transfer and client rendering times
                are not included.

            </p>

        </section>
    );
}