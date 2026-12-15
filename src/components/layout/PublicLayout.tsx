import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  Link,
  Outlet,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import { Eye, X } from "lucide-react";
import { MotionConfig } from "motion/react";

import { isCurrentSessionAdmin } from "@/lib/content";
import {
  DEFAULT_CMS_BUNDLE,
  fetchLiveCmsBundle,
  type CmsBundle,
} from "@/lib/content/cmsData";
import type { SiteContent, SiteSettings } from "@/types/content";
import { LenisProvider, useLenis } from "@/hooks/useLenis";
import { ensureGsapRegistered } from "@/lib/motion/gsap";
import { GlobalVideoBackdrop } from "@/components/cinema";
import { CinematicCursor } from "@/components/motion/CinematicCursor";
import {
  RouteTransitionProvider,
  useRouteTransition,
} from "@/components/motion/RouteTransitionContext";
import { SlateTransition } from "@/components/motion/SlateTransition";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export interface SiteContextValue {
  settings: SiteSettings;
  content: SiteContent;
  cms: CmsBundle;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSiteContext(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error("useSiteContext must be used inside PublicLayout.");
  }
  return ctx;
}

/**
 * Handles pin-safe hash anchor scrolling AFTER route transitions and
 * ScrollTrigger recreation complete, plus intercepts in-page `#anchor` clicks
 * so GSAP pinned spacers never break hash navigation.
 */
function RouteScrollManager() {
  const location = useLocation();
  const { scrollTo, lenis } = useLenis();
  const { isTransitioning, transitionEpoch } = useRouteTransition();

  useEffect(() => {
    if (isTransitioning) return;

    const { ScrollTrigger } = ensureGsapRegistered();

    if (location.hash) {
      const targetId = decodeURIComponent(location.hash.replace(/^#/, ""));
      const id = window.setTimeout(() => {
        ScrollTrigger.refresh();
        const node = document.getElementById(targetId);
        if (node) {
          scrollTo(node, { duration: 0.9, offset: -88 });
          if (targetId === "main-content") {
            node.focus({ preventScroll: true });
          }
        }
      }, 120);
      return () => window.clearTimeout(id);
    }

    scrollTo(0, { immediate: true });
    const rafId = window.requestAnimationFrame(() => {
      lenis?.resize();
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [
    location.pathname,
    location.hash,
    isTransitioning,
    transitionEpoch,
    scrollTo,
    lenis,
  ]);

  useEffect(() => {
    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href || href === "#") return;

      const id = decodeURIComponent(href.slice(1));
      const el = document.getElementById(id);
      if (!el) return;

      e.preventDefault();
      window.history.pushState(null, "", `#${id}`);
      scrollTo(el, {
        duration: id === "main-content" ? 0.45 : 0.9,
        offset: -88,
      });
      if (id === "main-content" || el.hasAttribute("tabindex")) {
        el.focus({ preventScroll: true });
      }
    };

    document.addEventListener("click", onAnchorClick);
    return () => document.removeEventListener("click", onAnchorClick);
  }, [scrollTo]);

  return null;
}

function PublicShellInner() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [cms, setCms] = useState<CmsBundle>(() => DEFAULT_CMS_BUNDLE);
  const [adminPreviewActive, setAdminPreviewActive] = useState(false);

  const previewParam = searchParams.get("preview") === "1";

  useEffect(() => {
    let active = true;
    fetchLiveCmsBundle().then((bundle) => {
      if (active) {
        setCms(bundle);
      }
    });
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

  const exitPreview = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("preview");
    setSearchParams(next);
  };

  const contextValue: SiteContextValue = {
    settings: cms.settings,
    content: cms.content,
    cms,
  };

  return (
    <SiteContext.Provider value={contextValue}>
      <MotionConfig reducedMotion="user">
        <a href="#main-content" className="skip-to-content">
          SKIP TO MAIN CONTENT
        </a>

        <RouteScrollManager />
        <SlateTransition />
        <CinematicCursor />

        {/* Persistent Fullscreen Studio Reel Background Video (no poster flash) */}
        <GlobalVideoBackdrop videoUrl={cms.reel.videoUrl} />

        <div aria-hidden="true" className="global-film-grain" />

        <div className="relative z-10 flex min-h-screen flex-col bg-transparent text-paper">
          {adminPreviewActive && (
            <div
              role="region"
              aria-label="Admin draft preview banner"
              className="z-toast flex flex-wrap items-center justify-between gap-3 border-b border-signal/50 bg-accent-muted/80 px-4 py-2 text-xs text-paper backdrop-blur-md"
            >
              <div className="flex items-center gap-2">
                <Eye className="size-3.5 text-signal-text shrink-0" />
                <span className="font-mono uppercase tracking-[0.12em]">
                  Admin Draft Preview Active
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  to="/admin"
                  className="font-mono uppercase tracking-[0.12em] text-signal-text hover:underline"
                >
                  Return to Admin
                </Link>
                <button
                  type="button"
                  onClick={exitPreview}
                  className="inline-flex items-center gap-1 font-mono uppercase tracking-[0.12em] text-paper/85 hover:text-paper cursor-pointer"
                >
                  <X className="size-3.5" />
                  <span>Exit Preview</span>
                </button>
              </div>
            </div>
          )}

          <SiteHeader settings={cms.settings} />
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 bg-transparent focus:outline-none"
          >
            <Outlet />
          </main>
          <SiteFooter settings={cms.settings} />
        </div>
      </MotionConfig>
    </SiteContext.Provider>
  );
}

export function PublicLayout() {
  return (
    <LenisProvider>
      <RouteTransitionProvider>
        <PublicShellInner />
      </RouteTransitionProvider>
    </LenisProvider>
  );
}
