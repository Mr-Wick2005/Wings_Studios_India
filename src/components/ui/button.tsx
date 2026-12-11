import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";
import { useMagnetic } from "@/lib/motion/use-magnetic";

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
        sm: "h-[var(--control-height-sm)] px-4 text-sm gap-2",
        md: "h-[var(--control-height-md)] px-5 text-sm",
        default: "h-[var(--control-height-md)] px-5 text-sm",
        lg: "h-[var(--control-height-lg)] px-7 text-base",
        icon: "size-11 p-0",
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
  /**
   * Spring-damped pointer pull (±10px max) on fine pointers, respecting reduced
   * motion. Applied to primary CTAs only — ignored on every other variant.
   */
  magnetic?: boolean;
  /** Fraction of pointer offset applied as pull (default 0.28). */
  magneticStrength?: number;
}

const MAGNETIC_MAX_OFFSET = 10;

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
    const isPrimary = variant == null || variant === "primary" || variant === "default";
    const wantsMagnet = magnetic && isPrimary;
    const magnet = useMagnetic({
      enabled: wantsMagnet && !disabled && !isLoading,
      strength: magneticStrength,
      maxOffset: MAGNETIC_MAX_OFFSET,
    });

    const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(e);
      magnet.onPointerMove(e);
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(e);
      magnet.onPointerLeave();
    };

    const Comp = asChild ? Slot : "button";

    const buttonNode = (
      <Comp
        ref={ref}
        data-slot="button"
        data-magnetic={wantsMagnet ? "true" : undefined}
        data-cursor={isPrimary ? "cta" : undefined}
        disabled={disabled || isLoading}
        onPointerMove={wantsMagnet ? handlePointerMove : onPointerMove}
        onPointerLeave={wantsMagnet ? handlePointerLeave : onPointerLeave}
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

    if (!wantsMagnet) {
      return buttonNode;
    }

    return (
      <motion.span
        style={{ x: magnet.x, y: magnet.y }}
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
