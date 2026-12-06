
import {
  ShieldCheck,
  ShieldAlert,
  CircleHelp,
  Check,
  X,
  Minus,
} from "lucide-react";

import type {
  EquivalenceResult,
} from "../../types/optimization.types";

interface Props {
  result: EquivalenceResult;
}

const MatchIndicator = ({
  value,
}: {
  value: boolean | null;
}) => {

  if (value === null) {

    return (
      <span className="ql-opt-neutral">
        <Minus size={15} />
        Not checked
      </span>
    );
  }

  return value ? (

    <span className="ql-opt-success">
      <Check size={15} />
      Match
    </span>

  ) : (

    <span className="ql-opt-danger">
      <X size={15} />
      Mismatch
    </span>

  );
};

export default function EquivalenceSummary({
  result,
}: Props) {

  const equivalent =
    result.status === "equivalent";

  const failed =
    result.status === "not_equivalent";

  const StatusIcon = equivalent
    ? ShieldCheck
    : failed
      ? ShieldAlert
      : CircleHelp;

  return (

    <section className="ql-opt-equivalence">

      <div className="ql-opt-section-header">

        <div className="ql-opt-section-heading">

          <StatusIcon
            size={20}
            className={
              equivalent
                ? "ql-opt-success"
                : failed
                  ? "ql-opt-danger"
                  : "ql-opt-warning"
            }
          />

          <h3>Result equivalence</h3>

        </div>

        <span
          className={
            equivalent
              ? "ql-opt-success"
              : failed
                ? "ql-opt-danger"
                : "ql-opt-warning"
          }
        >

          {equivalent
            ? "Snapshot match"
            : failed
              ? "Not equivalent"
              : "Inconclusive"}

        </span>

      </div>

      <p className="ql-opt-description">
        {result.reason}
      </p>

      <div className="ql-opt-metrics">

        <div className="ql-opt-metric">

          <span>Original rows</span>

          <strong>
            {result.originalRowCount ?? "—"}
          </strong>

        </div>

        <div className="ql-opt-metric">

          <span>Optimized rows</span>

          <strong>
            {result.optimizedRowCount ?? "—"}
          </strong>

        </div>

        <div className="ql-opt-metric">

          <span>Column schema</span>

          <MatchIndicator
            value={result.columnsMatch}
          />

        </div>

        <div className="ql-opt-metric">

          <span>Row values</span>

          <MatchIndicator
            value={result.rowsMatch}
          />

        </div>

      </div>

      <div className="ql-opt-meta">

        <span>
          Method: {result.comparisonMethod}
        </span>

        <span>
          Row limit: {result.rowLimit.toLocaleString()}
        </span>

        <span>
          {result.verificationTimeMs.toFixed(2)} ms
        </span>

      </div>

    </section>
  );
}
