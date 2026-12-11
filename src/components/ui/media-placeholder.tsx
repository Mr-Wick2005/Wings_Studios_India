import * as React from "react";
import { Aperture } from "lucide-react";

import { cn } from "@/lib/utils";

export type MediaAspectRatio =
  | "16/9"
  | "2.39/1"
  | "21/9"
  | "4/5"
  | "4/3"
  | "1/1"
  | "9/16"
  | "fill"
  | (string & {});

export interface MediaPlaceholderProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** CSS aspect ratio such as "16/9", "2.39/1", "4/5", "1/1", or "fill" to stretch inside a sized parent. */
  aspectRatio?: MediaAspectRatio;
  /** Short quiet label inside the cinema frame. */
  label?: string;
  /** Hides text label for compact slots like navbar emblems or tiny avatars. */
  compact?: boolean;
}

function normalizeAspectRatio(ratio: MediaAspectRatio): string | undefined {
  if (ratio === "fill") return undefined;
  return ratio.replace(":", "/");
}

const MediaPlaceholder = React.forwardRef<HTMLDivElement, MediaPlaceholderProps>(
  (
    {
      aspectRatio = "16/9",
      label = "Image coming soon",
      compact = false,
      className,
      style,
      ...props
    },
    ref,
  ) => {
    const cssAspect = normalizeAspectRatio(aspectRatio);

    return (
      <div
        ref={ref}
        role="img"
        aria-label={label}
        data-slot="media-placeholder"
        data-aspect-ratio={aspectRatio}
        style={{
          ...(cssAspect ? { aspectRatio: cssAspect } : undefined),
          ...style,
        }}
        className={cn(
          "film-grain-subtle relative flex w-full items-center justify-center overflow-hidden rounded-sm border border-border",
          "bg-[radial-gradient(ellipse_at_center,_rgba(201,162,77,0.08)_0%,_#111111_52%,_#090909_100%)]",
          aspectRatio === "fill" && "h-full",
          className,
        )}
        {...props}
      >
        {/* Optical viewfinder corner marks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 left-2.5 size-2.5 border-t border-l border-gold-500/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2.5 right-2.5 size-2.5 border-t border-r border-gold-500/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 left-2.5 size-2.5 border-b border-l border-gold-500/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 right-2.5 size-2.5 border-b border-r border-gold-500/35"
        />

        {/* Subtle center optical crosshair line */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-gold-500/12 to-transparent"
        />

        <div className="relative z-raised flex flex-col items-center justify-center gap-2 px-4 text-center">
          <Aperture
            aria-hidden="true"
            strokeWidth={1.25}
            className={cn(
              "text-gold-500/55",
              compact ? "size-4" : "size-5",
            )}
          />
          {!compact && label && (
            <span className="font-sans text-xs font-normal tracking-[0.04em] text-ink-muted">
              {label}
            </span>
          )}
        </div>
      </div>
    );
  },
);
MediaPlaceholder.displayName = "MediaPlaceholder";

export { MediaPlaceholder };
