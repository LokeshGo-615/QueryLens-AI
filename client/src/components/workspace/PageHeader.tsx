
import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export default function PageHeader({
  title,
  description,
  actions,
}: Props) {
  return (
    <header className="ql-v2-page-header">
      <div>
        <h1>{title}</h1>

        {description && <p>{description}</p>}
      </div>

      {actions && (
        <div className="ql-v2-page-actions">
          {actions}
        </div>
      )}
    </header>
  );
}
