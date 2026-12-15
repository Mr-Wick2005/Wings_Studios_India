import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const headingVariants = cva(
  "font-display text-foreground text-balance tracking-[-0.025em]",
  {
    variants: {
      size: {
        "display-xl":
          "text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold leading-[1.03]",
        "display-lg":
          "text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.06]",
        h1: "text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.1]",
        h2: "text-2xl sm:text-3xl lg:text-4xl font-medium leading-[1.15]",
        h3: "text-xl sm:text-2xl font-medium leading-[1.22]",
        h4: "text-lg sm:text-xl font-medium leading-[1.3]",
      },
      align: {
        left: "text-left",
        center: "text-center mx-auto",
      },
    },
    defaultVariants: {
      size: "h2",
      align: "left",
    },
  },
);

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface HeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headingVariants> {
  as?: HeadingTag;
  /** Optional subtle category/context label rendered above the heading. */
  eyebrow?: string;
  /** Optional supporting lead copy constrained to readable measure (<= 65ch). */
  lead?: string;
}

const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  (
    {
      as: Tag = "h2",
      size,
      align = "left",
      eyebrow,
      lead,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const titleNode = (
      <Tag
        ref={ref}
        data-slot="heading"
        className={cn(headingVariants({ size, align }), className)}
        {...props}
      >
        {children}
      </Tag>
    );

    if (!eyebrow && !lead) {
      return titleNode;
    }

    return (
      <div
        data-slot="heading-group"
        className={cn(
          "flex flex-col gap-3",
          align === "center" ? "items-center text-center" : "items-start text-left",
        )}
      >
        {eyebrow && (
          <span
            data-slot="heading-eyebrow"
            className="inline-flex items-center gap-2 font-sans text-xs font-medium tracking-[0.14em] text-primary"
          >
            <span className="h-px w-5 bg-primary/70" aria-hidden="true" />
            {eyebrow}
          </span>
        )}
        {titleNode}
        {lead && (
          <p
            data-slot="heading-lead"
            className="max-w-[64ch] font-sans text-base sm:text-lg leading-relaxed text-ink-secondary"
          >
            {lead}
          </p>
        )}
      </div>
    );
  },
);
Heading.displayName = "Heading";

export { Heading, headingVariants };
