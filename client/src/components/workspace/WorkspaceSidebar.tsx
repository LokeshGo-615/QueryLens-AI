
import { NavLink } from "react-router-dom";

import {
    Terminal,
    Database,
    History,
    Bookmark,
    PanelLeftClose,
    PanelLeftOpen,
} from "lucide-react";

import Logo from "../branding/Logo";

export const workspaceLinks = [
    {
        label: "SQL Playground",
        to: "/playground",
        icon: Terminal,
        end: true,
    },
    {
        label: "Schema Explorer",
        to: "/schema",
        icon: Database,
        end: true,
    },
    {
        label: "Query History",
        to: "/history",
        icon: History,
        end: true,
    },
    {
        label: "Saved Queries",
        to: "/saved",
        icon: Bookmark,
        end: true,
    },
];

interface Props {
    collapsed: boolean;
    onToggle: () => void;
    onNavigate: () => void;
}

export default function WorkspaceSidebar({
    collapsed,
    onToggle,
    onNavigate,
}: Props) {
    return (
        <aside className="ql-v2-sidebar">

            <div className="ql-v2-sidebar-brand">
                <Logo
                    compact={collapsed}
                    to="/playground"
                />
            </div>

            <div className="ql-v2-sidebar-label">
                WORKSPACE
            </div>

            <nav className="ql-v2-sidebar-nav">

                {workspaceLinks.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            title={item.label}
                            aria-label={item.label}
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `ql-v2-nav-item ${
                                    isActive ? "active" : ""
                                }`
                            }
                        >
                            <Icon size={18} />

                            <span>
                                {item.label}
                            </span>
                        </NavLink>
                    );
                })}

            </nav>

            <div className="ql-v2-sidebar-bottom">

                {!collapsed && (
                    <div className="ql-v2-database-info">

                        <Database size={17} />

                        <div>
                            <strong>
                                PostgreSQL Lab
                            </strong>

                            <small>
                                Demo environment
                            </small>
                        </div>

                    </div>
                )}

                <button
                    type="button"
                    className="ql-v2-collapse-button"
                    onClick={onToggle}
                    aria-label={
                        collapsed
                            ? "Expand sidebar"
                            : "Collapse sidebar"
                    }
                >
                    {collapsed
                        ? <PanelLeftOpen size={18} />
                        : <PanelLeftClose size={18} />
                    }

                    {!collapsed && (
                        <span>
                            Collapse sidebar
                        </span>
                    )}

                </button>

            </div>

        </aside>
    );
}
