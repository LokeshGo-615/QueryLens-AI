
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

import {
  ArrowRight,
  Sparkles,
  Database,
  ShieldCheck,
} from "lucide-react";

import ProductPreview from "./ProductPreview";

export default function HeroSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="ql-hero">
      <div className="ql-hero-glow" />

      <motion.div
        className="ql-hero-content"
        initial={
          reduceMotion
            ? false
            : { opacity: 0, y: 20 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="ql-hero-label">
          <Sparkles size={14} />
          AI-powered PostgreSQL intelligence
        </div>

        <h1>
          See deeper.
          <br />
          <span>Query smarter.</span>
        </h1>

        <p>
          Understand how your SQL queries execute.
          Discover performance bottlenecks, benchmark
          indexes and verify AI-powered query optimizations.
        </p>

        <div className="ql-hero-actions">
          <Link
            to="/register"
            className="ql-landing-primary ql-hero-cta"
          >
            Launch workspace
            <ArrowRight size={18} />
          </Link>

          <a
            href="#features"
            className="ql-landing-secondary ql-hero-cta"
          >
            Explore features
          </a>
        </div>

        <div className="ql-hero-trust">
          <span>
            <Database size={15} />
            PostgreSQL powered
          </span>

          <span>
            <ShieldCheck size={15} />
            Read-only query workspace
          </span>
        </div>
      </motion.div>

      <motion.div
        className="ql-hero-preview"
        initial={
          reduceMotion
            ? false
            : { opacity: 0, y: 30 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.7,
          delay: reduceMotion ? 0 : 0.15,
        }}
      >
        <ProductPreview />
      </motion.div>
    </section>
  );
}
