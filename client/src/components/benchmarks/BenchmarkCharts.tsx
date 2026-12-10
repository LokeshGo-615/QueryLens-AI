import {
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell,
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
} from "recharts";

import type {
    BenchmarkResult,
} from "../../types/benchmarks.types";

interface Props {
    result: BenchmarkResult;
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

export default function BenchmarkCharts({
    result,
}: Props) {

    const medianData = [
        {
            name: "Baseline",
            executionTime:
                result.baseline.statistics.median,
            color: baselineColor,
        },
        {
            name: "Optimized",
            executionTime:
                result.optimized.statistics.median,
            color: optimizedColor,
        },
    ];

    const optimizedRuns = new Map(
        result.optimized.runs.map(
            run => [
                run.runNumber,
                run.executionTimeMs,
            ]
        )
    );

    const runData =
        result.baseline.runs.map(
            run => ({
                run: `Run ${run.runNumber}`,

                baseline: run.executionTimeMs,

                optimized:
                    optimizedRuns.get(run.runNumber)
                    ?? null,
            })
        );

    return (

        <div className="ql-benchmark-charts">

            {/* Median execution time */}

            <div className="ql-benchmark-chart">

                <h3>Median Execution Time</h3>

                <p>
                    Lower execution time is better.
                </p>

                <ResponsiveContainer
                    width="100%"
                    height={260}
                >

                    <BarChart data={medianData}>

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
                            domain={[0, "auto"]}
                            unit=" ms"
                            width={70}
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
                            dataKey="executionTime"
                            name="Execution time (ms)"
                            radius={[6, 6, 0, 0]}
                            maxBarSize={80}
                        >

                            {medianData.map((entry) => (

                                <Cell
                                    key={entry.name}
                                    fill={entry.color}
                                />

                            ))}

                        </Bar>

                    </BarChart>

                </ResponsiveContainer>

            </div>

            {/* Execution runs */}

            <div className="ql-benchmark-chart">

                <h3>Execution Runs</h3>

                <p>
                    Performance consistency across
                    measured executions.
                </p>

                <ResponsiveContainer
                    width="100%"
                    height={260}
                >

                    <LineChart data={runData}>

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
                            domain={[0, "auto"]}
                            unit=" ms"
                            width={70}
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
                            type="linear"
                            dataKey="baseline"
                            name="Baseline (ms)"
                            stroke={baselineColor}
                            strokeWidth={2.5}
                            dot={{ r: 4 }}
                        />

                        <Line
                            type="linear"
                            dataKey="optimized"
                            name="Optimized (ms)"
                            stroke={optimizedColor}
                            strokeWidth={2.5}
                            dot={{ r: 4 }}
                        />

                    </LineChart>

                </ResponsiveContainer>

            </div>

        </div>
    );
}