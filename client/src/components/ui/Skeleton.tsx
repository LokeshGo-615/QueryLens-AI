import type {
    HTMLAttributes,
} from "react";

import { cn } from "../../utils/cn";

export default function Skeleton({
    className,
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            {...props}
            aria-hidden="true"
            className={cn(
                "ql-ui-skeleton",
                className
            )}
        />
    );
}