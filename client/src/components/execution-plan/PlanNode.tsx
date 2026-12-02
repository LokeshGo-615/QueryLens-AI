
import { memo } from "react";

import {
  Handle,
  Position,
} from "@xyflow/react";

import type { NodeProps } from "@xyflow/react";

import {
  Database,
  GitMerge,
  Layers,
  AlertTriangle,
  ArrowUpDown,
  Activity,
} from "lucide-react";

import {
  NODE_WIDTH,
  NODE_HEIGHT,
} from "../../utils/planLayout";

import type {
  FlowPlanNode,
} from "../../utils/planLayout";

const PlanNode = memo(
  ({ data, selected }: NodeProps<FlowPlanNode>) => {

    const { plan, bottlenecks } = data;

    const hasHighSeverity = bottlenecks.some(
      (item) => item.severity === "high"
    );

    const hasWarning = bottlenecks.length > 0;

    const color = hasHighSeverity
      ? "#ef4444"
      : hasWarning
      ? "#f59e0b"
      : plan.nodeType.includes("Index")
      ? "#22c55e"
      : "#818cf8";

    const Icon = plan.nodeType.includes("Scan")
      ? Database
      : plan.nodeType.includes("Join") ||
        plan.nodeType === "Nested Loop"
      ? GitMerge
      : plan.nodeType.includes("Sort")
      ? ArrowUpDown
      : plan.nodeType.includes("Aggregate")
      ? Layers
      : Activity;

    return (
      <div
        className={`ql-plan-node ${
          selected ? "ql-plan-node-selected" : ""
        }`}
        style={{
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
          borderColor: color,
        }}
      >
        <Handle
          type="target"
          position={Position.Top}
          isConnectable={false}
        />

        <div className="ql-node-header">
          <Icon size={17} color={color} />

          <strong title={plan.nodeType}>
            {plan.nodeType}
          </strong>

          {hasWarning && (
            <AlertTriangle
              size={16}
              color={color}
            />
          )}
        </div>

        <div
          className="ql-node-relation"
          title={plan.relationName ?? undefined}
        >
          {plan.relationName ??
            plan.joinType ??
            "Database operation"}
        </div>

        <div className="ql-node-metrics">
          <div>
            <span>Time / loop</span>
            <strong>
              {plan.actualTotalTime.toFixed(2)} ms
            </strong>
          </div>

          <div>
            <span>Rows / loop</span>
            <strong>
              {plan.actualRows.toLocaleString()}
            </strong>
          </div>

          <div>
            <span>Cost</span>
            <strong>
              {plan.totalCost.toFixed(2)}
            </strong>
          </div>
        </div>

        <Handle
          type="source"
          position={Position.Bottom}
          isConnectable={false}
        />
      </div>
    );
  }
);

PlanNode.displayName = "PlanNode";

export default PlanNode;
