import { useState } from "react";

import {
  FlaskConical,
  Play,
  LoaderCircle,
  ShieldCheck,
  AlertTriangle,
  Info,
} from "lucide-react";

import { useBenchmark } from "../../hooks/useBenchmark";

import type {
  IndexRecommendation,
} from "../../types/indexes.types";

import BenchmarkSummary from "./BenchmarkSummary";
import BenchmarkCharts from "./BenchmarkCharts";
import BenchmarkStatistics from "./BenchmarkStatistics";
import BenchmarkPlanComparison from "./BenchmarkPlanComparison";

interface Props {
  datasetId: string;
  query: string;
  recommendation: IndexRecommendation;
}

const benchmarkPattern =
  /^SELECT\s+\*\s+FROM\s+([a-z_][a-z0-9_]*)\s+WHERE\s+([a-z_][a-z0-9_]*)\s*(>=|<=|=|>|<)\s*(-?\d+(?:\.\d+)?)\s*;?$/i;

export default function BenchmarkPanel({
  datasetId,
  query,
  recommendation,
}: Props) {
  const [iterations, setIterations] = useState<number>(5);

  const {
    mutate,
    data,
    isPending,
    isError,
    error,
  } = useBenchmark();

  const columnName = recommendation.columns[0];

  const match = query.trim().match(benchmarkPattern);

  const supported =
    recommendation.columns.length === 1 &&
    !!columnName &&
    !!match &&
    match[1].toLowerCase() ===
      recommendation.tableName.toLowerCase() &&
    match[2].toLowerCase() ===
      columnName.toLowerCase();

  const errorMessage =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Unable to complete benchmark";

  const handleBenchmark = () => {
    if (isPending || !supported || !columnName) {
      return;
    }

    mutate({
      datasetId,
      query,
      tableName: recommendation.tableName,
      columnName,
      iterations,
    });
  };

  return (
    <section className="ql-panel ql-benchmark-panel">

      {/* Panel Heading */}

      <div className="ql-panel-heading">
        <div className="ql-index-title">
          <FlaskConical
            size={20}
            color="#818cf8"
          />

          <h2>Performance Lab</h2>
        </div>

        <span>
          {recommendation.tableName}.
          {recommendation.columns.join(", ")}
        </span>
      </div>

      <div className="ql-benchmark-content">

        {/* Benchmark Toolbar */}

        <div className="ql-benchmark-toolbar">
          <div>
            <h3>Validate Index Performance</h3>

            <p>
              Compare execution performance
              before and after creating an
              experimental index.
            </p>
          </div>

          <div className="ql-benchmark-actions">
            <label>
              Iterations

              <select
                value={iterations}
                disabled={isPending}
                onChange={(event) =>
                  setIterations(
                    Number(event.target.value)
                  )
                }
              >
                <option value={3}>3 runs</option>
                <option value={5}>5 runs</option>
                <option value={7}>7 runs</option>
                <option value={10}>10 runs</option>
              </select>
            </label>

            <button
              type="button"
              className="ql-primary-button"
              onClick={handleBenchmark}
              disabled={isPending || !supported}
            >
              {isPending ? (
                <LoaderCircle
                  size={17}
                  className="ql-spinner"
                />
              ) : (
                <Play size={17} />
              )}

              {isPending
                ? "Benchmarking..."
                : "Run Benchmark"}
            </button>
          </div>
        </div>

        {/* Unsupported Query Notice */}

        {!supported && (
          <div className="ql-benchmark-notice">
            <Info size={18} />

            <span>
              This benchmark version supports
              single-table SELECT * queries
              with simple numeric filters
              matching the selected index.
            </span>
          </div>
        )}

        {/* Loading State */}

        {isPending && (
          <div
            className="ql-empty"
            role="status"
            aria-live="polite"
          >
            <LoaderCircle
              size={34}
              className="ql-spinner"
            />

            <h3>Running Performance Experiment</h3>

            <p>
              Measuring baseline performance,
              creating an experimental index
              and collecting optimized results.
            </p>

            <p>
              This may take several seconds
              or longer.
            </p>
          </div>
        )}

        {/* Error State */}

        {isError && !isPending && (
          <div
            className="ql-empty"
            role="alert"
          >
            <AlertTriangle size={32} />

            <h3>Benchmark Failed</h3>

            <p>{errorMessage}</p>

            <p>
              If the request timed out,
              the server may still be
              completing the experiment.
            </p>
          </div>
        )}

        {/* Initial State */}

        {!data &&
          !isPending &&
          !isError &&
          supported && (
            <div className="ql-empty">
              <FlaskConical size={34} />

              <h3>Ready to Benchmark</h3>

              <p>
                Run an isolated experiment
                to measure the actual
                impact of this index.
              </p>
            </div>
          )}

        {/* Benchmark Results */}

        {data && !isPending && !isError && (
          <div className="ql-benchmark-results">

            <div className="ql-benchmark-verdict">
              <span>
                Result:{" "}

                <strong
                  className={`ql-verdict-${data.comparison.verdict}`}
                >
                  {data.comparison.verdict}
                </strong>
              </span>

              <span className="ql-muted">
                {new Date(
                  data.benchmarkedAt
                ).toLocaleString()}
              </span>
            </div>

            <BenchmarkSummary result={data} />

            <BenchmarkCharts result={data} />

            <BenchmarkStatistics result={data} />

            <BenchmarkPlanComparison
              key={data.benchmarkedAt}
              result={data}
            />

            <div className="ql-benchmark-notice">
              <ShieldCheck
                size={19}
                color="#22c55e"
              />

              <span>
                Experimental index rolled back.
                Original lab dataset remains
                unchanged.
              </span>
            </div>

          </div>
        )}

      </div>
    </section>
  );
}