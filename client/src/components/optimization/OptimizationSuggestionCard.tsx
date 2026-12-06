
import {
  Lightbulb,
  ArrowUpRight,
  Scale,
} from "lucide-react";

import type {
  OptimizationSuggestion,
} from "../../types/optimization.types";

interface Props {
  suggestion: OptimizationSuggestion;
}

export default function OptimizationSuggestionCard({
  suggestion,
}: Props) {

  return (

    <article className="ql-opt-suggestion">

      <div className="ql-opt-suggestion-header">

        <div className="ql-opt-suggestion-title">

          <Lightbulb size={18} />

          <h4>{suggestion.title}</h4>

        </div>

        <span
          className={
            `ql-opt-priority ${suggestion.priority}`
          }
        >
          {suggestion.priority}
        </span>

      </div>

      <span className="ql-opt-category">

        {suggestion.category.replace(/_/g, " ")}

      </span>

      <p className="ql-opt-description">
        {suggestion.explanation}
      </p>

      <div className="ql-opt-recommendation">

        <strong>Recommendation</strong>

        <p>{suggestion.recommendation}</p>

      </div>

      <div className="ql-opt-impact">

        <ArrowUpRight size={17} />

        <div>

          <strong>Expected impact</strong>

          <p>{suggestion.expectedImpact}</p>

          <small>AI estimate — not measured</small>

        </div>

      </div>

      {suggestion.tradeOffs.length > 0 && (

        <div className="ql-opt-tradeoffs">

          <strong>
            <Scale size={15} />
            Trade-offs
          </strong>

          <ul>

            {suggestion.tradeOffs.map(
              (tradeOff, index) => (

                <li key={index}>
                  {tradeOff}
                </li>

              )
            )}

          </ul>

        </div>

      )}

    </article>
  );
}
