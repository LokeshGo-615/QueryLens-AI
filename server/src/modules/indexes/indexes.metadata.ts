
import { labPool } from "../../config/database.js";

import type {
  IndexMetadata,
} from "./indexes.types.js";

interface IndexMetadataRow {
  index_name: string;
  schema_name: string;
  table_name: string;

  index_method: string;

  columns: (string | null)[];

  is_unique: boolean;
  is_primary: boolean;
  is_valid: boolean;
  is_ready: boolean;
  is_partial: boolean;

  definition: string;
  size_bytes: string;
}

export const getTableIndexes = async (
  tableName: string
): Promise<IndexMetadata[]> => {

  const result =
    await labPool.query<IndexMetadataRow>(
      `
      SELECT
        idx.relname AS index_name,
        ns.nspname AS schema_name,
        tbl.relname AS table_name,

        am.amname AS index_method,

        ARRAY(
          SELECT attr.attname::text
          FROM unnest(i.indkey)
            WITH ORDINALITY AS key(attnum, ord)
          LEFT JOIN pg_attribute attr
            ON attr.attrelid = tbl.oid
            AND attr.attnum = key.attnum
          WHERE key.ord <= i.indnkeyatts
          ORDER BY key.ord
        ) AS columns,

        i.indisunique AS is_unique,
        i.indisprimary AS is_primary,
        i.indisvalid AS is_valid,
        i.indisready AS is_ready,

        (i.indpred IS NOT NULL) AS is_partial,

        pg_get_indexdef(i.indexrelid)
          AS definition,

        pg_relation_size(i.indexrelid)
          AS size_bytes

      FROM pg_index i

      JOIN pg_class tbl
        ON tbl.oid = i.indrelid

      JOIN pg_class idx
        ON idx.oid = i.indexrelid

      JOIN pg_namespace ns
        ON ns.oid = tbl.relnamespace

      JOIN pg_am am
        ON am.oid = idx.relam

      WHERE ns.nspname = 'public'
        AND tbl.relname = $1

      ORDER BY idx.relname
      `,
      [tableName]
    );

  return result.rows.map((row) => ({
    name: row.index_name,
    schemaName: row.schema_name,
    tableName: row.table_name,

    method: row.index_method,
    columns: row.columns,

    isUnique: row.is_unique,
    isPrimary: row.is_primary,
    isValid: row.is_valid,
    isReady: row.is_ready,
    isPartial: row.is_partial,

    definition: row.definition,

    sizeBytes: Number(row.size_bytes),
  }));
};

export const getTableColumns = async (
  tableName: string
): Promise<string[]> => {

  const result = await labPool.query<{
    column_name: string;
  }>(
    `
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = $1
    ORDER BY ordinal_position
    `,
    [tableName]
  );

  return result.rows.map(
    (row) => row.column_name
  );
};

export const hasSupportingIndex = (
  indexes: IndexMetadata[],
  column: string
): boolean => {

  return indexes.some((index) => {

    if (!index.isValid) return false;

    if (!index.isReady) return false;

    if (index.isPartial) return false;

    if (index.method !== "btree") {
      return false;
    }

    return index.columns[0] === column;
  });
};
