import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  inputSize?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<InputProps["inputSize"]>, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-3.5 text-sm",
  lg: "h-12 px-4 text-base",
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", inputSize = "md", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        data-slot="input"
        className={cn(
          "flex w-full min-w-0 rounded-sm border border-input bg-input-background font-sans text-foreground",
          "placeholder:text-ink-subtle selection:bg-primary/30 selection:text-foreground",
          "transition-[border-color,box-shadow,background-color] duration-micro ease-standard",
          "hover:border-border-strong/70",
          "focus-visible:border-signal focus-visible:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
          "aria-invalid:border-destructive",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
          "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-xs file:font-medium file:text-foreground",
          sizeClasses[inputSize],
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
