
import dagre from "@dagrejs/dagre";

import {
  Position,
  MarkerType,
} from "@xyflow/react";

import type {
  Node,
  Edge,
} from "@xyflow/react";

import type {
  ExecutionPlanNode,
  Bottleneck,
} from "../types/analysis.types";

export const NODE_WIDTH = 240;
export const NODE_HEIGHT = 130;

export type PlanNodeData = {
  plan: ExecutionPlanNode;
  bottlenecks: Bottleneck[];
};

export type FlowPlanNode = Node<
  PlanNodeData,
  "executionPlan"
>;

export interface PlanGraph {
  nodes: FlowPlanNode[];
  edges: Edge[];
}

export const buildPlanGraph = (
  root: ExecutionPlanNode,
  bottlenecks: Bottleneck[]
): PlanGraph => {

  const nodes: FlowPlanNode[] = [];
  const edges: Edge[] = [];

  const bottleneckMap =
    new Map<string, Bottleneck[]>();

  // Group bottlenecks by node ID
  for (const bottleneck of bottlenecks) {

    const existing =
      bottleneckMap.get(bottleneck.nodeId) ?? [];

    existing.push(bottleneck);

    bottleneckMap.set(
      bottleneck.nodeId,
      existing
    );
  }

  // Convert execution plan tree using DFS
  const dfs = (
    plan: ExecutionPlanNode,
    parentId?: string
  ): void => {

    nodes.push({
      id: plan.id,

      type: "executionPlan",

      position: {
        x: 0,
        y: 0,
      },

      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,

      data: {
        plan,

        bottlenecks:
          bottleneckMap.get(plan.id) ?? [],
      },
    });

    if (parentId !== undefined) {

      edges.push({
        id: `${parentId}-${plan.id}`,

        source: parentId,
        target: plan.id,

        type: "smoothstep",

        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#64748b",
        },

        style: {
          stroke: "#64748b",
          strokeWidth: 1.5,
        },
      });
    }

    for (const child of plan.children) {
      dfs(child, plan.id);
    }
  };

  dfs(root);

  return {
    nodes,
    edges,
  };
};


export const layoutPlanGraph = (
  nodes: FlowPlanNode[],
  edges: Edge[]
): PlanGraph => {

  const graph = new dagre.graphlib.Graph();

  graph.setDefaultEdgeLabel(() => ({}));

  graph.setGraph({
    rankdir: "TB",

    nodesep: 70,
    ranksep: 100,

    marginx: 30,
    marginy: 30,
  });

  for (const node of nodes) {

    graph.setNode(node.id, {
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
    });
  }

  for (const edge of edges) {

    graph.setEdge(
      edge.source,
      edge.target
    );
  }

  dagre.layout(graph);

  const layoutedNodes = nodes.map((node) => {

    const position = graph.node(node.id);

    return {
      ...node,

      position: {
        x: position.x - NODE_WIDTH / 2,
        y: position.y - NODE_HEIGHT / 2,
      },
    };
  });

  return {
    nodes: layoutedNodes,
    edges,
  };
};


export const createExecutionPlanGraph = (
  root: ExecutionPlanNode,
  bottlenecks: Bottleneck[]
): PlanGraph => {

  const { nodes, edges } = buildPlanGraph(
    root,
    bottlenecks
  );

  return layoutPlanGraph(nodes, edges);
};
