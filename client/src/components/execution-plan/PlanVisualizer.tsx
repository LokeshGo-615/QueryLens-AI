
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

  const graph = useMemo(
    () =>
      createExecutionPlanGraph(
        root,
        bottlenecks
      ),
    [root, bottlenecks]
  );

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

      <div className="ql-flow-container">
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
         className="dark"
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="#3f3f46"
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
                : "#52525b"
            }
            maskColor="rgba(0,0,0,0.6)"
          />
        </ReactFlow>
      </div>
    </div>
  );
}
