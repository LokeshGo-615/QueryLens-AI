
import { useMemo, useState } from "react";

import type {
    DatasetTable,
} from "../../types/datasets.types";

import {
  Database,
  Table2,
  ChevronRight,
  ChevronDown,
  KeyRound,
  Search,
  Link2,
} from "lucide-react";

interface Column {
  name: string;
  dataType: string;
  isPrimaryKey: boolean;
  nullable?: boolean;
}

interface Table {
  name: string;
  estimatedRows: number;
  columns: Column[];
  foreignKeys?: {
    column: string;
    referencedTable: string;
    referencedColumn: string;
  }[];
  indexes?: {
    name: string;
    definition: string;
  }[];
}

interface Props {
    tables: DatasetTable[];
    datasetName?: string;
    loading?: boolean;
    error?: string;
}

export default function SchemaExplorer({
  tables,
  datasetName = "ecommerce",
  loading = false,
  error,
}: Props) {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);

  const filteredTables = useMemo(
    () =>
      tables.filter((table) =>
        table.name.toLowerCase().includes(
          search.toLowerCase()
        ) ||
        table.columns.some((column) =>
          column.name.toLowerCase().includes(
            search.toLowerCase()
          )
        )
      ),
    [tables, search]
  );

  const toggleTable = (name: string) => {
    setExpanded((previous) =>
      previous.includes(name)
        ? previous.filter((item) => item !== name)
        : [...previous, name]
    );
  };

  return (
    <aside className="ql-v2-schema">
      <header className="ql-v2-schema-heading">
        <Database size={17} />
        <strong>Schema Explorer</strong>
      </header>

      <div className="ql-v2-schema-search">
        <Search size={15} />

        <input
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
          placeholder="Search schema..."
          aria-label="Search database schema"
        />
      </div>

      <div className="ql-v2-schema-dataset">
        <Database size={15} />
        {datasetName}
      </div>

      <div className="ql-v2-schema-tables">
        {loading && (
          <p className="ql-v2-schema-message">
            Loading database schema...
          </p>
        )}

        {error && (
          <p role="alert" className="ql-auth-error">
            {error}
          </p>
        )}

        {!loading && !error &&
          filteredTables.length === 0 && (
            <p className="ql-v2-schema-message">
              No matching tables.
            </p>
          )}

        {!loading && !error &&
          filteredTables.map((table) => {
            const isExpanded =
              expanded.includes(table.name);

            return (
              <div key={table.name}>
                <button
                  type="button"
                  className="ql-v2-schema-table"
                  aria-expanded={isExpanded}
                  onClick={() => toggleTable(table.name)}
                >
                  {isExpanded
                    ? <ChevronDown size={14} />
                    : <ChevronRight size={14} />}

                  <Table2 size={15} />

                  <span>{table.name}</span>

                  <small>
                    {table.estimatedRows.toLocaleString()}
                  </small>
                </button>

                {isExpanded && (
                  <div className="ql-v2-schema-columns">
                    {table.columns.map((column) => {
                      const foreignKey =
                        table.foreignKeys?.find(
                          (key) =>
                            key.column === column.name
                        );

                      return (
                        <div
                          className="ql-v2-schema-column"
                          key={column.name}
                        >
                          {column.isPrimaryKey
                            ? <KeyRound size={12} />
                            : foreignKey
                              ? <Link2 size={12} />
                              : null}

                          <span>{column.name}</span>

                          <small>{column.dataType}</small>
                        </div>
                      );
                    })}

                    {!!table.indexes?.length && (
                      <div className="ql-v2-schema-indexes">
                        <strong>Indexes</strong>

                        {table.indexes.map((index) => (
                          <code
                            key={index.name}
                            title={index.definition}
                          >
                            {index.name}
                          </code>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
      </div>
    </aside>
  );
}
