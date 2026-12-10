
import { Database, ScanLine } from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  compact?: boolean;
  to?: string;
}

export default function Logo({
  compact = false,
  to = "/",
}: Props) {
  return (
    <Link
      to={to}
      className="ql-brand"
      aria-label="QueryLens AI home"
    >
      <div className="ql-brand-icon">
        <Database size={21} />
        <ScanLine
          size={13}
          className="ql-brand-scan"
        />
      </div>

      {!compact && (
        <span className="ql-brand-name">
          QueryLens<span> AI</span>
        </span>
      )}
    </Link>
  );
}
