
import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

interface Props {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export default function EmptyState({
  title,
  description,
  icon,
  action,
}: Props) {
  return (
    <div className="ql-empty-state">
      <div className="ql-empty-icon">
        {icon ?? <Inbox size={26} />}
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      {action && (
        <div className="ql-empty-action">
          {action}
        </div>
      )}
    </div>
  );
}
