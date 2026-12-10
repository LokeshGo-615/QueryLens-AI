
import {
  Database,
  Code2,
  GitBranch,
  History,
  Sparkles,
  Activity,
  Table2,
  Terminal,
} from "lucide-react";

const tables = [
  "customers",
  "products",
  "orders",
  "order_items",
  "payments",
];

export default function ProductPreview() {
  return (
    <div className="ql-product-preview">
      <div className="ql-preview-topbar">
        <div className="ql-window-dots">
          <span />
          <span />
          <span />
        </div>

        <span>QueryLens Performance Studio</span>

        <span className="ql-preview-demo">
          Demo
        </span>
      </div>

      <div className="ql-preview-layout">
        <aside className="ql-preview-sidebar">
          <div className="ql-preview-nav">
            <Activity size={15} />
            Overview
          </div>

          <div className="ql-preview-nav active">
            <Code2 size={15} />
            SQL Playground
          </div>

          <div className="ql-preview-nav">
            <GitBranch size={15} />
            Execution Plan
          </div>

          <div className="ql-preview-nav">
            <History size={15} />
            Query History
          </div>

          <div className="ql-preview-dataset">
            <Database size={15} />
            ecommerce
          </div>

          {tables.map((table) => (
            <div
              className="ql-preview-table"
              key={table}
            >
              <Table2 size={13} />
              {table}
            </div>
          ))}
        </aside>

        <div className="ql-preview-main">
          <div className="ql-preview-editor">
            <div className="ql-preview-editor-header">
              <Terminal size={15} />
              query.sql
            </div>

            <pre>
              <code>
                <span className="ql-sql-keyword">
                  SELECT
                </span>
                {" *\n"}

                <span className="ql-sql-keyword">
                  FROM
                </span>
                {" orders\n"}

                <span className="ql-sql-keyword">
                  WHERE
                </span>
                {" customer_id = "}

                <span className="ql-sql-number">
                  105
                </span>
                {";"}
              </code>
            </pre>
          </div>

          <div className="ql-preview-metrics">
            <div>
              <span>Execution time</span>
              <strong>8.93 ms</strong>
            </div>

            <div>
              <span>Rows returned</span>
              <strong>10</strong>
            </div>

            <div>
              <span>Bottlenecks</span>
              <strong>1</strong>
            </div>
          </div>

          <div className="ql-preview-insight">
            <Sparkles size={19} />

            <div>
              <strong>AI Performance Insight</strong>

              <p>
                A selective sequential scan was detected.
                Benchmark a B-tree index on customer_id.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="ql-preview-disclaimer">
        Illustrative SQL analysis — not live benchmark data.
      </div>
    </div>
  );
}
