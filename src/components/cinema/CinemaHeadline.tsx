import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";
import { cn } from "@/lib/utils";

interface CinemaHeadlineProps {
  as?: "h1" | "h2" | "h3";
  prefix: string;
  accent: string;
  suffix?: string;
  punctuation?: string;
  size?: "hero" | "xl" | "lg" | "md";
  immediate?: boolean;
  delay?: number;
  className?: string;
}

const SIZE_CLASS = {
  hero: "type-display-hero",
  xl: "type-display-xl",
  lg: "type-display-lg",
  md: "type-display-md",
};

/**
 * Part 0 Headline Rule:
 * Ultra-condensed display voice (ALL CAPS, tight leading), exactly ONE word in
 * signal-red --accent, ending in a full stop, revealed line-by-line via SplitText.
 */
export function CinemaHeadline({
  as = "h2",
  prefix,
  accent,
  suffix = "",
  punctuation = ".",
  size = "xl",
  immediate = false,
  delay = 0,
  className,
}: CinemaHeadlineProps) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  useReveal(ref, { splitLines: true, immediate, delay });

  const Tag = as;

  return (
    <Tag ref={ref} className={cn(SIZE_CLASS[size], className)}>
      {prefix}
      <span className="text-signal">{accent}</span>
      {suffix}
      {punctuation}
    </Tag>
  );
}
