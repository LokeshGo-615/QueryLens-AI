
import type {
  BenchmarkStatistics,
  BenchmarkComparison,
} from "./benchmarks.types.js";

const round = (
  value: number,
  digits = 3
): number => {

  return Number(value.toFixed(digits));
};

export const calculateMean = (
  values: number[]
): number => {

  if (values.length === 0) {
    throw new Error(
      "Cannot calculate mean of empty values"
    );
  }

  return values.reduce(
    (sum, value) => sum + value,
    0
  ) / values.length;
};

export const calculateMedian = (
  values: number[]
): number => {

  if (values.length === 0) {
    throw new Error(
      "Cannot calculate median of empty values"
    );
  }

  const sorted = [...values].sort(
    (a, b) => a - b
  );

  const middle = Math.floor(
    sorted.length / 2
  );

  if (sorted.length % 2 !== 0) {

    return sorted[middle];

  }

  return (
    sorted[middle - 1] +
    sorted[middle]
  ) / 2;
};

export const calculateStandardDeviation = (
  values: number[]
): number => {

  const mean = calculateMean(values);

  const variance = values.reduce(
    (sum, value) => {

      return sum +
        Math.pow(value - mean, 2);

    },
    0
  ) / values.length;

  return Math.sqrt(variance);
};

export const calculatePercentile = (
  values: number[],
  percentile: number
): number => {

  if (values.length === 0) {
    throw new Error(
      "Cannot calculate percentile of empty values"
    );
  }

  if (
    !Number.isFinite(percentile) ||
    percentile < 0 ||
    percentile > 100
  ) {
    throw new Error(
      "Percentile must be between 0 and 100"
    );
  }

  const sorted = [...values].sort(
    (a, b) => a - b
  );

  const rank = Math.max(
    0,
    Math.ceil(
      (percentile / 100) * sorted.length
    ) - 1
  );

  return sorted[rank];
};

export const calculateStatistics = (
  values: number[]
): BenchmarkStatistics => {

  if (
    values.length === 0 ||
    values.some(
      value =>
        !Number.isFinite(value) ||
        value < 0
    )
  ) {

    throw new Error(
      "Invalid benchmark measurements"
    );

  }

  return {

    min: Math.min(...values),

    max: Math.max(...values),

    mean: calculateMean(values),

    median: calculateMedian(values),

    standardDeviation:
      calculateStandardDeviation(values),

    p95: calculatePercentile(values, 95),

    totalRuns: values.length,

  };
};

export const compareBenchmarks = (
  baseline: BenchmarkStatistics,
  optimized: BenchmarkStatistics
): BenchmarkComparison => {

  const baselineMedian =
    baseline.median;

  const optimizedMedian =
    optimized.median;

  const timeSaved =
    baselineMedian - optimizedMedian;

  const improvement =
    baselineMedian > 0
      ? (timeSaved / baselineMedian) * 100
      : null;

  const speedup =
    optimizedMedian > 0
      ? baselineMedian / optimizedMedian
      : null;

  const noiseThreshold = Math.max(

    baselineMedian * 0.05,

    0.05

  );

  let verdict:
    BenchmarkComparison["verdict"] =
      "inconclusive";

  if (timeSaved > noiseThreshold) {

    verdict = "improved";

  } else if (
    timeSaved < -noiseThreshold
  ) {

    verdict = "regressed";

  }

  return {

    baselineMedianMs:
      round(baselineMedian),

    optimizedMedianMs:
      round(optimizedMedian),

    timeSavedMs:
      round(timeSaved),

    improvementPercentage:
      improvement === null
        ? null
        : round(improvement, 2),

    speedup:
      speedup === null
        ? null
        : round(speedup, 2),

    verdict,

  };
};
