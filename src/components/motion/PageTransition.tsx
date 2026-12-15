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
    <motion.div
      ref={scopeRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: ENTER }}
      exit={{ opacity: 0, transition: EXIT }}
    >
      {children}
    </motion.div>
  );
}
