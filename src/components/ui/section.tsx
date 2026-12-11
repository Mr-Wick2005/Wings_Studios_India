import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const sectionVariants = cva("relative w-full overflow-x-clip", {
  variants: {
    spacing: {
      none: "py-0",
      sm: "py-[var(--section-py-sm)]",
      md: "py-[var(--section-py-md)]",
      lg: "py-[var(--section-py-lg)]",
    },
    tone: {
      obsidian: "bg-background text-foreground",
      deep: "bg-obsidian-deep text-foreground",
      elevated: "bg-surface-1 text-foreground",
      bone: "bg-ink-primary text-obsidian",
      vermilion: "bg-primary text-primary-foreground",
      gradient:
        "bg-gradient-to-b from-background via-surface-1 to-background text-foreground",
    },
    divider: {
      none: "",
      top: "border-t border-border",
      bottom: "border-b border-border",
      both: "border-y border-border",
    },
  },
  defaultVariants: {
    spacing: "md",
    tone: "obsidian",
    divider: "none",
  },
});

export interface SectionProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof sectionVariants> {
  as?: "section" | "div" | "aside";
  grain?: boolean;
  /** Explicit opt-in for inner reveal blocks; root sections stay visible so fast scrolling never blanks out. */
  reveal?: boolean;
}

const Section = React.forwardRef<HTMLElement, SectionProps>(
  (
    {
      as: Tag = "section",
      spacing,
      tone,
      divider,
      grain = false,
      reveal = false,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <Tag
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={ref as any}
        data-slot="section"
        data-reveal={reveal ? "" : undefined}
        className={cn(
          sectionVariants({ spacing, tone, divider }),
          grain && "film-grain-subtle",
          className,
        )}
        {...props}
      >
        {children}
      </Tag>
    );
  },
);
Section.displayName = "Section";

export { Section, sectionVariants };
