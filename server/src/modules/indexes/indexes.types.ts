
export type IndexPriority =
  | "low"
  | "medium"
  | "high";

export type IndexMethod = "btree";

export type FilterOperator =
  | "="
  | ">"
  | "<"
  | ">="
  | "<=";

export interface IndexMetadata {
  name: string;
  schemaName: string;
  tableName: string;

  method: string;

  columns: (string | null)[];

  isUnique: boolean;
  isPrimary: boolean;
  isValid: boolean;
  isReady: boolean;
  isPartial: boolean;

  definition: string;
  sizeBytes: number;
}

export interface FilterCandidate {
  column: string;
  operator: FilterOperator;
}

export interface IndexRecommendation {
  id: string;

  nodeId: string;

  tableName: string;
  columns: string[];

  indexName: string;
  indexMethod: IndexMethod;

  priority: IndexPriority;

  reason: string;

  suggestedSql: string;

  examinedRowsPerLoop: number;
  returnedRowsPerLoop: number;
  filteredPercentage: number;

  benefits: string[];
  tradeOffs: string[];

  requiresBenchmark: boolean;
}

export interface RecommendIndexesInput {
  datasetId: string;
  query: string;
}

export interface IndexRecommendationResult {
  datasetId: string;
  query: string;

  recommendations: IndexRecommendation[];

  totalRecommendations: number;

  analyzedAt: string;
}

