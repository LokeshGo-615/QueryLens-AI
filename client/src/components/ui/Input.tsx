import { forwardRef } from "react";

import type {
    InputHTMLAttributes,
} from "react";

import { cn } from "../../utils/cn";

const Input = forwardRef<
    HTMLInputElement,
    InputHTMLAttributes<HTMLInputElement>
>(({
    className,
    ...props
}, ref) => {
    return (
        <input
            ref={ref}
            className={cn(
                "ql-ui-input",
                className
            )}
            {...props}
        />
    );
});

Input.displayName = "Input";

export default Input;