import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { useMotionValue, useSpring, motion } from "motion/react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex items-center justify-center gap-2.5 whitespace-nowrap",
    "rounded-sm font-sans text-sm font-medium tracking-[0.01em]",
    "transition-[background-color,color,border-color,box-shadow,transform]",
    "duration-micro ease-standard select-none cursor-pointer",
    "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-45",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground border border-gold-400/50 shadow-xs hover:bg-primary-hover hover:shadow-gold-glow active:bg-primary-active",
        default:
          "bg-primary text-primary-foreground border border-gold-400/50 shadow-xs hover:bg-primary-hover hover:shadow-gold-glow active:bg-primary-active",
        ghost:
          "bg-transparent text-foreground border border-transparent hover:bg-accent-muted hover:text-gold-300 hover:border-border",
        outline:
          "bg-surface-1/60 text-foreground border border-border-strong hover:bg-accent-muted hover:text-gold-300 hover:border-primary",
        secondary:
          "bg-surface-2 text-secondary-foreground border border-border-subtle hover:bg-surface-3 hover:border-border",
        destructive:
          "bg-destructive text-destructive-foreground border border-destructive/60 hover:bg-destructive/90",
        link: "text-primary underline-offset-4 hover:text-gold-300 hover:underline px-0 h-auto",
      },
      size: {
        sm: "h-8 px-3.5 text-xs gap-1.5",
        md: "h-10 px-5 text-sm",
        default: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-base",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  /** Enables subtle spring-damped pointer pull on fine pointers (respects reduced motion). */
  magnetic?: boolean;
  /** Multiplier for pointer pull distance (default 0.28, clamped to ±10px). */
  magneticStrength?: number;
}

const SPRING_CONFIG = { stiffness: 240, damping: 22, mass: 0.6 };

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      isLoading = false,
      magnetic = false,
      magneticStrength = 0.28,
      disabled,
      children,
      onPointerMove,
      onPointerLeave,
      ...props
    },
    ref,
  ) => {
    const rawX = useMotionValue(0);
    const rawY = useMotionValue(0);
    const x = useSpring(rawX, SPRING_CONFIG);
    const y = useSpring(rawY, SPRING_CONFIG);

    const canMagnet = React.useCallback(() => {
      if (!magnetic || disabled || isLoading || typeof window === "undefined") {
        return false;
      }
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fine = window.matchMedia("(pointer: fine)").matches;
      return !reduced && fine;
    }, [magnetic, disabled, isLoading]);

    const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(e);
      if (!canMagnet()) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const offsetX = (e.clientX - (rect.left + rect.width / 2)) * magneticStrength;
      const offsetY = (e.clientY - (rect.top + rect.height / 2)) * magneticStrength;
      rawX.set(Math.max(-10, Math.min(10, offsetX)));
      rawY.set(Math.max(-10, Math.min(10, offsetY)));
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(e);
      rawX.set(0);
      rawY.set(0);
    };

    const Comp = asChild ? Slot : "button";

    const buttonNode = (
      <Comp
        ref={ref}
        data-slot="button"
        data-magnetic={magnetic ? "true" : undefined}
        disabled={disabled || isLoading}
        onPointerMove={magnetic ? handlePointerMove : onPointerMove}
        onPointerLeave={magnetic ? handlePointerLeave : onPointerLeave}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 className="animate-spin" aria-hidden="true" />
            <span>{children}</span>
          </>
        ) : (
          children
        )}
      </Comp>
    );

    if (!magnetic) {
      return buttonNode;
    }

    return (
      <motion.span
        style={{ x, y }}
        className="inline-flex w-fit"
        data-slot="button-magnetic-wrapper"
      >
        {buttonNode}
      </motion.span>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
