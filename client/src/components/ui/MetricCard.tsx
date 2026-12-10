
import type { ReactNode } from "react";

interface Props {
  label: string;
  value: string | number;
  unit?: string;
  icon?: ReactNode;
  description?: string;
  tone?: "default" | "success" | "warning" | "danger";
}

export default function MetricCard({
  label,
  value,
  unit,
  icon,
  description,
  tone = "default",
}: Props) {
  return (
    <article
      className={`ql-metric-card ql-metric-${tone}`}
    >
      <header>
        <span>{label}</span>
        {icon}
      </header>

      <div className="ql-metric-value">
        {value}
        {unit && <small>{unit}</small>}
      </div>

      {description && (
        <p>{description}</p>
      )}
    </article>
  );
}
