
export interface AnalyzeQueryInput {
  datasetId: string;
  query: string;
}

// Raw PostgreSQL execution plan
export interface RawPlanNode {
  "Node Type": string;
  "Relation Name"?: string;
  "Alias"?: string;
  "Index Name"?: string;
  "Join Type"?: string;

  "Startup Cost": number;
  "Total Cost": number;
  "Plan Rows": number;
  "Plan Width": number;

  "Actual Startup Time"?: number;
  "Actual Total Time"?: number;
  "Actual Rows"?: number;
  "Actual Loops"?: number;

  "Filter"?: string;
  "Index Cond"?: string;
  "Hash Cond"?: string;
  "Join Filter"?: string;

  "Rows Removed by Filter"?: number;

  "Shared Hit Blocks"?: number;
  "Shared Read Blocks"?: number;

  "Temp Read Blocks"?: number;
  "Temp Written Blocks"?: number;

  "Sort Method"?: string;
  "Sort Space Used"?: number;
  "Sort Space Type"?: string;

  Plans?: RawPlanNode[];
}

export interface RawExplainResult {
  Plan: RawPlanNode;
  "Planning Time"?: number;
  "Execution Time"?: number;
}

// Normalized execution plan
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

export interface QueryAnalysisResult {
  datasetId: string;
  query: string;

  metrics: AnalysisMetrics;
  executionPlan: ExecutionPlanNode;

  bottlenecks: Bottleneck[];

  analyzedAt: string;
}
