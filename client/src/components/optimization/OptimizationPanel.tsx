
import {
  Sparkles,
  LoaderCircle,
  AlertTriangle,
  Info,
  BrainCircuit,
  ShieldCheck,
} from "lucide-react";

import {
  useOptimization,
  getOptimizationError,
} from "../../hooks/useOptimization";

import OptimizationSummary from
  "./OptimizationSummary";

import OptimizationSuggestionCard from
  "./OptimizationSuggestionCard";

import QueryRewriteViewer from
  "./QueryRewriteViewer";

import RewriteVerificationPanel from
  "./RewriteVerificationPanel";

interface Props {
  datasetId: string;
  query: string;
  onApplyQuery: (query: string) => void;
}

export default function OptimizationPanel({
  datasetId,
  query,
  onApplyQuery,
}: Props) {

  const {
    mutate,
    data,
    isPending,
    isError,
    error,
    variables,
  } = useOptimization();

  const isStale = Boolean(
  data &&
  variables &&
  (
    variables.query.trim() !== query.trim() ||
    variables.datasetId !== datasetId
  )
);

  const handleOptimize = () => {

    if (!query.trim()) return;

    mutate({

      datasetId,

      query: query.trim(),

    });
  };

  return (

    <section className="ql-opt-panel">

      <header className="ql-opt-header">

        <div className="ql-opt-heading">

          <div className="ql-opt-icon">

            <Sparkles size={23} />

          </div>

          <div>

            <h2>AI Optimization Studio</h2>

            <p>
              Evidence-driven SQL intelligence
            </p>

          </div>

        </div>

        <button

          type="button"

          className="ql-opt-button primary"

          onClick={handleOptimize}

          disabled={
            isPending || !query.trim()
          }

        >

          {isPending ? (

            <LoaderCircle
              size={17}
              className="ql-opt-spin"
            />

          ) : (

            <Sparkles size={17} />

          )}

          {isPending
            ? "Optimizing..."
            : data
              ? "Optimize again"
              : "Optimize query"}

        </button>

      </header>

      {!data && !isPending && !isError && (

        <div className="ql-opt-empty">

          <BrainCircuit size={40} />

          <h3>Understand and improve your SQL</h3>

          <p>

            Generate schema-aware recommendations
            using real execution plans, detected
            bottlenecks and AI reasoning.

          </p>

        </div>

      )}

      {isPending && (

        <div className="ql-opt-loading">

          <LoaderCircle
            size={32}
            className="ql-opt-spin"
          />

          <h3>Generating optimization report</h3>

          <p>

            Analyzing database context and
            generating optimization suggestions.

          </p>

          <small>

            AI recommendations will be validated
            before a rewrite is presented.

          </small>

        </div>

      )}

      {isError && (

        <div className="ql-opt-notice error">

          <AlertTriangle size={20} />

          <div>

            <strong>Optimization failed</strong>

            <p>{getOptimizationError(error)}</p>

          </div>

        </div>

      )}

      {data && !isPending && !isError && (

        <div className="ql-opt-content">

          {isStale && (

            <div className="ql-opt-notice warning">

              <AlertTriangle size={18} />

              <p>

                The editor query has changed.
                This report belongs to an earlier
                query. Generate a new report before
                applying or verifying a rewrite.

              </p>

            </div>

          )}

          <OptimizationSummary result={data} />

          <section className="ql-opt-suggestions">

            <div className="ql-opt-section-heading">

              <BrainCircuit size={19} />

              <h3>

                AI recommendations
                ({data.suggestions.length})

              </h3>

            </div>

            {data.suggestions.length === 0 && (

              <p className="ql-opt-muted">

                No additional recommendations
                were generated.

              </p>

            )}

            {data.suggestions.map(
              (suggestion, index) => (

                <OptimizationSuggestionCard

                  key={`${data.generatedAt}-${index}`}

                  suggestion={suggestion}

                />

              )
            )}

          </section>

          {data.optimizedQuery &&

            data.rewriteValidation.status
              === "valid" && (

            <>

              <QueryRewriteViewer

                originalQuery={data.originalQuery}

                optimizedQuery={data.optimizedQuery}

                explanation={data.rewriteExplanation}

              />

              <RewriteVerificationPanel

                key={data.generatedAt}

                datasetId={data.datasetId}

                originalQuery={data.originalQuery}

                optimizedQuery={data.optimizedQuery}

                onApplyQuery={onApplyQuery}

                disabled={isStale}

              />

            </>

          )}

          {!data.optimizedQuery && (

            <div className="ql-opt-notice">

              <ShieldCheck size={19} />

              <div>

                <strong>
                  No executable rewrite available
                </strong>

                <p>
                  {data.rewriteValidation.message}
                </p>

              </div>

            </div>

          )}

          {data.warnings.length > 0 && (

            <section className="ql-opt-warnings">

              <div className="ql-opt-section-heading">

                <Info size={18} />

                <h3>Important considerations</h3>

              </div>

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

            </section>

          )}

        </div>

      )}

    </section>
  );
}
