import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const containerVariants = cva("mx-auto w-full px-[var(--container-gutter)]", {
  variants: {
    size: {
      narrow: "max-w-[var(--container-narrow)]",
      default: "max-w-[var(--container-default)]",
      wide: "max-w-[var(--container-wide)]",
      full: "max-w-none",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

export interface ContainerProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof containerVariants> {
  as?: "div" | "main" | "header" | "footer" | "nav" | "article";
}

const Container = React.forwardRef<HTMLElement, ContainerProps>(
  ({ as: Tag = "div", size, className, ...props }, ref) => {
    return (
      <Tag
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={ref as any}
        data-slot="container"
        className={cn(containerVariants({ size }), className)}
        {...props}
      />
    );
  },
);
Container.displayName = "Container";

export { Container, containerVariants };
