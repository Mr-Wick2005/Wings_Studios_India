import * as React from "react";

import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        data-slot="textarea"
        className={cn(
          "flex min-h-28 w-full rounded-sm border border-input bg-input-background px-3.5 py-2.5 font-sans text-sm leading-relaxed text-foreground",
          "placeholder:text-ink-subtle selection:bg-primary/30 selection:text-foreground resize-y",
          "transition-[border-color,box-shadow,background-color] duration-micro ease-standard",
          "hover:border-border-strong/70",
          "focus-visible:border-signal focus-visible:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal",
          "aria-invalid:border-destructive",
          "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
