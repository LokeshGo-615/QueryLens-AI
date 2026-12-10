
import { useLocation } from "react-router-dom";
import { Menu, LogOut, ChevronRight } from "lucide-react";

import ThemeSwitcher from "../ui/ThemeSwitcher";
import Button from "../ui/Button";

import { workspaceLinks } from "./WorkspaceSidebar";

interface Props {
  userName: string;
  onLogout: () => void;
  onOpenMenu: () => void;
  loggingOut?: boolean;
}

export default function WorkspaceNavbar({
  userName,
  onLogout,
  onOpenMenu,
  loggingOut = false,
}: Props) {
  const location = useLocation();

  const currentPage =
    workspaceLinks.find(
      (item) => item.to === location.pathname
    )?.label ?? "Workspace";

  return (
    <header className="ql-v2-navbar">
      <div className="ql-v2-breadcrumb">
        <button
          type="button"
          className="ql-v2-mobile-toggle"
          aria-label="Open navigation"
          onClick={onOpenMenu}
        >
          <Menu size={21} />
        </button>

        <span>Workspace</span>

        <ChevronRight size={14} />

        <strong>{currentPage}</strong>
      </div>

      <div className="ql-v2-navbar-actions">
        <ThemeSwitcher />

        <div className="ql-v2-user">
          <div className="ql-v2-avatar">
            {userName.trim().charAt(0).toUpperCase() || "U"}
          </div>

          <span>{userName}</span>
        </div>

        <Button
          variant="ghost"
          size="icon"
          title="Log out"
          aria-label="Log out"
          loading={loggingOut}
          onClick={onLogout}
        >
          {!loggingOut && <LogOut size={18} />}
        </Button>
      </div>
    </header>
  );
}
