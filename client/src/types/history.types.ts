export type HistoryOperation =
    | "execute"
    | "analyze"
    | "index_recommendation"
    | "benchmark"
    | "optimize"
    | "verify";

export interface HistoryEntry {
    id: string;
    user_id: string;
    dataset_id: string;
    query_text: string;
    operation: HistoryOperation;
    status: "success" | "failed";
    execution_time_ms: number | null;
    error_message: string | null;
    created_at: string;
}

export interface QueryReport {
    id: string;
    reportType: string;
    reportData: Record<string, unknown>;
    createdAt: string;
}

export interface HistoryDetails extends HistoryEntry {
    reports: QueryReport[];
}

export interface HistoryResponse {
    items: HistoryEntry[];

    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export interface HistoryStats {
    total_queries: number;
    analyses: number;
    optimizations: number;
    benchmarks: number;
    successful_queries: number;
    failed_queries: number;
}

export interface SavedQuery {
    id: string;
    dataset_id: string;
    title: string;
    description: string | null;
    query_text: string;
    is_favorite: boolean;
    created_at: string;
    updated_at: string;
}