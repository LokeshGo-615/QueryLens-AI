
const allowedTables = new Set([
  "customers",
  "products",
  "orders",
  "order_items",
  "payments",
]);

const identifier = "[a-z_][a-z0-9_]*";

const projection =
  `(?:\\*|${identifier}(?:\\s*,\\s*${identifier})*)`;

const numericLiteral =
  "-?\\d+(?:\\.\\d+)?";

const predicate =
  `${identifier}` +
  `(?:\\s*[+\\-]\\s*${numericLiteral})?` +
  `\\s*(?:>=|<=|=|>|<)\\s*` +
  numericLiteral;

const supportedPattern = new RegExp(
  `^SELECT\\s+(${projection})` +
  `\\s+FROM\\s+(${identifier})` +
  `(?:\\s+WHERE\\s+(${predicate}))?` +
  `\\s*;?$`,
  "i"
);

export interface VerificationEligibility {
  eligible: boolean;
  reason: string;
}

export const checkVerificationEligibility = (
  query: string
): VerificationEligibility => {

  const match =
    supportedPattern.exec(query.trim());

  if (!match) {

    return {

      eligible: false,

      reason:
        "Automatic verification currently supports simple single-table SELECT queries with optional numeric predicates. Complex queries and ordering or pagination require additional verification rules.",

    };
  }

  const tableName =
    match[2]?.toLowerCase();

  if (
    !tableName ||
    !allowedTables.has(tableName)
  ) {

    return {

      eligible: false,

      reason:
        "Query references an unsupported dataset table",

    };
  }

  return {

    eligible: true,

    reason:
      "Query satisfies the supported verification policy",

  };
};
