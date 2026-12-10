import { createContext, useContext, useEffect, useState } from "react";
import { Link, Outlet, useLocation, useSearchParams } from "react-router-dom";
import { Eye, X } from "lucide-react";

import {
  getSiteContent,
  getSiteSettings,
  isCurrentSessionAdmin,
} from "@/lib/content";
import type { SiteContent, SiteSettings } from "@/types/content";
import { Skeleton } from "@/components/ui";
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

export function PublicLayout() {
  const location = useLocation();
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

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace(/^#/, "");
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      });
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname, location.hash]);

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
          <Outlet />
        </main>
        <SiteFooter settings={siteState.settings} />
      </div>
    </SiteContext.Provider>
  );
}
