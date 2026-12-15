import { cn } from "@/lib/utils";

interface SectionLabelProps {
  label: string;
  count?: string;
  brackets?: boolean;
  tone?: "ink" | "paper";
  className?: string;
}

/**
 * Section Label:
 * Mono uppercase label in the form ■ [ SECTION NAME ] with a small signal-red square.
 * High-contrast luminous text tuned for transparent glass slides over video.
 */
export function SectionLabel({
  label,
  count,
  brackets = true,
  className,
}: SectionLabelProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-paper/85 text-glass-shadow",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-block size-2 shrink-0 bg-signal shadow-[0_0_8px_rgba(214,42,47,0.65)]"
      />
      <span>
        {brackets ? `[ ${label} ]` : label}
        {count ? ` ${count}` : ""}
      </span>
    </div>
  );
}
