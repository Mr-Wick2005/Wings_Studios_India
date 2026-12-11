import { useRef, type ReactNode } from "react";
import { motion } from "motion/react";

import { useScrollReveals } from "@/lib/motion/use-scroll-reveals";

/* ==========================================================================
   PAGE TRANSITION — Motion owns route enter/exit (opacity only, so sticky
   pinning and ScrollTrigger geometry are never disturbed by transforms).
   Each page instance hosts the shared GSAP scroll-reveal setup, which is
   reverted when the page unmounts on route change.
   ========================================================================== */

const ENTER = { duration: 0.36, ease: [0.22, 1, 0.36, 1] } as const; // --duration-ui · ease-cinematic
const EXIT = { duration: 0.18, ease: [0.4, 0, 1, 1] } as const; // --duration-micro · ease-exit

export function PageTransition({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);
  useScrollReveals(scopeRef);

  return (
    <motion.div ref={scopeRef} className="relative">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: ENTER }}
        exit={{ opacity: 0, transition: EXIT }}
      >
        {children}
      </motion.div>
      <motion.div
        aria-hidden="true"
        initial={{ y: "0%" }}
        animate={{ y: "-101%" }}
        exit={{ y: "0%" }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed inset-0 z-overlay border-t-4 border-primary bg-obsidian-deep"
      >
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-border px-6 py-4 font-mono text-[10px] tracking-[0.18em] text-ink-muted uppercase">
          <span>Wings Studios India</span>
          <span>Frame change</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
