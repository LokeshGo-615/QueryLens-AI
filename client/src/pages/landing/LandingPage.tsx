
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import LandingNavbar from
  "../../components/landing/LandingNavbar";

import HeroSection from
  "../../components/landing/HeroSection";

import FeaturesSection from
  "../../components/landing/FeaturesSection";

import LandingFooter from
  "../../components/landing/LandingFooter";

import "../../styles/landing.css";

const workflow = [
  {
    number: "01",
    title: "Write",
    description: "Choose a dataset and write your SQL query.",
  },
  {
    number: "02",
    title: "Analyze",
    description: "Inspect execution plans and performance metrics.",
  },
  {
    number: "03",
    title: "Optimize",
    description: "Discover index candidates and AI recommendations.",
  },
  {
    number: "04",
    title: "Verify",
    description: "Benchmark changes and compare supported query results.",
  },
];

const technologies = [
  "PostgreSQL",
  "TypeScript",
  "React",
  "Node.js",
  "Gemini",
  "React Flow",
  "Monaco Editor",
  "Recharts",
];

export default function LandingPage() {
  return (
    <div className="ql-landing">
      <LandingNavbar />

      <main>
        <HeroSection />

        <FeaturesSection />

        <section
          id="workflow"
          className="ql-landing-section"
        >
          <div className="ql-section-heading">
            <span>YOUR OPTIMIZATION WORKFLOW</span>

            <h2>
              From SQL to actionable insights.
            </h2>
          </div>

          <div className="ql-workflow-grid">
            {workflow.map((step) => (
              <article
                className="ql-workflow-card"
                key={step.number}
              >
                <span>{step.number}</span>

                <h3>{step.title}</h3>

                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="technology"
          className="ql-landing-section"
        >
          <div className="ql-section-heading">
            <span>ENGINEERED FOR DEVELOPERS</span>

            <h2>Built with modern technologies.</h2>
          </div>

          <div className="ql-technology-grid">
            {technologies.map((technology) => (
              <div key={technology}>
                {technology}
              </div>
            ))}
          </div>
        </section>

        <section className="ql-final-cta">
          <h2>Make every query count.</h2>

          <p>
            Start exploring PostgreSQL performance today.
          </p>

          <Link
            to="/register"
            className="ql-landing-primary"
          >
            Get started
            <ArrowRight size={17} />
          </Link>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
