
import { ApiError } from "../../utils/ApiError.js";

import {
  recommendIndexes,
} from "../indexes/indexes.service.js";

import type {
  BenchmarkInput,
} from "./benchmarks.types.js";

const ALLOWED_COLUMNS:
  Record<string, readonly string[]> = {

  customers: ["id"],

  products: [
    "id",
    "price",
    "stock",
  ],

  orders: [
    "id",
    "customer_id",
    "total_amount",
  ],

  order_items: [
    "id",
    "order_id",
    "product_id",
    "quantity",
    "unit_price",
  ],

  payments: [
    "id",
    "order_id",
    "amount",
  ],
};

export const quoteIdentifier = (
  identifier: string
): string => {

  return `"${identifier.replace(/"/g, '""')}"`;
};

export const validateBenchmarkInput =
  async (input: BenchmarkInput) => {

    const allowedColumns =
      ALLOWED_COLUMNS[input.tableName];

    if (
      !allowedColumns ||
      !allowedColumns.includes(input.columnName)
    ) {

      throw new ApiError(
        400,
        "Unsupported benchmark column"
      );
    }

    const pattern =
      /^SELECT\s+\*\s+FROM\s+([a-z_][a-z0-9_]*)\s+WHERE\s+([a-z_][a-z0-9_]*)\s*(>=|<=|=|>|<)\s*(-?\d+(?:\.\d+)?)\s*;?$/i;

    const match = input.query.trim().match(pattern);

    if (!match) {

      throw new ApiError(
        400,
        "Benchmark currently supports simple SELECT * queries with numeric filters"
      );
    }

    const [, rawTable, rawColumn, operator, value] =
      match;

    const tableName = rawTable.toLowerCase();

    const columnName = rawColumn.toLowerCase();

    if (
      tableName !== input.tableName ||
      columnName !== input.columnName
    ) {

      throw new ApiError(
        400,
        "Query does not match the selected index candidate"
      );
    }

    if (!Number.isFinite(Number(value))) {

      throw new ApiError(
        400,
        "Invalid numeric filter"
      );
    }

    const table = quoteIdentifier(tableName);

    const column = quoteIdentifier(columnName);

    // Only validated identifiers, operators
    // and numeric literals are used.

    const query =
      `SELECT * FROM public.${table} ` +
      `WHERE ${column} ${operator} ${value}`;

    const advisorResult =
      await recommendIndexes({
        datasetId: input.datasetId,
        query: input.query,
      });

    const candidate =
      advisorResult.recommendations.find(
        recommendation =>
          recommendation.tableName === tableName &&
          recommendation.columns.length === 1 &&
          recommendation.columns[0] === columnName
      );

    if (!candidate) {

      throw new ApiError(
        400,
        "No matching index recommendation found"
      );
    }

    const indexName =
      `ql_exp_${tableName}_${columnName}`;

    const indexSql =
      `CREATE INDEX ${quoteIdentifier(indexName)} ` +
      `ON public.${table} USING btree (${column});`;

    return {
      query,
      indexName,
      indexSql,
    };
  };
