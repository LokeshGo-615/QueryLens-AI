
import {
  Database,
  Activity,
  RefreshCw,
  CheckCircle2,
  XCircle,
  LoaderCircle,
} from "lucide-react";

import { useHealth } from "./hooks/useHealth";

export default function App() {
  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useHealth();

  return (
    <main className="app">
      <section className="status-card">
        <div className="logo">
          <Database size={30} />
        </div>

        <h1>QueryLens</h1>

        <p className="subtitle">
          See deeper. Query smarter.
        </p>

        <div className="divider" />

        <div className="status-heading">
          <Activity size={18} />
          <h2>System Status</h2>
        </div>

        <div className="status-row">
          <span>Frontend</span>

          <span className="online">
            <CheckCircle2 size={16} />
            Online
          </span>
        </div>

        <div className="status-row">
          <span>Backend API</span>

          {isLoading ? (
            <span className="pending">
              <LoaderCircle size={16} className="spin" />
              Connecting
            </span>
          ) : isError ? (
            <span className="offline">
              <XCircle size={16} />
              Offline
            </span>
          ) : (
            <span className="online">
              <CheckCircle2 size={16} />
              Connected
            </span>
          )}
        </div>

        <div className="status-row">
          <span>PostgreSQL</span>

          <span className="pending">
            Not configured
          </span>
        </div>

        {data && (
          <div className="response-box">
            <p>{data.message}</p>

            <small>
              Server uptime: {Math.floor(data.uptime)} seconds
            </small>
          </div>
        )}

        <button
          className="refresh-button"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCw
            size={16}
            className={isFetching ? "spin" : ""}
          />

          {isFetching ? "Checking..." : "Refresh Status"}
        </button>

        <p className="footer-text">
          QueryLens · Development Environment
        </p>
      </section>
    </main>
  );
}
