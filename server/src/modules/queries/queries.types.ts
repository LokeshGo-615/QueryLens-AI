
export interface ExecuteQueryInput {
  datasetId: string;
  query: string;
  limit: number;
}

export interface QueryColumn {
  name: string;
  dataTypeId: number;
}

export interface QueryExecutionResult {
  datasetId: string;
  query: string;
  columns: QueryColumn[];
  rows: unknown[][];
  rowCount: number;
  executionTimeMs: number;
  truncated: boolean;
  limit: number;
}
