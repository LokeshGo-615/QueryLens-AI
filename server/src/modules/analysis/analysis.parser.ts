
import type {
  RawPlanNode,
  RawExplainResult,
  ExecutionPlanNode,
  AnalysisMetrics,
} from "./analysis.types.js";

export const parseExecutionPlan = (
  rawNode: RawPlanNode,
  id = "0"
): ExecutionPlanNode => {

  return {
    id,

    nodeType: rawNode["Node Type"],

    relationName:
      rawNode["Relation Name"] ?? null,

    alias:
      rawNode["Alias"] ?? null,

    indexName:
      rawNode["Index Name"] ?? null,

    joinType:
      rawNode["Join Type"] ?? null,

    startupCost:
      rawNode["Startup Cost"] ?? 0,

    totalCost:
      rawNode["Total Cost"] ?? 0,

    estimatedRows:
      rawNode["Plan Rows"] ?? 0,

    actualRows:
      rawNode["Actual Rows"] ?? 0,

    actualLoops:
      rawNode["Actual Loops"] ?? 0,

    actualStartupTime:
      rawNode["Actual Startup Time"] ?? 0,

    actualTotalTime:
      rawNode["Actual Total Time"] ?? 0,

    filter:
      rawNode["Filter"] ?? null,

    indexCondition:
      rawNode["Index Cond"] ?? null,

    hashCondition:
      rawNode["Hash Cond"] ?? null,

    joinFilter:
      rawNode["Join Filter"] ?? null,

    rowsRemovedByFilter:
      rawNode["Rows Removed by Filter"] ?? 0,

    sharedHitBlocks:
      rawNode["Shared Hit Blocks"] ?? 0,

    sharedReadBlocks:
      rawNode["Shared Read Blocks"] ?? 0,

    tempReadBlocks:
      rawNode["Temp Read Blocks"] ?? 0,

    tempWrittenBlocks:
      rawNode["Temp Written Blocks"] ?? 0,

    sortMethod:
      rawNode["Sort Method"] ?? null,

    sortSpaceUsed:
      rawNode["Sort Space Used"] ?? 0,

    sortSpaceType:
      rawNode["Sort Space Type"] ?? null,

    children: (rawNode.Plans ?? []).map(
      (child, index) =>
        parseExecutionPlan(child, `${id}.${index}`)
    ),
  };
};


// Convert tree into a flat array using DFS
export const flattenExecutionPlan = (
  root: ExecutionPlanNode
): ExecutionPlanNode[] => {

  const nodes: ExecutionPlanNode[] = [];

  const dfs = (node: ExecutionPlanNode): void => {
    nodes.push(node);

    for (const child of node.children) {
      dfs(child);
    }
  };

  dfs(root);

  return nodes;
};


// Extract overall query performance metrics
export const extractAnalysisMetrics = (
  explain: RawExplainResult,
  root: ExecutionPlanNode
): AnalysisMetrics => {

  const nodes = flattenExecutionPlan(root);

  const sequentialScans = nodes.filter(
    (node) => node.nodeType === "Seq Scan"
  ).length;

  const indexScans = nodes.filter(
    (node) =>
      [
        "Index Scan",
        "Index Only Scan",
        "Bitmap Index Scan",
      ].includes(node.nodeType)
  ).length;

  const joins = nodes.filter(
    (node) =>
      node.nodeType.includes("Join") ||
      node.nodeType === "Nested Loop"
  ).length;

  const sharedHitBlocks = root.sharedHitBlocks;

  const sharedReadBlocks = root.sharedReadBlocks;

  const totalBlocks =
    sharedHitBlocks + sharedReadBlocks;

  const bufferHitRatio =
    totalBlocks > 0
      ? Number(
          (
            (sharedHitBlocks / totalBlocks) * 100
          ).toFixed(2)
        )
      : null;

  return {
    planningTimeMs:
      explain["Planning Time"] ?? 0,

    executionTimeMs:
      explain["Execution Time"] ?? 0,

    totalCost: root.totalCost,

    estimatedRows: root.estimatedRows,

    actualRows: root.actualRows,

    totalNodes: nodes.length,

    sequentialScans,

    indexScans,

    joins,

    sharedHitBlocks,

    sharedReadBlocks,

    bufferHitRatio,
  };
};
