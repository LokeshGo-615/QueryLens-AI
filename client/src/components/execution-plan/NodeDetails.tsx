
import { AlertTriangle } from "lucide-react";

import type {
  ExecutionPlanNode,
  Bottleneck,
} from "../../types/analysis.types";

interface NodeDetailsProps {
  node: ExecutionPlanNode | null;
  bottlenecks: Bottleneck[];
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="ql-detail-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function NodeDetails({
  node,
  bottlenecks,
}: NodeDetailsProps) {

  if (!node) {
    return (
      <div className="ql-panel ql-empty">
        Select an execution plan node.
      </div>
    );
  }

  const findings = bottlenecks.filter(
    (item) => item.nodeId === node.id
  );

  return (
    <aside className="ql-panel ql-node-details">

      <div className="ql-panel-heading">
        <h2>Node Details</h2>
        <span>#{node.id}</span>
      </div>

      <h3>{node.nodeType}</h3>

      <div className="ql-detail-section">

        <DetailRow
          label="Relation"
          value={node.relationName ?? "N/A"}
        />

        <DetailRow
          label="Index"
          value={node.indexName ?? "N/A"}
        />

        <DetailRow
          label="Join type"
          value={node.joinType ?? "N/A"}
        />

        <DetailRow
          label="Startup cost"
          value={node.startupCost.toFixed(2)}
        />

        <DetailRow
          label="Total cost"
          value={node.totalCost.toFixed(2)}
        />

        <DetailRow
          label="Estimated rows"
          value={node.estimatedRows.toLocaleString()}
        />

        <DetailRow
          label="Actual rows / loop"
          value={node.actualRows.toLocaleString()}
        />

        <DetailRow
          label="Actual loops"
          value={node.actualLoops}
        />

        <DetailRow
          label="Startup time / loop"
          value={`${node.actualStartupTime.toFixed(3)} ms`}
        />

        <DetailRow
          label="Total time / loop"
          value={`${node.actualTotalTime.toFixed(3)} ms`}
        />

        <DetailRow
          label="Rows removed / loop"
          value={node.rowsRemovedByFilter.toLocaleString()}
        />

        <DetailRow
          label="Shared buffer hits"
          value={node.sharedHitBlocks}
        />

        <DetailRow
          label="Shared buffer reads"
          value={node.sharedReadBlocks}
        />

        <DetailRow
          label="Temp blocks read"
          value={node.tempReadBlocks}
        />

        <DetailRow
          label="Temp blocks written"
          value={node.tempWrittenBlocks}
        />

        {node.sortMethod && (
          <DetailRow
            label="Sort method"
            value={node.sortMethod}
          />
        )}

      </div>

      {[
        ["Filter", node.filter],
        ["Index condition", node.indexCondition],
        ["Hash condition", node.hashCondition],
        ["Join filter", node.joinFilter],
      ].map(([label, value]) =>
        value ? (
          <div
            className="ql-condition"
            key={label}
          >
            <span>{label}</span>
            <code>{value}</code>
          </div>
        ) : null
      )}

      <div className="ql-findings">
        <h3>Performance Findings</h3>

        {findings.length === 0 ? (
          <p className="ql-muted">
            No issues detected by current rules.
          </p>
        ) : (
          findings.map((item) => (
            <div
              key={item.id}
              className={`ql-finding ql-${item.severity}`}
            >
              <div className="ql-finding-title">
                <AlertTriangle size={16} />
                <strong>{item.title}</strong>
              </div>

              <small>
                {item.severity.toUpperCase()}
              </small>

              <p>{item.description}</p>

              <p>{item.recommendation}</p>
            </div>
          ))
        )}
      </div>

    </aside>
  );
}
