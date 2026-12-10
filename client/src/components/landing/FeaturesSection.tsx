
import {
  Terminal,
  GitBranch,
  DatabaseZap,
  ChartNoAxesCombined,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

const features = [
  {
    icon: Terminal,
    title: "Intelligent SQL Playground",
    description:
      "Write and execute read-only PostgreSQL queries in a developer-focused SQL editor.",
  },
  {
    icon: GitBranch,
    title: "Visual Execution Plans",
    description:
      "Explore query execution trees and understand scans, joins and database operations.",
  },
  {
    icon: DatabaseZap,
    title: "Index Recommendations",
    description:
      "Discover potential index candidates using execution plans and database metadata.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Performance Benchmarking",
    description:
      "Compare baseline and optimized execution times through repeated measurements.",
  },
  {
    icon: Sparkles,
    title: "AI Optimization Engine",
    description:
      "Generate SQL recommendations grounded in schema information and measured query behavior.",
  },
  {
    icon: ShieldCheck,
    title: "Rewrite Verification",
    description:
      "Compare supported query rewrites against dataset results before applying optimizations.",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="ql-landing-section"
    >
      <div className="ql-section-heading">
        <span>POWERFUL BY DESIGN</span>

        <h2>
          Everything you need to understand SQL performance.
        </h2>

        <p>
          From query execution to evidence-based optimization,
          all in one workspace.
        </p>
      </div>

      <div className="ql-features-grid">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <article
              className="ql-feature-card"
              key={feature.title}
            >
              <div className="ql-feature-icon">
                <Icon size={23} />
              </div>

              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
