
import assert from "node:assert/strict";

import {
  compareRowMultisets,
} from "../modules/optimization/optimization.equivalence.js";

import {
  checkVerificationEligibility,
} from "../modules/optimization/optimization.verification-policy.js";

// Same results

assert.equal(
  compareRowMultisets(
    [["1"], ["2"]],
    [["1"], ["2"]]
  ),
  true
);

console.log("PASS: Identical rows");

// Different order

assert.equal(
  compareRowMultisets(
    [["1"], ["2"], ["3"]],
    [["3"], ["1"], ["2"]]
  ),
  true
);

console.log("PASS: Different row ordering");

// Matching duplicates

assert.equal(
  compareRowMultisets(
    [["1"], ["1"], ["2"]],
    [["2"], ["1"], ["1"]]
  ),
  true
);

console.log("PASS: Matching duplicates");

// Different duplicates

assert.equal(
  compareRowMultisets(
    [["1"], ["1"], ["2"]],
    [["1"], ["2"], ["2"]]
  ),
  false
);

console.log("PASS: Different duplicate counts");

// NULL values

assert.equal(
  compareRowMultisets(
    [["1", null]],
    [["1", null]]
  ),
  true
);

console.log("PASS: Matching NULL values");

// NULL vs string

assert.equal(
  compareRowMultisets(
    [[null]],
    [["null"]]
  ),
  false
);

console.log("PASS: NULL versus string");

// Different values

assert.equal(
  compareRowMultisets(
    [["500"]],
    [["800"]]
  ),
  false
);

console.log("PASS: Different values");

// Different row counts

assert.equal(
  compareRowMultisets(
    [["1"], ["2"]],
    [["1"]]
  ),
  false
);

console.log("PASS: Different row counts");

// Empty results

assert.equal(
  compareRowMultisets([], []),
  true
);

console.log("PASS: Empty results");

// Large integer precision

assert.equal(
  compareRowMultisets(
    [["9007199254740992"]],
    [["9007199254740993"]]
  ),
  false
);

console.log("PASS: Large integer precision");

// Supported query policy

assert.equal(
  checkVerificationEligibility(
    "SELECT * FROM orders WHERE customer_id + 0 = 105;"
  ).eligible,
  true
);

console.log("PASS: Supported rewrite");

// Unsupported ordering

assert.equal(
  checkVerificationEligibility(
    "SELECT * FROM orders ORDER BY id;"
  ).eligible,
  false
);

console.log("PASS: Ordering restriction");

// Unsupported functions

assert.equal(
  checkVerificationEligibility(
    "SELECT NOW() FROM orders;"
  ).eligible,
  false
);

console.log("PASS: Volatile function restriction");

console.log(
  "\nAll equivalence tests passed"
);
