
import {
  Timer,
  Clock,
  Database,
  Gauge,
  GitBranch,
  Search,
  Layers,
  AlertTriangle,
} from "lucide-react";

import type {
  QueryAnalysisResult,
} from "../../types/analysis.types";

interface Props {
  analysis: QueryAnalysisResult;
}

export default function AnalysisMetrics({
  analysis,
}: Props) {

  const { metrics, bottlenecks } = analysis;

  const cards = [
    {
      label: "Execution Time",
      value:
        `${metrics.executionTimeMs.toFixed(3)} ms`,
      icon: Timer,
    },
    {
      label: "Planning Time",
      value:
        `${metrics.planningTimeMs.toFixed(3)} ms`,
      icon: Clock,
    },
    {
      label: "Actual Rows",
      value: metrics.actualRows.toLocaleString(),
      icon: Database,
    },
    {
      label: "Buffer Hit Ratio",
      value:
        metrics.bufferHitRatio === null
          ? "N/A"
          : `${metrics.bufferHitRatio.toFixed(2)}%`,
      icon: Gauge,
    },
    {
      label: "Plan Operations",
      value: metrics.totalNodes,
      icon: GitBranch,
    },
    {
      label: "Sequential Scans",
      value: metrics.sequentialScans,
      icon: Search,
    },
    {
      label: "Index Scans",
      value: metrics.indexScans,
      icon: Layers,
    },
    {
      label: "Performance Findings",
      value: bottlenecks.length,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="ql-metrics-grid">

      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            className="ql-metric-card"
            key={card.label}
          >
            <div className="ql-metric-label">
              <span>{card.label}</span>
              <Icon size={18} />
            </div>

            <strong>{card.value}</strong>
          </div>
        );
      })}

    </div>
  );
}
