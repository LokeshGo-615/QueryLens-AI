
import type { ReactNode } from "react";

import {
  DatabaseZap,
  CheckCircle2,
} from "lucide-react";

import Logo from "../branding/Logo";
import ThemeSwitcher from "../ui/ThemeSwitcher";

import "../../styles/auth.css";

interface Props {
  title: string;
  description: string;
  children: ReactNode;
}

export default function AuthShell({
  title,
  description,
  children,
}: Props) {
  return (
    <main className="ql-auth-shell">
      <section className="ql-auth-main">
        <header className="ql-auth-header">
          <Logo />
          <ThemeSwitcher />
        </header>

        <div className="ql-auth-form-container">
          <div className="ql-auth-heading">
            <h1>{title}</h1>
            <p>{description}</p>
          </div>

          {children}
        </div>

        <footer className="ql-auth-footer">
          QueryLens AI · SQL Performance Workspace
        </footer>
      </section>

      <aside className="ql-auth-visual">
        <div className="ql-auth-visual-content">
          <div className="ql-auth-visual-icon">
            <DatabaseZap size={36} />
          </div>

          <h2>Understand every query.</h2>

          <p>
            Your intelligent workspace for PostgreSQL
            performance analysis and optimization.
          </p>

          {[
            "Visual execution plans",
            "AI-powered recommendations",
            "Measured performance benchmarking",
            "Query rewrite verification",
          ].map((feature) => (
            <div
              className="ql-auth-feature"
              key={feature}
            >
              <CheckCircle2 size={18} />
              {feature}
            </div>
          ))}
        </div>
      </aside>
    </main>
  );
}
