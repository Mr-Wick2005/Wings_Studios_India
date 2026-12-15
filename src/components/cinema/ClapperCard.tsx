import { useState, type FocusEvent, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

export interface ClapperCardProps {
  scene: string;
  take?: string;
  prod?: string;
  title: string;
  category?: string;
  fromBudget?: string;
  turnaround?: string;
  description: string;
  deliverables?: string[];
  ctaTo?: string;
  ctaLabel?: string;
  /** "service" reveals an interactive detail panel on hover, focus, or tap; "rule" displays copy directly. */
  mode?: "service" | "rule";
  /** Whether a sibling card is currently hovered/focused (softly lowers contrast on non-active neighbours while keeping the black slate solid). */
  dimmed?: boolean;
  onHoverChange?: (hovered: boolean) => void;
  className?: string;
}

/**
 * Signature Clapperboard Component (Authentic Black & White Production Slate):
 * - Solid matte black slate body with crisp white slate ruling lines & typography
 * - Solid black & white chevron diagonal stripes on the hinged top stick (-4 deg) and fixed lower bar
 * - Snaps shut to 0 deg on hover, keyboard focus, or tap with spring physics
 */
export function ClapperCard({
  scene,
  take = "1",
  prod = "WINGS",
  title,
  category,
  fromBudget,
  turnaround,
  description,
  deliverables = [],
  ctaTo,
  ctaLabel = "SEE THE SERVICE",
  mode = "service",
  dimmed = false,
  onHoverChange,
  className,
}: ClapperCardProps) {
  const [active, setActive] = useState(false);

  const activate = () => {
    setActive(true);
    onHoverChange?.(true);
  };

  const deactivate = () => {
    setActive(false);
    onHoverChange?.(false);
  };

  const handleTap = () => {
    if (mode !== "service") return;
    setActive((prev) => {
      const next = !prev;
      onHoverChange?.(next);
      return next;
    });
  };

  const handleBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      deactivate();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (mode !== "service") return;
    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      handleTap();
    } else if (e.key === "Escape" && active) {
      e.preventDefault();
      deactivate();
    }
  };

  return (
    <article
      tabIndex={mode === "service" ? 0 : undefined}
      aria-expanded={mode === "service" ? active : undefined}
      aria-label={
        mode === "service" ? `${title} — inspect service details` : undefined
      }
      onMouseEnter={activate}
      onMouseLeave={deactivate}
      onFocus={activate}
      onBlur={handleBlur}
      onClick={handleTap}
      onKeyDown={handleKeyDown}
      data-clapper-card=""
      className={cn(
        "group relative flex flex-col rounded-[3px] pt-6 transition-[transform,filter,box-shadow] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
        active && "-translate-y-1.5",
        dimmed && !active ? "brightness-[0.82]" : "brightness-100",
        mode === "service" && "cursor-pointer",
        className,
      )}
    >
      {/* Top hinged solid black & white striped clapper stick */}
      <motion.div
        data-clapper-stick=""
        aria-hidden="true"
        initial={false}
        animate={{ rotate: active ? 0 : -4 }}
        transition={{ type: "spring", stiffness: 460, damping: 26, mass: 0.75 }}
        style={{ transformOrigin: "0% 100%" }}
        className="clapper-stripes relative z-20 h-7 w-full overflow-hidden rounded-t-[3px] border border-white/35 shadow-[0_6px_16px_rgba(0,0,0,0.65)]"
      >
        {/* Solid black left hinge plate + white metallic pivot rivet */}
        <span className="absolute inset-y-0 left-0 flex w-7 items-center justify-center border-r border-white/30 bg-ink">
          <span className="size-2 rounded-full border border-white/80 bg-white/20" />
        </span>
      </motion.div>

      {/* Fixed lower chevron stripe bar */}
      <div
        aria-hidden="true"
        className="clapper-stripes-bottom relative z-10 h-4 w-full overflow-hidden border-x border-b border-white/35"
      >
        {/* Solid black left hinge plate continuation */}
        <span className="absolute inset-y-0 left-0 flex w-7 items-center justify-center border-r border-white/30 bg-ink">
          <span className="size-1.5 rounded-full bg-white/75" />
        </span>
      </div>

      {/* Solid matte black cinema slate body */}
      <div
        className={cn(
          "relative flex flex-1 flex-col justify-between overflow-hidden rounded-b-[4px] border border-t-0 border-white/30 bg-ink p-5 sm:p-6 text-white transition-[border-color,box-shadow] duration-300",
          active
            ? "border-white/60 shadow-[0_28px_56px_-14px_rgba(0,0,0,0.92)]"
            : "shadow-[0_18px_40px_-14px_rgba(0,0,0,0.82)]",
          mode === "service"
            ? "min-h-[340px] sm:min-h-[360px]"
            : "min-h-[340px]",
        )}
      >
        {/* Top mono slate table */}
        <div className="grid grid-cols-3 border-y border-white/30 py-2 font-mono text-[10px] uppercase tracking-[0.12em]">
          <div className="flex flex-col border-r border-white/25 pr-2">
            <span className="text-white/60">SCENE</span>
            <span className="text-white font-semibold">{scene}</span>
          </div>
          <div className="flex flex-col border-r border-white/25 px-2.5">
            <span className="text-white/60">TAKE</span>
            <span className="text-white font-semibold">{take}</span>
          </div>
          <div className="flex flex-col pl-2.5">
            <span className="text-white/60">PROD</span>
            <span className="text-white font-semibold truncate">{prod}</span>
          </div>
        </div>

        {mode === "rule" ? (
          <div className="mt-8 flex flex-1 flex-col justify-between gap-6">
            <h3 className="font-display text-3xl sm:text-4xl leading-[0.94] text-white">
              {title}
            </h3>
            <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-white/80">
              {description}
            </p>
          </div>
        ) : (
          <div className="relative mt-4 flex flex-1 flex-col justify-end">
            {/* Default resting black-and-white slate face */}
            <div
              className={cn(
                "flex flex-col justify-between gap-6 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                active
                  ? "pointer-events-none opacity-0 -translate-y-2"
                  : "opacity-100 translate-y-0",
              )}
            >
              <h3 className="font-display text-3xl sm:text-[2.35rem] leading-[0.93] text-white">
                {title}
              </h3>

              <div className="flex items-center justify-between gap-3 border-t border-white/25 pt-3 font-mono text-[11px] uppercase tracking-[0.11em]">
                <span className="text-white/75 truncate">{category}</span>
                {fromBudget && (
                  <span className="shrink-0 text-white font-semibold">
                    {fromBudget}
                  </span>
                )}
              </div>
            </div>

            {/* Hover / focus / tap solid matte black detail panel */}
            <div
              className={cn(
                "absolute inset-0 flex flex-col justify-between gap-3 bg-ink transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                active
                  ? "pointer-events-auto opacity-100 translate-y-0"
                  : "pointer-events-none opacity-0 translate-y-2",
              )}
            >
              <div className="flex flex-col gap-2.5 overflow-hidden">
                <p className="font-sans text-[13px] leading-relaxed text-white/90 line-clamp-2">
                  {description}
                </p>

                <div className="grid grid-cols-2 gap-2 border-y border-white/25 py-2 font-mono text-[10px] uppercase tracking-[0.11em]">
                  <div>
                    <span className="block text-white/60">SCOPE</span>
                    <span className="text-white font-medium">
                      {fromBudget ?? "CUSTOM"}
                    </span>
                  </div>
                  <div>
                    <span className="block text-white/60">TURNAROUND</span>
                    <span className="text-white font-medium">
                      {turnaround ?? "2–4 WEEKS"}
                    </span>
                  </div>
                </div>

                {deliverables.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {deliverables.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="max-w-full truncate rounded-[2px] border border-white/30 bg-white/[0.06] px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.09em] text-white/90"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {ctaTo && (
                <div onClick={(e) => e.stopPropagation()} className="shrink-0">
                  <Link
                    to={ctaTo}
                    className="group/sbtn flex h-9 w-full items-stretch justify-between overflow-hidden rounded-[2px] border border-white bg-white font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ink transition-colors duration-200 hover:bg-ink hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span className="flex items-center px-3.5">{ctaLabel}</span>
                    <span
                      aria-hidden="true"
                      className="flex w-9 items-center justify-center border-l border-ink/20 bg-ink text-white transition-colors duration-200 group-hover/sbtn:border-white/30 group-hover/sbtn:bg-white group-hover/sbtn:text-ink"
                    >
                      <svg
                        width="10"
                        height="11"
                        viewBox="0 0 10 11"
                        fill="none"
                        className="shrink-0"
                      >
                        <path
                          d="M1.5 1.25L8.75 5.5L1.5 9.75V1.25Z"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
