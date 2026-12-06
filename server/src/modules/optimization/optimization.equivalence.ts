
import type {
  PoolClient,
  FieldDef,
} from "pg";

import type {
  EquivalenceResult,
} from "./optimization.types.js";

export const MAX_VERIFICATION_ROWS = 10000;

type ResultRow = (string | null)[];

export const compareRowMultisets = (
  originalRows: ResultRow[],
  optimizedRows: ResultRow[]
): boolean => {

  if (
    originalRows.length !==
    optimizedRows.length
  ) {

    return false;
  }

  const frequencies =
    new Map<string, number>();

  // Count original rows

  for (const row of originalRows) {

    const key = JSON.stringify(row);

    frequencies.set(
      key,
      (frequencies.get(key) ?? 0) + 1
    );
  }

  // Remove optimized rows

  for (const row of optimizedRows) {

    const key = JSON.stringify(row);

    const count =
      frequencies.get(key) ?? 0;

    if (count === 0) {

      return false;
    }

    if (count === 1) {

      frequencies.delete(key);

    } else {

      frequencies.set(key, count - 1);
    }
  }

  return frequencies.size === 0;
};

export const compareColumns = (
  originalFields: FieldDef[],
  optimizedFields: FieldDef[]
): boolean => {

  if (
    originalFields.length !==
    optimizedFields.length
  ) {

    return false;
  }

  return originalFields.every(
    (field, index) => {

      const other =
        optimizedFields[index];

      return (

        other !== undefined &&

        field.name === other.name &&

        field.dataTypeID ===
          other.dataTypeID &&

        field.dataTypeModifier ===
          other.dataTypeModifier

      );
    }
  );
};

const fetchBoundedResult = async (
  client: PoolClient,
  query: string
) => {

  const normalizedQuery =
    query.trim().replace(/;\s*$/, "");

  const boundedQuery = `
    SELECT *
    FROM (${normalizedQuery})
      AS querylens_verification
    LIMIT $1
  `;

  return client.query<ResultRow>({

    text: boundedQuery,

    values: [
      MAX_VERIFICATION_ROWS + 1,
    ],

    rowMode: "array",

    // Preserve PostgreSQL text values
    // instead of converting them to JS numbers/dates.

    types: {

      getTypeParser: () =>
        (value: string) => value,

    },

  });
};

export const verifyResultEquivalence = async (
  client: PoolClient,
  originalQuery: string,
  optimizedQuery: string
): Promise<EquivalenceResult> => {

  const startedAt = performance.now();

  const elapsed = () =>
    Number(
      (performance.now() - startedAt)
        .toFixed(2)
    );

  // Both queries use the same connection
  // and repeatable-read transaction.

  const original =
    await fetchBoundedResult(
      client,
      originalQuery
    );

  const optimized =
    await fetchBoundedResult(
      client,
      optimizedQuery
    );

  const columnsMatch = compareColumns(
    original.fields,
    optimized.fields
  );

  const baseResult = {

    originalRowCount:
      original.rows.length >
      MAX_VERIFICATION_ROWS
        ? null
        : original.rows.length,

    optimizedRowCount:
      optimized.rows.length >
      MAX_VERIFICATION_ROWS
        ? null
        : optimized.rows.length,

    columnsMatch,

    comparisonMethod: "multiset" as const,

    rowLimit: MAX_VERIFICATION_ROWS,

  };

  // Output schema mismatch

  if (!columnsMatch) {

    return {

      ...baseResult,

      status: "not_equivalent",

      rowsMatch: null,

      reason:
        "Result column names, order or data types do not match",

      verificationTimeMs: elapsed(),

    };
  }

  // Never verify truncated results

  if (
    original.rows.length >
      MAX_VERIFICATION_ROWS ||

    optimized.rows.length >
      MAX_VERIFICATION_ROWS
  ) {

    return {

      ...baseResult,

      status: "inconclusive",

      rowsMatch: null,

      reason:
        "Result size exceeds the verification row limit. Full equivalence could not be checked.",

      verificationTimeMs: elapsed(),

    };
  }

  // Compare complete result multisets

  const rowsMatch = compareRowMultisets(
    original.rows,
    optimized.rows
  );

  return {

    ...baseResult,

    status: rowsMatch
      ? "equivalent"
      : "not_equivalent",

    rowsMatch,

    reason: rowsMatch
      ? "Complete result multisets match on the current database snapshot"
      : "Result values or duplicate row counts differ",

    verificationTimeMs: elapsed(),

  };
};
