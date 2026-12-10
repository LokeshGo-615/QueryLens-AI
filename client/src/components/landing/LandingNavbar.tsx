
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";

import Logo from "../branding/Logo";
import ThemeSwitcher from "../ui/ThemeSwitcher";

export default function LandingNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="ql-landing-navbar">
      <div className="ql-landing-nav-inner">
        <Logo />

        <nav className="ql-landing-nav-links">
          <a href="#features">Features</a>
          <a href="#workflow">How it works</a>
          <a href="#technology">Technology</a>
        </nav>

        <div className="ql-landing-nav-actions">
          <ThemeSwitcher />

          <Link
            to="/login"
            className="ql-landing-login"
          >
            Log in
          </Link>

          <Link
            to="/register"
            className="ql-landing-primary"
          >
            Get started
            <ArrowUpRight size={15} />
          </Link>
        </div>

        <button
          type="button"
          className="ql-mobile-menu-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <nav className="ql-mobile-nav">
          <a href="#features" onClick={() => setOpen(false)}>
            Features
          </a>

          <a href="#workflow" onClick={() => setOpen(false)}>
            How it works
          </a>

          <a href="#technology" onClick={() => setOpen(false)}>
            Technology
          </a>

          <Link to="/login">Log in</Link>
          <Link to="/register">Get started</Link>

          <ThemeSwitcher />
        </nav>
      )}
    </header>
  );
}
