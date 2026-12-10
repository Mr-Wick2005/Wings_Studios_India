import { createContext, useContext, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { getSiteContent, getSiteSettings } from "@/lib/content";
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
  const [siteState, setSiteState] = useState<SiteContextValue | null>(null);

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
  }, []);

  // Scroll to top or hash anchor cleanly on navigation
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
        <SiteHeader settings={siteState.settings} />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <Outlet />
        </main>
        <SiteFooter settings={siteState.settings} />
      </div>
    </SiteContext.Provider>
  );
}
