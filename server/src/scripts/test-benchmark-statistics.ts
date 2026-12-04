
import assert from "node:assert/strict";

import {
  calculateStatistics,
  compareBenchmarks,
  calculateMedian,
} from "../modules/benchmarks/benchmarks.statistics.js";

const baselineRuns = [
  8.2,
  8.5,
  8.4,
  25.0,
  8.3,
];

const optimizedRuns = [
  0.11,
  0.12,
  0.13,
  0.12,
  0.14,
];

const baseline =
  calculateStatistics(baselineRuns);

const optimized =
  calculateStatistics(optimizedRuns);

const comparison =
  compareBenchmarks(
    baseline,
    optimized
  );

console.log("Baseline statistics:");

console.table(baseline);

console.log("Optimized statistics:");

console.table(optimized);

console.log("Performance comparison:");

console.table(comparison);

assert.equal(baseline.median, 8.4);

assert.equal(optimized.median, 0.12);

assert.equal(comparison.speedup, 70);

assert.equal(comparison.verdict, "improved");

assert.equal(
  calculateMedian([1, 2, 3, 4]),
  2.5
);

assert.equal(
  compareBenchmarks(
    calculateStatistics([8.5]),
    calculateStatistics([8.49])
  ).verdict,
  "inconclusive"
);

assert.equal(
  compareBenchmarks(
    calculateStatistics([5]),
    calculateStatistics([10])
  ).verdict,
  "regressed"
);

assert.throws(
  () => calculateStatistics([])
);

assert.throws(
  () => calculateStatistics([-1])
);

console.log(
  "All benchmark statistics tests passed"
);
