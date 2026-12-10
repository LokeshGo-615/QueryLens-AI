
import { AlertCircle, RefreshCw } from "lucide-react";

import Button from "./Button";

interface Props {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export default function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: Props) {
  return (
    <div
      className="ql-error-state"
      role="alert"
    >
      <AlertCircle size={22} />

      <div>
        <strong>{title}</strong>
        <p>{message}</p>

        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
          >
            <RefreshCw size={14} />
            Try again
          </Button>
        )}
      </div>
    </div>
  );
}
