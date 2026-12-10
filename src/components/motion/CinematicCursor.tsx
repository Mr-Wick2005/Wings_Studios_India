import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

import { cn } from "@/lib/utils";
import { useRichPointer } from "@/lib/motion/use-motion-preferences";

/* ==========================================================================
   CINEMATIC CURSOR — fine-pointer desktop only.
   States resolved from the element under the pointer:
     default · link · project ("View") · media ("Drag"/"Play") · cta
   Opt in anywhere with data-cursor="project|media|cta|link" and optionally
   data-cursor-label="…". Native inputs and video controls keep the native
   cursor (custom cursor hides). The overlay is pointer-events:none, so clicks, drags and text
   selection are untouched. Off on touch / coarse pointers and under
   prefers-reduced-motion — the native pointer is only hidden while active.
   ========================================================================== */

type CursorState = "default" | "link" | "project" | "media" | "cta" | "text";

interface ResolvedCursor {
  state: CursorState;
  label: string;
}

const ACTIVE_CLASS = "has-cinematic-cursor";
const INTERACTIVE_SELECTOR = "a[href], button, [role='button'], summary, label[for], select";
/** Native controls keep the OS cursor (I-beam, video scrubbing); the overlay hides. */
const NATIVE_SELECTOR = "input, textarea, [contenteditable='true'], iframe, video";

const DEFAULT_LABELS: Partial<Record<CursorState, string>> = {
  project: "View",
  media: "Drag",
};

/** Ring diameter per state, in px. */
const RING_SIZE: Record<CursorState, number> = {
  default: 32,
  link: 48,
  cta: 60,
  project: 84,
  media: 72,
  text: 0,
};

function resolveCursor(target: EventTarget | null): ResolvedCursor {
  if (!(target instanceof Element)) return { state: "default", label: "" };
  if (target.closest(NATIVE_SELECTOR)) return { state: "text", label: "" };

  const tagged = target.closest<HTMLElement>("[data-cursor]");
  const taggedState = tagged?.dataset.cursor as CursorState | undefined;
  if (tagged && taggedState && taggedState in RING_SIZE) {
    return {
      state: taggedState,
      label: tagged.dataset.cursorLabel ?? DEFAULT_LABELS[taggedState] ?? "",
    };
  }
  if (target.closest(INTERACTIVE_SELECTOR)) return { state: "link", label: "" };
  return { state: "default", label: "" };
}

const RING_SPRING = { stiffness: 520, damping: 42, mass: 0.6 } as const;

export function CinematicCursor() {
  const enabled = useRichPointer();
  const [cursor, setCursor] = useState<ResolvedCursor>({ state: "default", label: "" });
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, RING_SPRING);
  const ringY = useSpring(y, RING_SPRING);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add(ACTIVE_CLASS);

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        setVisible(false);
        return;
      }
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
    };
    const handleOver = (event: PointerEvent) => {
      const next = resolveCursor(event.target);
      setCursor((prev) => (prev.state === next.state && prev.label === next.label ? prev : next));
    };
    const handleLeaveWindow = (event: MouseEvent) => {
      if (!event.relatedTarget) setVisible(false);
    };
    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const hide = () => setVisible(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerover", handleOver, { passive: true });
    document.addEventListener("mouseout", handleLeaveWindow);
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    window.addEventListener("blur", hide);

    return () => {
      root.classList.remove(ACTIVE_CLASS);
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerover", handleOver);
      document.removeEventListener("mouseout", handleLeaveWindow);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("blur", hide);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const { state, label } = cursor;
  const size = RING_SIZE[state];
  const showDot = state === "default" || state === "link";
  const filled = state === "project" || state === "media";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-grain transition-opacity duration-micro ease-standard",
        visible && state !== "text" ? "opacity-100" : "opacity-0",
      )}
    >
      {/* Lagging ring */}
      <motion.div
        className="absolute left-0 top-0"
        style={{ x: ringX, y: ringY }}
      >
        <motion.div
          className={cn(
            "flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border",
            filled
              ? "border-primary bg-primary text-primary-foreground"
              : state === "cta"
                ? "border-gold-300 bg-primary/10"
                : "border-gold-400/70",
          )}
          animate={{ width: size, height: size, scale: pressed ? 0.88 : 1 }}
          transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
        >
          {label && (
            <span className="select-none font-sans text-[11px] font-semibold uppercase tracking-[0.14em]">
              {label}
            </span>
          )}
        </motion.div>
      </motion.div>

      {/* Precise dot (exact pointer position) */}
      <motion.div className="absolute left-0 top-0" style={{ x, y }}>
        <div
          className={cn(
            "size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-300 transition-opacity duration-micro",
            showDot ? "opacity-100" : "opacity-0",
          )}
        />
      </motion.div>
    </div>
  );
}
