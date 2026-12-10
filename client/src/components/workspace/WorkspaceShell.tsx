
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import WorkspaceSidebar from "./WorkspaceSidebar";
import WorkspaceNavbar from "./WorkspaceNavbar";

import "../../styles/workspace.css";

interface Props {
  children: ReactNode;
  userName: string;
  onLogout: () => void;
  loggingOut?: boolean;
}

export default function WorkspaceShell({
  children,
  userName,
  onLogout,
  loggingOut,
}: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, [mobileOpen]);

  return (
    <div
      className={[
        "ql-v2-workspace",
        collapsed ? "collapsed" : "",
        mobileOpen ? "mobile-open" : "",
      ].join(" ")}
    >
      {mobileOpen && (
        <button
          type="button"
          className="ql-v2-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <WorkspaceSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        onNavigate={() => setMobileOpen(false)}
      />

      <div className="ql-v2-workspace-main">
        <WorkspaceNavbar
          userName={userName}
          onLogout={onLogout}
          loggingOut={loggingOut}
          onOpenMenu={() => setMobileOpen(true)}
        />

        <main className="ql-v2-page-content">
          {children}
        </main>
      </div>
    </div>
  );
}
