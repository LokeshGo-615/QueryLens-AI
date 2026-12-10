
import {
  Timer,
  Activity,
  Layers3,
  Rows3,
  Database,
  Gauge,
} from "lucide-react";

import MetricCard from "../ui/MetricCard";

import type {
  AnalysisMetrics as Metrics,
} from "../../types/analysis.types";

interface Props {
  metrics: Metrics;
}

export default function AnalysisMetrics({
  metrics,
}: Props) {
  return (
    <div className="ql-analysis-metrics-grid">

      <MetricCard
        label="Execution time"
        value={metrics.executionTimeMs.toFixed(2)}
        unit="ms"
        icon={<Timer size={17} />}
        description="Measured database execution"
      />

      <MetricCard
        label="Planning time"
        value={metrics.planningTimeMs.toFixed(2)}
        unit="ms"
        icon={<Activity size={17} />}
        description="PostgreSQL query planning"
      />

      <MetricCard
        label="Actual rows"
        value={metrics.actualRows.toLocaleString()}
        icon={<Rows3 size={17} />}
        description="Rows reported by the root plan"
      />

      <MetricCard
        label="Estimated cost"
        value={metrics.totalCost.toFixed(2)}
        icon={<Gauge size={17} />}
        description="Planner cost units, not milliseconds"
      />

      <MetricCard
        label="Plan operations"
        value={metrics.totalNodes}
        icon={<Layers3 size={17} />}
        description={`${metrics.joins} join operations`}
      />

      <MetricCard
        label="Buffer hit ratio"
        value={
          metrics.bufferHitRatio === null
            ? "N/A"
            : metrics.bufferHitRatio.toFixed(1)
        }
        unit={
          metrics.bufferHitRatio === null
            ? undefined
            : "%"
        }
        icon={<Database size={17} />}
        description="Shared buffer access ratio"
      />

    </div>
  );
}
