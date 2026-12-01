
import type {
  ExecutionPlanNode,
  Bottleneck,
} from "./analysis.types.js";

import {
  flattenExecutionPlan,
} from "./analysis.parser.js";

export const detectBottlenecks = (
  root: ExecutionPlanNode
): Bottleneck[] => {

  const nodes = flattenExecutionPlan(root);

  const bottlenecks: Bottleneck[] = [];

  for (const node of nodes) {

    // 1. Selective sequential scan
    if (node.nodeType === "Seq Scan") {

      const examinedRows =
        node.actualRows +
        node.rowsRemovedByFilter;

      const removedRatio =
        examinedRows > 0
          ? node.rowsRemovedByFilter /
            examinedRows
          : 0;

      if (
        examinedRows >= 10000 &&
        removedRatio >= 0.9
      ) {
        bottlenecks.push({
          id: `${node.id}-seq-scan`,
          nodeId: node.id,

          type: "SEQUENTIAL_SCAN",

          severity:
            removedRatio >= 0.99
              ? "high"
              : "medium",

          title: "Potentially inefficient sequential scan",

          description:
            `The scan on ${node.relationName ?? "a relation"} ` +
            `discarded approximately ` +
            `${(removedRatio * 100).toFixed(2)}% ` +
            `of examined rows per loop.`,

          recommendation:
            "Evaluate an index on the filtering columns " +
            "and benchmark the query before and after.",

          relationName: node.relationName,
        });
      }
    }


    // 2. Cardinality estimation error
    if (
      node.actualLoops > 0 &&
      node.estimatedRows > 0
    ) {
      const actual = node.actualRows;
      const estimated = node.estimatedRows;

      const estimationRatio =
        Math.max(actual, estimated) /
        Math.max(1, Math.min(actual, estimated));

      if (
        estimationRatio >= 10 &&
        Math.abs(actual - estimated) >= 100
      ) {
        bottlenecks.push({
          id: `${node.id}-cardinality`,
          nodeId: node.id,

          type: "CARDINALITY_MISMATCH",

          severity:
            estimationRatio >= 100
              ? "high"
              : "medium",

          title: "Large row estimation mismatch",

          description:
            `Estimated rows: ${estimated}. ` +
            `Actual rows per loop: ${actual}.`,

          recommendation:
            "Review table statistics and data distribution. " +
            "Consider ANALYZE or extended statistics " +
            "where appropriate.",

          relationName: node.relationName,
        });
      }
    }


    // 3. Disk-based sorting
    if (
      node.nodeType === "Sort" &&
      node.sortSpaceType === "Disk"
    ) {
      bottlenecks.push({
        id: `${node.id}-disk-sort`,
        nodeId: node.id,

        type: "DISK_SORT",
        severity: "medium",

        title: "Sort operation spilled to disk",

        description:
          `Sort method: ${node.sortMethod ?? "unknown"}. ` +
          `Reported sort space: ${node.sortSpaceUsed} kB.`,

        recommendation:
          "Review sorting columns, indexes and result size. " +
          "Evaluate work_mem carefully in an isolated benchmark.",

        relationName: node.relationName,
      });
    }


    // 4. Repeated nested-loop operations
    if (node.nodeType === "Nested Loop") {

      const innerNode = node.children[1];

      if (
        innerNode &&
        innerNode.actualLoops >= 1000 &&
        innerNode.actualTotalTime *
          innerNode.actualLoops >= 50
      ) {
        bottlenecks.push({
          id: `${node.id}-nested-loop`,
          nodeId: node.id,

          type: "REPEATED_NESTED_LOOP",
          severity: "medium",

          title: "Repeated inner join operation",

          description:
            `The inner operation executed ` +
            `${innerNode.actualLoops} times.`,

          recommendation:
            "Review join predicates, join-column indexes " +
            "and cardinality estimates.",

          relationName: innerNode.relationName,
        });
      }
    }
  }

  return bottlenecks;
};
