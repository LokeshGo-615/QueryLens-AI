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

const severityColors = {
    low: "var(--accent)",
    medium: "var(--warning)",
    high: "var(--danger)",
};

const PlanNode = memo(
    ({ data, selected }: NodeProps<FlowPlanNode>) => {

        const { plan, bottlenecks } = data;

        const hasHighSeverity = bottlenecks.some(
            (item) => item.severity === "high"
        );

        const hasMediumSeverity = bottlenecks.some(
            (item) => item.severity === "medium"
        );

        const hasWarning = bottlenecks.length > 0;

        const color = hasHighSeverity
            ? severityColors.high
            : hasMediumSeverity
                ? severityColors.medium
                : hasWarning
                    ? severityColors.low
                    : plan.nodeType.includes("Index")
                        ? "var(--success)"
                        : "var(--accent)";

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
                    selected
                        ? "ql-plan-node-selected"
                        : ""
                }`}
                style={{
                    width: NODE_WIDTH,
                    height: NODE_HEIGHT,

                    background: "var(--surface)",

                    color: "var(--foreground)",

                    borderColor: selected
                        ? "var(--accent)"
                        : hasWarning
                            ? color
                            : "var(--border-strong)",
                }}
            >

                {/* Incoming graph connection */}

                <Handle
                    type="target"
                    position={Position.Top}
                    isConnectable={false}
                    style={{
                        background: "var(--muted-foreground)",
                        borderColor: "var(--surface)",
                    }}
                />

                {/* Node header */}

                <div className="ql-node-header">

                    <Icon
                        size={17}
                        color={color}
                    />

                    <strong
                        title={plan.nodeType}
                        style={{
                            color: "var(--foreground)",
                        }}
                    >
                        {plan.nodeType}
                    </strong>

                    {hasWarning && (
                        <AlertTriangle
                            size={16}
                            color={color}
                        />
                    )}

                </div>

                {/* Relation information */}

                <div
                    className="ql-node-relation"
                    title={plan.relationName ?? undefined}
                    style={{
                        color: "var(--muted-foreground)",
                    }}
                >
                    {plan.relationName ??
                        plan.joinType ??
                        "Database operation"}
                </div>

                {/* Execution metrics */}

                <div className="ql-node-metrics">

                    <div>

                        <span
                            style={{
                                color: "var(--muted-foreground)",
                            }}
                        >
                            Time / loop
                        </span>

                        <strong
                            style={{
                                color: "var(--foreground)",
                            }}
                        >
                            {plan.actualTotalTime.toFixed(2)} ms
                        </strong>

                    </div>

                    <div>

                        <span
                            style={{
                                color: "var(--muted-foreground)",
                            }}
                        >
                            Rows / loop
                        </span>

                        <strong
                            style={{
                                color: "var(--foreground)",
                            }}
                        >
                            {plan.actualRows.toLocaleString()}
                        </strong>

                    </div>

                    <div>

                        <span
                            style={{
                                color: "var(--muted-foreground)",
                            }}
                        >
                            Cost
                        </span>

                        <strong
                            style={{
                                color: "var(--foreground)",
                            }}
                        >
                            {plan.totalCost.toFixed(2)}
                        </strong>

                    </div>

                </div>

                {/* Outgoing graph connection */}

                <Handle
                    type="source"
                    position={Position.Bottom}
                    isConnectable={false}
                    style={{
                        background: "var(--muted-foreground)",
                        borderColor: "var(--surface)",
                    }}
                />

            </div>
        );
    }
);

PlanNode.displayName = "PlanNode";

export default PlanNode;