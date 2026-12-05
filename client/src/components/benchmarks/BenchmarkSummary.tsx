
import {
  Timer,
  Zap,
  TrendingUp,
  Activity,
  Clock,
} from "lucide-react";

import type {
  BenchmarkResult,
} from "../../types/benchmarks.types";

interface Props {
  result: BenchmarkResult;
}

export default function BenchmarkSummary({
  result,
}: Props) {

  const { comparison } = result;

  const verdict =
    comparison.verdict;

  const metrics = [

    {
      label: "Baseline Median",
      value:
        `${comparison.baselineMedianMs.toFixed(3)} ms`,
      icon: Timer,
      color: "#a1a1aa",
    },

    {
      label: "Optimized Median",
      value:
        `${comparison.optimizedMedianMs.toFixed(3)} ms`,
      icon: Activity,
      color: "#818cf8",
    },

    {
      label: "Speedup",
      value:
        comparison.speedup === null
          ? "N/A"
          : `${comparison.speedup.toFixed(2)}×`,
      icon: Zap,
      color:
        verdict === "improved"
          ? "#22c55e"
          : verdict === "regressed"
            ? "#ef4444"
            : "#a1a1aa",
    },

    {
      label: "Time Reduction",
      value:
        comparison.improvementPercentage === null
          ? "N/A"
          : `${comparison.improvementPercentage.toFixed(2)}%`,
      icon: TrendingUp,
      color:
        verdict === "improved"
          ? "#22c55e"
          : verdict === "regressed"
            ? "#ef4444"
            : "#a1a1aa",
    },

  ];

  return (

    <div className="ql-benchmark-summary">

      <div className="ql-benchmark-metrics">

        {metrics.map((metric) => {

          const Icon = metric.icon;

          return (

            <div
              className="ql-benchmark-metric"
              key={metric.label}
            >

              <div className="ql-benchmark-metric-label">

                <Icon
                  size={17}
                  color={metric.color}
                />

                <span>{metric.label}</span>

              </div>

              <strong
                style={{
                  color: metric.color,
                }}
              >
                {metric.value}
              </strong>

            </div>

          );
        })}

      </div>

      <div className="ql-benchmark-meta">

        <span>
          <Clock size={15} />

          Index creation:
          {" "}
          {result.indexCreationTimeMs.toFixed(2)} ms
        </span>

        <span>
          {result.iterations} measured runs
          per condition
        </span>

        <span>
          {result.warmupRuns} warm-up runs
          per condition
        </span>

      </div>

    </div>

  );
}
