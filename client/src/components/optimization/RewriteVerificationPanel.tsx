
import { useState } from "react";

import {
  ShieldCheck,
  LoaderCircle,
  AlertTriangle,
  Info,
  ArrowRight,
} from "lucide-react";

import {
  useRewriteVerification,
} from "../../hooks/useRewriteVerification";

import {
  getOptimizationError,
} from "../../hooks/useOptimization";

import EquivalenceSummary from
  "./EquivalenceSummary";

import RewriteBenchmarkResults from
  "./RewriteBenchmarkResults";

interface Props {
  datasetId: string;
  originalQuery: string;
  optimizedQuery: string;
  onApplyQuery: (query: string) => void;
  disabled?: boolean;
}

export default function RewriteVerificationPanel({
  datasetId,
  originalQuery,
  optimizedQuery,
  onApplyQuery,
  disabled = false,
}: Props) {

  const [iterations, setIterations] =
    useState(5);

  const {
    mutate,
    data,
    isPending,
    isError,
    error,
    reset,
  } = useRewriteVerification();

  const handleVerify = () => {

    mutate({

      datasetId,
      originalQuery,
      optimizedQuery,
      iterations,

    });
  };

  const canApply =

    !disabled &&

    !isPending &&

    data?.verificationStatus === "verified" &&

    data.equivalence.status === "equivalent" &&

    data.equivalence.originalRowCount !== null &&

    data.equivalence.originalRowCount > 0 &&

    data.benchmark?.comparison.verdict === "improved";

  return (

    <section className="ql-opt-verification">

      <div className="ql-opt-section-heading">

        <ShieldCheck size={20} />

        <h3>Verify SQL rewrite</h3>

      </div>

      <p className="ql-opt-description">

        Compare complete query results on the same
        database snapshot, then measure performance
        using repeated PostgreSQL benchmarks.

      </p>

      <div className="ql-opt-controls">

        <label>

          Benchmark iterations

          <select

            value={iterations}

            disabled={isPending || disabled}

            onChange={(event) => {

              setIterations(
                Number(event.target.value)
              );

              reset();

            }}

          >

            {[3, 5, 7, 10].map((value) => (

              <option
                key={value}
                value={value}
              >

                {value} runs

              </option>

            ))}

          </select>

        </label>

        <button

          type="button"

          className="ql-opt-button primary"

          onClick={handleVerify}

          disabled={isPending || disabled}

        >

          {isPending ? (

            <LoaderCircle
              size={17}
              className="ql-opt-spin"
            />

          ) : (

            <ShieldCheck size={17} />

          )}

          {isPending
            ? "Verifying..."
            : data
              ? "Run verification again"
              : "Verify & benchmark"}

        </button>

      </div>

      {isPending && (

        <div className="ql-opt-loading">

          <LoaderCircle
            size={26}
            className="ql-opt-spin"
          />

          <strong>Verifying query results</strong>

          <p>

            Comparing result schemas, values,
            duplicate counts and execution times.

          </p>

          <small>

            This operation may take several seconds.

          </small>

        </div>

      )}

      {isError && (

        <div className="ql-opt-notice error">

          <AlertTriangle size={18} />

          <p>{getOptimizationError(error)}</p>

        </div>

      )}

      {data && !isPending && !isError && (

        <>

          <EquivalenceSummary
            result={data.equivalence}
          />

          {data.benchmark && (

            <RewriteBenchmarkResults

              key={data.verifiedAt}

              result={data.benchmark}

            />

          )}

          {data.warnings.map(
            (warning, index) => (

              <div
                key={index}
                className="ql-opt-notice"
              >

                <Info size={16} />

                <p>{warning}</p>

              </div>

            )
          )}

          <button

            type="button"

            className="ql-opt-button primary"

            disabled={!canApply}

            onClick={() => {

              if (canApply) {

                onApplyQuery(optimizedQuery);

              }
            }}

          >

            Apply rewrite to editor

            <ArrowRight size={17} />

          </button>

          <p className="ql-opt-muted">

            Applying a rewrite is enabled only
            after a non-empty snapshot match
            and an improved benchmark verdict.
            Review the SQL before running it.

          </p>

        </>

      )}

    </section>
  );
}
