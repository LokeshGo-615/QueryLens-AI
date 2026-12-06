
import {
  Sparkles,
  Database,
  AlertTriangle,
  Layers3,
  Timer,
  Cpu,
} from "lucide-react";

import type {
  OptimizationResult,
} from "../../types/optimization.types";

interface Props {
  result: OptimizationResult;
}

export default function OptimizationSummary({
  result,
}: Props) {

  const metrics = [

    {
      label: "Tables analyzed",
      value: result.contextSummary.tables,
      icon: Database,
    },

    {
      label: "Bottlenecks",
      value: result.contextSummary.bottlenecks,
      icon: AlertTriangle,
    },

    {
      label: "Index recommendations",
      value:
        result.contextSummary.indexRecommendations,
      icon: Layers3,
    },

    {
      label: "Original execution",
      value:
        `${result.contextSummary.executionTimeMs.toFixed(2)} ms`,
      icon: Timer,
    },

  ];

  return (

    <section className="ql-opt-summary">

      <div className="ql-opt-section-heading">

        <Sparkles size={19} />

        <h3>Optimization overview</h3>

      </div>

      <p className="ql-opt-description">
        {result.summary}
      </p>

      <div className="ql-opt-metrics">

        {metrics.map((metric) => (

          <div
            key={metric.label}
            className="ql-opt-metric"
          >

            <div className="ql-opt-metric-label">

              <metric.icon size={15} />

              {metric.label}

            </div>

            <strong>{metric.value}</strong>

          </div>

        ))}

      </div>

      <div className="ql-opt-meta">

        <span>
          <Cpu size={14} />
          {result.model}
        </span>

        <span>
          <Timer size={14} />

          {(result.generationTimeMs / 1000)
            .toFixed(2)}s AI generation

        </span>

      </div>

    </section>
  );
}
