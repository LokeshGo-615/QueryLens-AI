
export interface ExecutionPlanNode {
  id: string;
  nodeType: string;

  relationName: string | null;
  alias: string | null;
  indexName: string | null;
  joinType: string | null;

  startupCost: number;
  totalCost: number;

  estimatedRows: number;
  actualRows: number;
  actualLoops: number;

  actualStartupTime: number;
  actualTotalTime: number;

  filter: string | null;
  indexCondition: string | null;
  hashCondition: string | null;
  joinFilter: string | null;

  rowsRemovedByFilter: number;

  sharedHitBlocks: number;
  sharedReadBlocks: number;

  tempReadBlocks: number;
  tempWrittenBlocks: number;

  sortMethod: string | null;
  sortSpaceUsed: number;
  sortSpaceType: string | null;

  children: ExecutionPlanNode[];
}

export type BottleneckSeverity =
  | "low"
  | "medium"
  | "high";

export interface Bottleneck {
  id: string;
  nodeId: string;
  type: string;
  severity: BottleneckSeverity;
  title: string;
  description: string;
  recommendation: string;
  relationName: string | null;
}

export interface AnalysisMetrics {
  planningTimeMs: number;
  executionTimeMs: number;

  totalCost: number;
  estimatedRows: number;
  actualRows: number;

  totalNodes: number;
  sequentialScans: number;
  indexScans: number;
  joins: number;

  sharedHitBlocks: number;
  sharedReadBlocks: number;

  bufferHitRatio: number | null;
}

export interface AnalyzeQueryInput {
  datasetId: string;
  query: string;
}

export interface QueryAnalysisResult {
  datasetId: string;
  query: string;

  metrics: AnalysisMetrics;
  executionPlan: ExecutionPlanNode;
  bottlenecks: Bottleneck[];

  analyzedAt: string;
}

export interface AnalyzeQueryResponse {
  success: boolean;
  message: string;
  data: QueryAnalysisResult;
}
