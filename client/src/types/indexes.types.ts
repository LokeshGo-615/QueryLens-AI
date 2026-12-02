
export type IndexPriority =
  | "low"
  | "medium"
  | "high";

export interface IndexRecommendation {

  id: string;
  nodeId: string;

  tableName: string;
  columns: string[];

  indexName: string;
  indexMethod: "btree";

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

  recommendations:
    IndexRecommendation[];

  totalRecommendations: number;

  analyzedAt: string;
}

export interface IndexRecommendationResponse {

  success: boolean;
  message: string;

  data: IndexRecommendationResult;
}
