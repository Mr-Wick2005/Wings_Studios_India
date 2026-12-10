import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 rounded-full border px-2.5 py-0.5",
    "font-sans text-xs font-medium whitespace-nowrap transition-colors duration-micro",
    "[&>svg]:pointer-events-none [&>svg]:size-3",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "border-primary/40 bg-primary text-primary-foreground",
        gold: "border-border-strong bg-accent-muted text-gold-300",
        secondary: "border-border-subtle bg-surface-2 text-secondary-foreground",
        outline: "border-border bg-transparent text-ink-secondary",
        success: "border-success/40 bg-success-muted text-success",
        warning: "border-warning/40 bg-warning-muted text-warning",
        destructive: "border-destructive/40 bg-destructive-muted text-destructive",
        info: "border-info/40 bg-info-muted text-info",
      },
    },
    defaultVariants: {
      variant: "gold",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean;
  /** Renders a live status indicator dot before the label. */
  dot?: boolean;
}

function Badge({
  className,
  variant,
  asChild = false,
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-current opacity-90"
        />
      )}
      {children}
    </Comp>
  );
}

export { Badge, badgeVariants };
