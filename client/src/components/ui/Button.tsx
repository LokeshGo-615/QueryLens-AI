
import { forwardRef } from "react";

import type {
    ButtonHTMLAttributes,
} from "react";

import { LoaderCircle } from "lucide-react";

import { cn } from "../../utils/cn";

interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement> {

    variant?:
        | "primary"
        | "secondary"
        | "ghost"
        | "danger"
        | "outline";

    size?: "sm" | "md" | "lg" | "icon";

    loading?: boolean;
}

const Button = forwardRef<
    HTMLButtonElement,
    ButtonProps
>(({
    className,
    variant = "primary",
    size = "md",
    loading = false,
    disabled,
    children,
    type = "button",
    ...props
}, ref) => {
    return (
        <button
            {...props}
            ref={ref}
            type={type}
            disabled={disabled || loading}
            aria-busy={loading}
            className={cn(
                "ql-ui-button",
                `ql-ui-button-${variant}`,
                `ql-ui-button-${size}`,
                className
            )}
        >
            {loading && (
                <LoaderCircle
                    size={16}
                    className="ql-ui-spinner"
                />
            )}

            {children}
        </button>
    );
});

Button.displayName = "Button";

export default Button;
