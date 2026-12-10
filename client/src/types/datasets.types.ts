export interface DatasetColumn {
    name: string;
    dataType: string;
    isPrimaryKey: boolean;
    nullable?: boolean;
}

export interface DatasetForeignKey {
    column: string;
    referencedTable: string;
    referencedColumn: string;
}

export interface DatasetIndex {
    name: string;
    definition: string;
}

export interface DatasetTable {
    name: string;
    schema?: string;
    estimatedRows: number;
    columns: DatasetColumn[];
    foreignKeys?: DatasetForeignKey[];
    indexes?: DatasetIndex[];
}

export interface DatasetSchema {
    datasetId: string;
    tables: DatasetTable[];
}