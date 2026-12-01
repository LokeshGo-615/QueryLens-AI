
export interface Dataset {
  id: string;
  name: string;
  description: string;
  database: string;
  tables: number;
  estimatedRecords: number;
  difficulty: "beginner" | "intermediate" | "advanced";
}

export interface ColumnSchema {
  name: string;
  dataType: string;
  nullable: boolean;
  defaultValue: string | null;
  isPrimaryKey: boolean;
}

export interface ForeignKeySchema {
  column: string;
  referencedTable: string;
  referencedColumn: string;
}

export interface IndexSchema {
  name: string;
  definition: string;
}

export interface TableSchema {
  name: string;
  estimatedRows: number;
  columns: ColumnSchema[];
  foreignKeys: ForeignKeySchema[];
  indexes: IndexSchema[];
}

export interface DatasetSchema {
  datasetId: string;
  database: string;
  tables: TableSchema[];
}
