import { useState } from "react";

import {
  Database,
  Sparkles,
  LoaderCircle,
  AlertTriangle,
  Search,
} from "lucide-react";

import {
  useIndexRecommendations,
} from "../../hooks/useIndexRecommendations";

import IndexRecommendationCard from
  "./IndexRecommendationCard";

import BenchmarkPanel from
  "../benchmarks/BenchmarkPanel";

import type {
  IndexRecommendation,
} from "../../types/indexes.types";

interface Props {
  datasetId: string;
  query: string;
}

export default function IndexAdvisor({
  datasetId,
  query,
}: Props) {

  // FIX: useState must be inside the component

  const [
    selectedRecommendation,
    setSelectedRecommendation,
  ] = useState<IndexRecommendation | null>(null);

  const {
    mutate,
    data,
    isPending,
    isError,
  } = useIndexRecommendations();

  const handleRecommend = () => {

    if (!query.trim() || isPending) {
      return;
    }

    setSelectedRecommendation(null);

    mutate({
      datasetId,
      query,
    });
  };

  return (
    <section className="ql-panel">

      <div className="ql-panel-heading">

        <div className="ql-index-title">

          <Database
            size={19}
            color="#818cf8"
          />

          <h2>Index Advisor</h2>

        </div>

        <span>
          {data
            ? `${data.totalRecommendations} recommendations`
            : "SQL Optimization"}
        </span>

      </div>

      <div className="ql-index-content">

        <div className="ql-index-toolbar">

          <div>

            <h3>
              Discover optimization opportunities
            </h3>

            <p>
              Identify potential indexes using
              execution plans and database metadata.
            </p>

          </div>

          <button
            className="ql-primary-button"
            disabled={
              isPending || !query.trim()
            }
            onClick={handleRecommend}
          >

            {isPending ? (

              <LoaderCircle
                size={17}
                className="ql-spinner"
              />

            ) : (

              <Sparkles size={17} />

            )}

            {isPending
              ? "Analyzing..."
              : "Recommend Indexes"}

          </button>

        </div>

        {isPending && (

          <div className="ql-empty">

            <LoaderCircle
              size={30}
              className="ql-spinner"
            />

            <h3>
              Evaluating index candidates
            </h3>

            <p>
              Inspecting execution plans
              and existing database indexes.
            </p>

          </div>

        )}

        {isError && !isPending && (

          <div className="ql-empty">

            <AlertTriangle size={30} />

            <h3>
              Recommendation failed
            </h3>

            <p>
              Check the SQL query and
              try again.
            </p>

          </div>

        )}

        {!data && !isPending && !isError && (

          <div className="ql-empty">

            <Search size={32} />

            <h3>
              Ready to discover indexes
            </h3>

            <p>
              Generate recommendations
              for your analyzed query.
            </p>

          </div>

        )}

        {data && !isPending && !isError && (

          <>

            {data.recommendations.length === 0 ? (

              <div className="ql-empty">

                <Database size={32} />

                <h3>
                  No new index candidates
                </h3>

                <p>
                  No recommendations matched
                  the current analysis rules.
                </p>

              </div>

            ) : (

              <div className="ql-index-list">

                {data.recommendations.map(
                  recommendation => (

                    <IndexRecommendationCard
                      key={recommendation.id}
                      recommendation={recommendation}
                      onBenchmark={
                        setSelectedRecommendation
                      }
                    />

                  )
                )}

              </div>

            )}

          </>

        )}

      </div>

      {selectedRecommendation &&
        data &&
        !isPending &&
        !isError && (

          <BenchmarkPanel

            key={
              `${data.analyzedAt}-${selectedRecommendation.id}`
            }

            datasetId={datasetId}

            query={data.query}

            recommendation={
              selectedRecommendation
            }

          />

      )}

    </section>
  );
}