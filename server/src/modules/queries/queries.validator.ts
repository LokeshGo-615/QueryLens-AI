
import sqlParser from "node-sql-parser";

import { ApiError } from "../../utils/ApiError.js";

const { Parser } = sqlParser;

const parser = new Parser();

const options = {
  database: "Postgresql",
};

const allowedTables = new Set([
  "customers",
  "products",
  "orders",
  "order_items",
  "payments",
]);

const allowedFunctions = new Set([
  "COUNT",
  "SUM",
  "AVG",
  "MIN",
  "MAX",
  "ROUND",
  "ABS",
  "LOWER",
  "UPPER",
  "LENGTH",
  "COALESCE",
  "NULLIF",
  "EXTRACT",
  "DATE_TRUNC",
  "CONCAT",
  "TRIM",
  "NOW",
]);

const blockedNodeTypes = new Set([
  "insert",
  "update",
  "delete",
  "create",
  "drop",
  "alter",
  "truncate",
  "replace",
  "call",
  "execute",
  "set",
  "transaction",
]);

const getFunctionName = (value: unknown): string => {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  if (value && typeof value === "object") {
    const node = value as Record<string, unknown>;

    if (Array.isArray(node.name)) {
      return node.name
        .map((part) => {
          if (typeof part === "string") return part;

          return String(part?.value ?? "");
        })
        .join(".")
        .toUpperCase();
    }

    if (typeof node.value === "string") {
      return node.value.toUpperCase();
    }
  }

  return "";
};

const inspectAst = (value: unknown): void => {
  if (!value || typeof value !== "object") return;

  if (Array.isArray(value)) {
    value.forEach(inspectAst);
    return;
  }

  const node = value as Record<string, unknown>;

  const type = String(node.type ?? "").toLowerCase();

  if (blockedNodeTypes.has(type)) {
    throw new ApiError(
      400,
      "Only read-only SELECT queries are allowed"
    );
  }

  if (node.with && Array.isArray(node.with) && node.with.length) {
    throw new ApiError(
      400,
      "CTEs are not supported in this version"
    );
  }

  if (
    node.into &&
    (
      typeof node.into !== "object" ||
      Object.values(node.into).some(
        (item) => item !== null && item !== undefined
      )
    )
  ) {
    throw new ApiError(
      400,
      "SELECT INTO is not allowed"
    );
  }

  if (node.locking_read || node.for_update) {
    throw new ApiError(
      400,
      "Row-locking queries are not allowed"
    );
  }

  if (type === "function" || type === "aggr_func") {
    const name = getFunctionName(node.name);

    if (!allowedFunctions.has(name)) {
      throw new ApiError(
        400,
        `Unsupported SQL function: ${name || "unknown"}`
      );
    }
  }

  Object.values(node).forEach(inspectAst);
};

export const validateSqlQuery = (
  query: string
): string => {
  let ast;

  try {
    ast = parser.astify(query, options);
  } catch {
    throw new ApiError(
      400,
      "Invalid or unsupported PostgreSQL syntax"
    );
  }

  const statements = Array.isArray(ast) ? ast : [ast];

  if (statements.length !== 1) {
    throw new ApiError(
      400,
      "Only one SQL statement is allowed"
    );
  }

  const statement = statements[0];

  if (!statement || statement.type !== "select") {
    throw new ApiError(
      400,
      "Only SELECT queries are allowed"
    );
  }

  inspectAst(statement);

  const tables = parser.tableList(query, options);

  for (const table of tables) {
    const parts = table.split("::");

    const operation = parts[0];
    const schema = parts[1];
    const tableName = parts[2];

    if (
      operation !== "select" ||
      !["null", "public"].includes(schema) ||
      !allowedTables.has(tableName)
    ) {
      throw new ApiError(
        400,
        "Query references an unsupported table or schema"
      );
    }
  }

  return parser.sqlify(statement, options);
};
