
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

const tooltipStyle = {
  backgroundColor: "#18181b",
  border: "1px solid #3f3f46",
  borderRadius: "8px",
  color: "#fafafa",
  fontSize: "12px",
};

export default function BenchmarkCharts({
  result,
}: Props) {

  const medianData = [

    {
      name: "Baseline",
      executionTime:
        result.baseline.statistics.median,
      color: "#818cf8",
    },

    {
      name: "Optimized",
      executionTime:
        result.optimized.statistics.median,
      color: "#22c55e",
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
              stroke="#27272a"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="name"
              stroke="#a1a1aa"
              fontSize={12}
              tickLine={false}
            />

            <YAxis
              stroke="#a1a1aa"
              fontSize={11}
              tickLine={false}
              domain={[0, "auto"]}
              unit=" ms"
              width={70}
            />

            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{
                fill: "#ffffff08",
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
              stroke="#27272a"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="run"
              stroke="#a1a1aa"
              fontSize={11}
              tickLine={false}
            />

            <YAxis
              stroke="#a1a1aa"
              fontSize={11}
              domain={[0, "auto"]}
              unit=" ms"
              width={70}
            />

            <Tooltip
              contentStyle={tooltipStyle}
            />

            <Legend />

            <Line
              type="linear"
              dataKey="baseline"
              name="Baseline (ms)"
              stroke="#818cf8"
              strokeWidth={2.5}
              dot={{ r: 4 }}
            />

            <Line
              type="linear"
              dataKey="optimized"
              name="Optimized (ms)"
              stroke="#22c55e"
              strokeWidth={2.5}
              dot={{ r: 4 }}
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </div>

  );
}
