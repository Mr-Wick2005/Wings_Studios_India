import * as React from "react";

import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  inputSize?: "sm" | "md" | "lg";
}

const sizeClasses: Record<NonNullable<InputProps["inputSize"]>, string> = {
  sm: "h-[var(--control-height-sm)] px-3 text-sm",
  md: "h-[var(--control-height-md)] px-3.5 text-base",
  lg: "h-[var(--control-height-lg)] px-4 text-base",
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
          "transition-[border-color,box-shadow,background-color] duration-micro ease-standard outline-none",
          "hover:border-border-strong/70",
          "focus-visible:border-primary focus-visible:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring/35",
          "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/30",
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
