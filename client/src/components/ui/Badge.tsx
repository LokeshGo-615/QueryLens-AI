import type { HTMLAttributes } from "react";

import { cn } from "../../utils/cn";

interface BadgeProps
    extends HTMLAttributes<HTMLSpanElement> {

    variant?:
        | "default"
        | "primary"
        | "success"
        | "warning"
        | "danger";
}

export default function Badge({
    variant = "default",
    className,
    ...props
}: BadgeProps) {
    return (
        <span
            className={cn(
                "ql-ui-badge",
                `ql-ui-badge-${variant}`,
                className
            )}
            {...props}
        />
    );
}