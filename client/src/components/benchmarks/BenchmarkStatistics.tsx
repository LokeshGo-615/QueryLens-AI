
import type {
  BenchmarkResult,
  BenchmarkStatistics as Statistics,
} from "../../types/benchmarks.types";

interface Props {
  result: BenchmarkResult;
}

const metrics: {
  label: string;
  key: keyof Statistics;
}[] = [

  { label: "Minimum", key: "min" },

  { label: "Maximum", key: "max" },

  { label: "Mean", key: "mean" },

  { label: "Median", key: "median" },

  {
    label: "Standard Deviation",
    key: "standardDeviation",
  },

  { label: "P95 Latency", key: "p95" },

  { label: "Total Runs", key: "totalRuns" },

];

export default function BenchmarkStatistics({
  result,
}: Props) {

  const baseline =
    result.baseline.statistics;

  const optimized =
    result.optimized.statistics;

  const formatValue = (
    value: number,
    key: keyof Statistics
  ) => {

    return key === "totalRuns"
      ? value.toString()
      : `${value.toFixed(3)} ms`;
  };

  return (

    <div className="ql-benchmark-statistics">

      <h3>Detailed Statistics</h3>

      <div className="ql-benchmark-table-wrapper">

        <table className="ql-benchmark-table">

          <thead>

            <tr>
              <th>Metric</th>
              <th>Baseline</th>
              <th>Optimized</th>
            </tr>

          </thead>

          <tbody>

            {metrics.map(({ label, key }) => (

              <tr key={key}>

                <td>{label}</td>

                <td>
                  {formatValue(
                    baseline[key],
                    key
                  )}
                </td>

                <td>
                  {formatValue(
                    optimized[key],
                    key
                  )}
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      <p className="ql-benchmark-note">

        P95 is descriptive only for this small
        sample of benchmark executions.

      </p>

      <h3>Individual Executions</h3>

      <div className="ql-benchmark-table-wrapper">

        <table className="ql-benchmark-table">

          <thead>

            <tr>
              <th>Run</th>
              <th>Condition</th>
              <th>Execution</th>
              <th>Planning</th>
              <th>Buffer Hits</th>
              <th>Buffer Reads</th>
              <th>Rows</th>
            </tr>

          </thead>

          <tbody>

            {(
              ["baseline", "optimized"] as const
            ).flatMap(condition =>

              result[condition].runs.map(run => (

                <tr
                  key={
                    `${condition}-${run.runNumber}`
                  }
                >

                  <td>{run.runNumber}</td>

                  <td>{condition}</td>

                  <td>
                    {run.executionTimeMs.toFixed(3)}
                    {" ms"}
                  </td>

                  <td>
                    {run.planningTimeMs.toFixed(3)}
                    {" ms"}
                  </td>

                  <td>
                    {run.sharedHitBlocks.toLocaleString()}
                  </td>

                  <td>
                    {run.sharedReadBlocks.toLocaleString()}
                  </td>

                  <td>
                    {run.actualRows.toLocaleString()}
                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </div>

  );
}
