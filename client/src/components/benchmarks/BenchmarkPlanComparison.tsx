
import { useState } from "react";

import {
  GitCompareArrows,
} from "lucide-react";

import PlanVisualizer from
  "../execution-plan/PlanVisualizer";

import NodeDetails from
  "../execution-plan/NodeDetails";

import type {
  ExecutionPlanNode,
} from "../../types/analysis.types";

import type {
  BenchmarkResult,
} from "../../types/benchmarks.types";

interface Props {
  result: BenchmarkResult;
}

export default function BenchmarkPlanComparison({
  result,
}: Props) {

  const [selectedBaseline, setSelectedBaseline] =
    useState<ExecutionPlanNode | null>(
      result.baseline.executionPlan
    );

  const [selectedOptimized, setSelectedOptimized] =
    useState<ExecutionPlanNode | null>(
      result.optimized.executionPlan
    );

  return (

    <div className="ql-benchmark-plan-section">

      <div className="ql-index-title">

        <GitCompareArrows
          size={20}
          color="#818cf8"
        />

        <h3>Execution Plan Comparison</h3>

      </div>

      <p className="ql-benchmark-note">

        Plans represent the final measured
        execution of each condition.

      </p>

      <div className="ql-benchmark-plans">

        <div className="ql-benchmark-plan">

          <h4>Before Optimization</h4>

          <PlanVisualizer
            root={
              result.baseline.executionPlan
            }
            bottlenecks={[]}
            selectedNodeId={
              selectedBaseline?.id ?? null
            }
            onSelectNode={
              setSelectedBaseline
            }
          />

          <NodeDetails
            node={selectedBaseline}
            bottlenecks={[]}
          />

        </div>

        <div className="ql-benchmark-plan">

          <h4>After Optimization</h4>

          <PlanVisualizer
            root={
              result.optimized.executionPlan
            }
            bottlenecks={[]}
            selectedNodeId={
              selectedOptimized?.id ?? null
            }
            onSelectNode={
              setSelectedOptimized
            }
          />

          <NodeDetails
            node={selectedOptimized}
            bottlenecks={[]}
          />

        </div>

      </div>

    </div>

  );
}
