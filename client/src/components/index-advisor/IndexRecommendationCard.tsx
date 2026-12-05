
import {
  Database,
  Copy,
  AlertTriangle,
  CheckCircle2,
  Info,
  FlaskConical,
} from "lucide-react";

import { toast } from "sonner";

import type {
  IndexRecommendation,
} from "../../types/indexes.types";

interface Props {
  recommendation: IndexRecommendation;
  onBenchmark: (
    recommendation: IndexRecommendation
  ) => void;
}

export default function IndexRecommendationCard({
  recommendation,
  onBenchmark,
}: Props) {

  const handleCopy = async () => {

    try {

      await navigator.clipboard.writeText(
        recommendation.suggestedSql
      );

      toast.success(
        "Index SQL copied to clipboard"
      );

    } catch {

      toast.error(
        "Unable to copy SQL"
      );
    }
  };

  return (
    <article className="ql-index-card">

      <div className="ql-index-header">

        <div className="ql-index-title">

          <Database
            size={21}
            color="#818cf8"
          />

          <div>
            <h3>
              {recommendation.tableName}.
              {recommendation.columns.join(", ")}
            </h3>

            <span className="ql-muted">
              {recommendation.indexMethod.toUpperCase()}
              {" index candidate"}
            </span>
          </div>

        </div>

        <span
          className={
            `ql-index-priority ql-priority-${recommendation.priority}`
          }
        >
          {recommendation.priority} priority
        </span>

      </div>

      <div className="ql-index-stats">

        <div>
          <span>Examined / loop</span>
          <strong>
            {recommendation.examinedRowsPerLoop.toLocaleString()}
          </strong>
        </div>

        <div>
          <span>Returned / loop</span>
          <strong>
            {recommendation.returnedRowsPerLoop.toLocaleString()}
          </strong>
        </div>

        <div>
          <span>Filtered</span>
          <strong>
            {recommendation.filteredPercentage.toFixed(2)}%
          </strong>
        </div>

      </div>

      <div className="ql-index-reason">

        <AlertTriangle
          size={18}
          color="#f59e0b"
        />

        <p>{recommendation.reason}</p>

      </div>

      <div className="ql-index-sql">

        <div className="ql-index-sql-header">

          <span>Recommended SQL</span>

          <button
            className="ql-secondary-button"
            onClick={handleCopy}
          >
            <Copy size={14} />
            Copy SQL
          </button>

        </div>

        <pre>
          <code>
            {recommendation.suggestedSql}
          </code>
        </pre>

      </div>

      <div className="ql-index-information">

        <div>

          <h4>
            <CheckCircle2
              size={17}
              color="#22c55e"
            />
            Potential Benefits
          </h4>

          <ul>
            {recommendation.benefits.map(
              (benefit) => (
                <li key={benefit}>
                  {benefit}
                </li>
              )
            )}
          </ul>

        </div>

        <div>

          <h4>
            <Info
              size={17}
              color="#818cf8"
            />
            Trade-offs
          </h4>

          <ul>
            {recommendation.tradeOffs.map(
              (tradeOff) => (
                <li key={tradeOff}>
                  {tradeOff}
                </li>
              )
            )}
          </ul>

        </div>

      </div>

      {recommendation.requiresBenchmark && (

        <div className="ql-index-benchmark">

          <FlaskConical size={17} />

          Benchmark required to verify
          actual performance improvement.

        </div>

      )}

      <button
  className="ql-primary-button ql-run-benchmark-button"
  onClick={() => onBenchmark(recommendation)}
>
  <FlaskConical size={17} />
  Open Performance Lab
</button>

    </article>
  );
}
