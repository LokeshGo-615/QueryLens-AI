
import { Link } from "react-router-dom";
import Logo from "../branding/Logo";

export default function LandingFooter() {
  return (
    <footer className="ql-landing-footer">
      <div>
        <Logo />

        <p>
          See deeper. Query smarter.
        </p>
      </div>

      <div className="ql-footer-links">
        <a href="#features">Features</a>
        <a href="#workflow">Workflow</a>
        <Link to="/login">Workspace</Link>
      </div>

      <span>
        © {new Date().getFullYear()} QueryLens AI
      </span>
    </footer>
  );
}
