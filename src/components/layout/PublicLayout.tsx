import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigationType,
  useOutlet,
  useSearchParams,
} from "react-router-dom";
import { Eye, X } from "lucide-react";
import { AnimatePresence, MotionConfig } from "motion/react";

import {
  getSiteContent,
  getSiteSettings,
  isCurrentSessionAdmin,
} from "@/lib/content";
import type { SiteContent, SiteSettings } from "@/types/content";
import { Skeleton } from "@/components/ui";
import { CinematicCursor } from "@/components/motion/CinematicCursor";
import { PageTransition } from "@/components/motion/PageTransition";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

interface SiteContextValue {
  settings: SiteSettings;
  content: SiteContent;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSiteContext(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error("useSiteContext must be used inside PublicLayout.");
  }
  return ctx;
}

const RESTORE_TIMEOUT_MS = 1500;

function scrollToHash(): boolean {
  const targetId = decodeURIComponent(window.location.hash.replace(/^#/, ""));
  if (!targetId) return false;
  requestAnimationFrame(() => {
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
  });
  return true;
}

/**
 * Back/forward: return to the remembered position, waiting (bounded) for
 * async page content to grow tall enough. New navigations: hash target or top.
 * Always instant — never smooth-scrolled across a route change.
 */
function restoreScrollPosition(savedY: number | undefined) {
  if (savedY === undefined) {
    if (!scrollToHash()) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    return;
  }
  const started = performance.now();
  const attempt = () => {
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.min(savedY, Math.max(0, maxY)), left: 0, behavior: "instant" });
    if (maxY < savedY && performance.now() - started < RESTORE_TIMEOUT_MS) {
      requestAnimationFrame(attempt);
    }
  };
  attempt();
}

export function PublicLayout() {
  const location = useLocation();
  const outlet = useOutlet();
  const navigationType = useNavigationType();
  const previousPathname = useRef(location.pathname);
  const previousKey = useRef(location.key);
  const savedPositions = useRef(new Map<string, number>());
  const pendingRestore = useRef<number | undefined>(undefined);
  const [searchParams, setSearchParams] = useSearchParams();
  const [siteState, setSiteState] = useState<SiteContextValue | null>(null);
  const [adminPreviewActive, setAdminPreviewActive] = useState(false);

  const previewParam = searchParams.get("preview") === "1";

  useEffect(() => {
    let active = true;
    Promise.all([getSiteSettings(), getSiteContent()]).then(
      ([settings, content]) => {
        if (active) {
          setSiteState({ settings, content });
        }
      },
    );
    return () => {
      active = false;
    };
  }, [location.pathname, previewParam]);

  useEffect(() => {
    let active = true;
    if (!previewParam) {
      setAdminPreviewActive(false);
      return;
    }
    isCurrentSessionAdmin().then((ok) => {
      if (active) setAdminPreviewActive(ok);
    });
    return () => {
      active = false;
    };
  }, [previewParam]);

  // We restore scroll ourselves (after the exit fade), so stop the browser
  // from jumping the outgoing page on back/forward.
  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  // Remember the outgoing entry's position (the old page is still rendered
  // while it fades out), and decide where the incoming page should land.
  useEffect(() => {
    if (previousKey.current !== location.key) {
      savedPositions.current.set(previousKey.current, window.scrollY);
      previousKey.current = location.key;
    }
    pendingRestore.current =
      navigationType === "POP" ? savedPositions.current.get(location.key) : undefined;

    // Same-page hash links scroll immediately; cross-route waits for onExitComplete.
    const samePage = previousPathname.current === location.pathname;
    previousPathname.current = location.pathname;
    if (samePage && location.hash) scrollToHash();
  }, [location.key, location.pathname, location.hash, navigationType]);

  const handleExitComplete = useCallback(
    () => restoreScrollPosition(pendingRestore.current),
    [],
  );

  const exitPreview = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("preview");
    setSearchParams(next);
  };

  if (!siteState) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="h-20 border-b border-border px-6 flex items-center justify-between">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-8 w-64 hidden lg:block" />
        </div>
      </div>
    );
  }

  return (
    <SiteContext.Provider value={siteState}>
      <MotionConfig reducedMotion="user">
        <CinematicCursor />
        <div className="flex min-h-screen flex-col bg-background text-foreground">
          {adminPreviewActive && (
            <div
              role="region"
              aria-label="Admin draft preview banner"
              className="z-toast flex flex-wrap items-center justify-between gap-3 border-b border-primary/50 bg-accent-muted px-4 py-2 text-xs text-foreground"
            >
              <div className="flex items-center gap-2">
                <Eye className="size-3.5 text-primary shrink-0" />
                <span className="font-medium text-gold-300">
                  Admin Draft Preview Active
                </span>
                <span className="hidden sm:inline text-ink-secondary">
                  — Draft &amp; published items are visible to your admin session only.
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  to="/admin"
                  className="font-medium text-primary hover:text-gold-300 transition-colors"
                >
                  Return to Admin
                </Link>
                <button
                  type="button"
                  onClick={exitPreview}
                  className="inline-flex items-center gap-1 text-ink-secondary hover:text-foreground transition-colors cursor-pointer"
                >
                  <X className="size-3.5" />
                  <span>Exit Preview</span>
                </button>
              </div>
            </div>
          )}

          <SiteHeader settings={siteState.settings} />
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            <AnimatePresence mode="wait" initial={false} onExitComplete={handleExitComplete}>
              <PageTransition key={location.pathname}>{outlet}</PageTransition>
            </AnimatePresence>
          </main>
          <SiteFooter settings={siteState.settings} />
        </div>
      </MotionConfig>
    </SiteContext.Provider>
  );
}
