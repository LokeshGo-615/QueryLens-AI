
import { useMemo } from "react";

import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
} from "@xyflow/react";

import type { NodeTypes } from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import PlanNode from "./PlanNode";

import {
  useThemeStore,
} from "../../stores/theme.store";

import {
  createExecutionPlanGraph,
} from "../../utils/planLayout";

import type {
  ExecutionPlanNode,
  Bottleneck,
} from "../../types/analysis.types";

interface PlanVisualizerProps {
  root: ExecutionPlanNode;
  bottlenecks: Bottleneck[];
  selectedNodeId: string | null;
  onSelectNode: (
    node: ExecutionPlanNode
  ) => void;
}

const nodeTypes: NodeTypes = {
  executionPlan: PlanNode,
};

export default function PlanVisualizer({
  root,
  bottlenecks,
  selectedNodeId,
  onSelectNode,
}: PlanVisualizerProps) {

  // Application theme
  const resolvedTheme = useThemeStore(
    (state) => state.resolvedTheme
  );

  const isDark = resolvedTheme === "dark";

  // Generate execution plan graph
  const graph = useMemo(
    () =>
      createExecutionPlanGraph(
        root,
        bottlenecks
      ),
    [root, bottlenecks]
  );

  // Highlight selected node
  const nodes = useMemo(
    () =>
      graph.nodes.map((node) => ({
        ...node,
        selected: node.id === selectedNodeId,
      })),
    [graph.nodes, selectedNodeId]
  );

  return (
    <div className="ql-panel">

      <div className="ql-panel-heading">

        <h2>Execution Plan</h2>

        <span>
          {graph.nodes.length} operations
        </span>

      </div>

      <div
        className="ql-flow-container"
        style={{
          background: isDark
            ? "#09090b"
            : "#fafafa",
        }}
      >

        <ReactFlow
          nodes={nodes}
          edges={graph.edges}
          nodeTypes={nodeTypes}

          onNodeClick={(_, node) => {
            onSelectNode(node.data.plan);
          }}

          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable

          fitView

          fitViewOptions={{
            padding: 0.25,
            maxZoom: 1.2,
          }}

          minZoom={0.1}
          maxZoom={2}

          className={resolvedTheme}

          style={{
            background: isDark
              ? "#09090b"
              : "#fafafa",
          }}
        >

          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color={
              isDark
                ? "#3f3f46"
                : "#d4d4d8"
            }
          />

          <Controls
            showInteractive={false}
          />

          <MiniMap
            pannable
            zoomable

            nodeColor={(node) =>
              node.selected
                ? "#818cf8"
                : isDark
                  ? "#52525b"
                  : "#a1a1aa"
            }

            nodeStrokeColor={
              isDark
                ? "#71717a"
                : "#d4d4d8"
            }

            nodeBorderRadius={6}

            maskColor={
              isDark
                ? "rgba(0,0,0,0.6)"
                : "rgba(228,228,231,0.6)"
            }

            style={{
              background: isDark
                ? "#18181b"
                : "#ffffff",

              border: `1px solid ${
                isDark
                  ? "#27272a"
                  : "#e4e4e7"
              }`,

              borderRadius: 8,
            }}
          />

        </ReactFlow>

      </div>

    </div>
  );
}
