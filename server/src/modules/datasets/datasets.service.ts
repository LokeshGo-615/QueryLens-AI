
import { labPool } from "../../config/database.js";

import type {
  Dataset,
  DatasetSchema,
  TableSchema,
} from "./datasets.types.js";

export const getDatasets = (): Dataset[] => {
  return [
    {
      id: "ecommerce",
      name: "E-Commerce",
      description:
        "A synthetic relational dataset containing customers, products, orders, order items and payments.",
      database: "PostgreSQL",
      tables: 5,
      estimatedRecords: 412000,
      difficulty: "intermediate",
    },
  ];
};

export const getDatasetSchema =
  async (): Promise<DatasetSchema> => {

    const tablesResult = await labPool.query(`
      SELECT
        relname AS table_name,
        GREATEST(reltuples, 0)::BIGINT AS estimated_rows
      FROM pg_class
      JOIN pg_namespace
        ON pg_namespace.oid = pg_class.relnamespace
      WHERE nspname = 'public'
        AND relkind = 'r'
      ORDER BY relname
    `);

    const tables: TableSchema[] = [];

    for (const table of tablesResult.rows) {
      const tableName = table.table_name;

      const [
        columnsResult,
        foreignKeysResult,
        indexesResult,
      ] = await Promise.all([
        labPool.query(
          `
          SELECT
            c.column_name AS name,
            c.data_type,
            c.is_nullable,
            c.column_default,

            EXISTS (
              SELECT 1
              FROM information_schema.table_constraints tc
              JOIN information_schema.key_column_usage kcu
                ON tc.constraint_name = kcu.constraint_name
                AND tc.constraint_schema = kcu.constraint_schema
                AND tc.table_name = kcu.table_name
              WHERE tc.constraint_type = 'PRIMARY KEY'
                AND tc.table_schema = c.table_schema
                AND tc.table_name = c.table_name
                AND kcu.column_name = c.column_name
            ) AS is_primary_key

          FROM information_schema.columns c
          WHERE c.table_schema = 'public'
            AND c.table_name = $1
          ORDER BY c.ordinal_position
          `,
          [tableName]
        ),

        labPool.query(
          `
          SELECT
            a.attname AS column_name,
            ft.relname AS referenced_table,
            fa.attname AS referenced_column
          FROM pg_constraint con
          JOIN pg_class t
            ON t.oid = con.conrelid
          JOIN pg_namespace ns
            ON ns.oid = t.relnamespace
          JOIN pg_class ft
            ON ft.oid = con.confrelid
          CROSS JOIN LATERAL
            unnest(con.conkey, con.confkey)
            AS keys(local_col, foreign_col)
          JOIN pg_attribute a
            ON a.attrelid = t.oid
            AND a.attnum = keys.local_col
          JOIN pg_attribute fa
            ON fa.attrelid = ft.oid
            AND fa.attnum = keys.foreign_col
          WHERE con.contype = 'f'
            AND ns.nspname = 'public'
            AND t.relname = $1
          `,
          [tableName]
        ),

        labPool.query(
          `
          SELECT
            indexname,
            indexdef
          FROM pg_indexes
          WHERE schemaname = 'public'
            AND tablename = $1
          ORDER BY indexname
          `,
          [tableName]
        ),
      ]);

      tables.push({
        name: tableName,

        estimatedRows: Number(table.estimated_rows),

        columns: columnsResult.rows.map((column) => ({
          name: column.name,
          dataType: column.data_type,
          nullable: column.is_nullable === "YES",
          defaultValue: column.column_default,
          isPrimaryKey: column.is_primary_key,
        })),

        foreignKeys: foreignKeysResult.rows.map((key) => ({
          column: key.column_name,
          referencedTable: key.referenced_table,
          referencedColumn: key.referenced_column,
        })),

        indexes: indexesResult.rows.map((index) => ({
          name: index.indexname,
          definition: index.indexdef,
        })),
      });
    }

    return {
      datasetId: "ecommerce",
      database: "PostgreSQL",
      tables,
    };
  };
