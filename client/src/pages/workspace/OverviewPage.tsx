
import { Link } from "react-router-dom";

import {
  Database,
  Table2,
  Layers3,
  Terminal,
  History,
  Bookmark,
  ArrowUpRight,
} from "lucide-react";

import PageHeader from
  "../../components/workspace/PageHeader";

const metrics = [
  {
    title: "Available datasets",
    value: "1",
    icon: Database,
  },
  {
    title: "Database tables",
    value: "5",
    icon: Table2,
  },
  {
    title: "Synthetic records",
    value: "412K",
    icon: Layers3,
  },
];

const shortcuts = [
  {
    title: "SQL Playground",
    description: "Execute, analyze and optimize SQL queries.",
    to: "/workspace/playground",
    icon: Terminal,
  },
  {
    title: "Query History",
    description: "Review previous query operations.",
    to: "/workspace/history",
    icon: History,
  },
  {
    title: "Saved Queries",
    description: "Access your saved SQL queries.",
    to: "/workspace/saved",
    icon: Bookmark,
  },
];

export default function OverviewPage() {
  return (
    <div className="ql-v2-page">
      <PageHeader
        title="Workspace overview"
        description="Your SQL performance workspace at a glance."
      />

      <section className="ql-v2-overview-hero">
        <div>
          <span>POSTGRESQL PERFORMANCE STUDIO</span>

          <h2>Explore. Analyze. Optimize.</h2>

          <p>
            Discover how queries execute and make
            evidence-based performance improvements.
          </p>

          <Link
            to="/workspace/playground"
            className="ql-landing-primary"
          >
            <Terminal size={17} />
            Open SQL Playground
          </Link>
        </div>

        <Database
          className="ql-v2-overview-decoration"
          size={160}
          strokeWidth={0.6}
        />
      </section>

      <div className="ql-v2-metric-grid">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <article
              key={metric.title}
              className="ql-v2-metric-card"
            >
              <div>
                <span>{metric.title}</span>
                <Icon size={18} />
              </div>

              <strong>{metric.value}</strong>

              <small>Seeded ecommerce dataset</small>
            </article>
          );
        })}
      </div>

      <section>
        <h2 className="ql-v2-section-title">
          Quick access
        </h2>

        <div className="ql-v2-shortcut-grid">
          {shortcuts.map((shortcut) => {
            const Icon = shortcut.icon;

            return (
              <Link
                className="ql-v2-shortcut"
                to={shortcut.to}
                key={shortcut.to}
              >
                <div className="ql-v2-shortcut-icon">
                  <Icon size={21} />
                </div>

                <ArrowUpRight
                  size={16}
                  className="ql-v2-shortcut-arrow"
                />

                <h3>{shortcut.title}</h3>
                <p>{shortcut.description}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
