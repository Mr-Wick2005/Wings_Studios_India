import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const tagVariants = cva(
  [
    "inline-flex items-center gap-1.5 rounded-xs border px-2.5 py-1",
    "text-xs leading-none whitespace-nowrap select-none",
    "transition-[background-color,color,border-color] duration-micro ease-standard",
  ].join(" "),
  {
    variants: {
      variant: {
        gold: "bg-accent-muted text-gold-300 border-border-strong",
        muted: "bg-surface-2 text-ink-secondary border-border-subtle",
        outline: "bg-transparent text-ink-secondary border-border",
        interactive:
          "bg-surface-1 text-ink-secondary border-border-subtle cursor-pointer hover:border-border-strong hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      },
      mono: {
        true: "font-mono tracking-[0.04em]",
        false: "font-sans font-medium tracking-[0.02em]",
      },
    },
    defaultVariants: {
      variant: "muted",
      mono: false,
    },
  },
);

export interface TagProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof tagVariants> {
  selected?: boolean;
  as?: "span" | "button";
  type?: "button" | "submit" | "reset";
}

const Tag = React.forwardRef<HTMLElement, TagProps>(
  (
    {
      as,
      variant = "muted",
      mono = false,
      selected = false,
      className,
      type = "button",
      children,
      ...props
    },
    ref,
  ) => {
    const Component = as ?? (variant === "interactive" ? "button" : "span");

    return (
      <Component
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={ref as any}
        type={Component === "button" ? type : undefined}
        aria-pressed={Component === "button" ? selected : undefined}
        data-slot="tag"
        data-selected={selected ? "true" : undefined}
        className={cn(
          tagVariants({ variant, mono }),
          selected &&
            "bg-primary text-primary-foreground border-primary hover:bg-primary-hover hover:text-primary-foreground",
          className,
        )}
        {...props}
      >
        {children}
      </Component>
    );
  },
);
Tag.displayName = "Tag";

export { Tag, tagVariants };
