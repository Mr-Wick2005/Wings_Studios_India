import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { TimecodeText } from "./TimecodeText";

interface CameraHudProps {
  sceneCode: string;
  label: string;
  breadcrumb?: string;
  offsetSeconds?: number;
  className?: string;
}

/**
 * Camera HUD Overlay:
 * Breadcrumb (HOME / WORK) + live 24fps SMPTE REC indicator:
 * ● REC  02:12:36:14  01 — WORK
 */
export function CameraHud({
  sceneCode,
  label,
  breadcrumb,
  offsetSeconds = 7956,
  className,
}: CameraHudProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-paper/75",
        className,
      )}
    >
      {breadcrumb && (
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-paper/70">
          <Link
            to="/"
            className="rounded-[2px] transition-colors hover:text-paper focus-visible:text-paper"
          >
            HOME
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-paper/85">{breadcrumb}</span>
        </nav>
      )}

      <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1.5 text-paper/90">
          <span
            aria-hidden="true"
            className="inline-block size-2 rounded-full bg-signal animate-rec-pulse"
          />
          REC
        </span>
        <TimecodeText offsetSeconds={offsetSeconds} className="text-paper/85" />
        <span aria-hidden="true" className="text-paper/45">
          |
        </span>
        <span className="text-paper/75">
          {sceneCode} — {label}
        </span>
      </div>
    </div>
  );
}

interface ViewfinderBracketProps {
  offsetSeconds?: number;
  tag?: string;
  className?: string;
}

/**
 * Floating decorative viewfinder [ + ] bracket with slow drift + timecode.
 */
export function ViewfinderBracket({
  offsetSeconds = 4112,
  tag = "AF-LOCK",
  className,
}: ViewfinderBracketProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none select-none flex flex-col items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/70 animate-viewfinder-drift",
        className,
      )}
    >
      <div className="flex items-center gap-2 text-paper/80">
        <span className="text-sm leading-none">[</span>
        <span className="text-signal-text text-xs leading-none">+</span>
        <span className="text-sm leading-none">]</span>
      </div>
      <span className="text-[9px] text-paper/70">
        {tag} · <TimecodeText offsetSeconds={offsetSeconds} />
      </span>
    </div>
  );
}
