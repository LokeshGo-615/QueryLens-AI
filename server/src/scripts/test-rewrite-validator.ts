
import assert from "node:assert/strict";

import {
  connectDatabases,
  disconnectDatabases,
} from "../config/database.js";

import {
  validateOptimizedQuery,
} from "../modules/optimization/optimization.validator.js";

const testCases = [

  {
    name: "No rewrite",
    query: null,
    expected: "not_required",
  },

  {
    name: "Valid SELECT",
    query:
      "SELECT * FROM orders WHERE customer_id = 105;",
    expected: "valid",
  },

  {
    name: "Invalid column",
    query:
      "SELECT unknown_column FROM orders;",
    expected: "invalid",
  },

  {
    name: "Unknown table",
    query:
      "SELECT * FROM unknown_table;",
    expected: "invalid",
  },

  {
    name: "Unsupported function",
    query:
      "SELECT pg_sleep(10);",
    expected: "invalid",
  },

  {
    name: "DELETE statement",
    query:
      "DELETE FROM orders;",
    expected: "invalid",
  },

  {
    name: "Multiple statements",
    query:
      "SELECT * FROM orders; DROP TABLE orders;",
    expected: "invalid",
  },

  {
    name: "Database metadata access",
    query:
      "SELECT * FROM pg_catalog.pg_tables;",
    expected: "invalid",
  },

];

const main = async () => {

  try {

    await connectDatabases();

    for (const test of testCases) {

      const result =
        await validateOptimizedQuery(
          test.query
        );

      assert.equal(

        result.status,

        test.expected,

        `Failed test: ${test.name}`

      );

      console.log(
        `PASS: ${test.name} -> ${result.status}`
      );
    }

    console.log(
      "\nAll rewrite validation tests passed"
    );

  } catch (error) {

    console.error(
      "Rewrite validation test failed:",
      error
    );

    process.exitCode = 1;

  } finally {

    await disconnectDatabases();

  }
};

void main();
