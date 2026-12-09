export type HistoryOperation =
    | "execute"
    | "analyze"
    | "index_recommendation"
    | "benchmark"
    | "optimize"
    | "verify";

export type HistoryStatus =
    | "success"
    | "failed";

export type ReportType =
    | "analysis"
    | "index_recommendation"
    | "benchmark"
    | "optimization"
    | "verification";

export interface RecordHistoryInput {
    userId: string;
    datasetId: string;
    query: string;
    operation: HistoryOperation;
    status: HistoryStatus;
    executionTimeMs?: number;
    errorMessage?: string;
    reportType?: ReportType;
    reportData?: Record<string, unknown>;
}

export interface HistoryFilters {
    page: number;
    limit: number;
    search?: string;
    operation?: HistoryOperation;
    status?: HistoryStatus;
}

export interface SaveQueryInput {
    datasetId: string;
    title: string;
    description?: string;
    query: string;
}