import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Menu, X } from "lucide-react";

import { NAV_LINKS, NAV_WORK_DROPDOWN, STUDIO } from "@/content";
import { useLenis } from "@/hooks/useLenis";
import type { SiteSettings } from "@/types/content";
import { CinemaButton } from "@/components/cinema";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";

interface SiteHeaderProps {
  settings: SiteSettings;
}

export function SiteHeader({ settings }: SiteHeaderProps) {
  const location = useLocation();
  const { stop, start } = useLenis();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [workOpen, setWorkOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const workBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);
  const lastScrollY = useRef(0);
  const closeTimeout = useRef<number | null>(null);

  const studioName = (settings.studioName || STUDIO.studioName).toUpperCase();
  const logoSrc = settings.logoUrl || "/assets/logowings.png";
  const logoAlt = settings.logoAlt || `${settings.studioName || STUDIO.studioName} logo`;

  // Scroll glass intensification (>80px), hide on scroll-down / show on scroll-up, bottom-left 2px red progress line
  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }

      setScrolled(y > 80);

      if (!mobileOpen && !workOpen) {
        if (y > 140 && y > lastScrollY.current + 6) {
          setHidden(true);
        } else if (y < lastScrollY.current - 6 || y <= 80) {
          setHidden(false);
        }
      }
      lastScrollY.current = y;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [mobileOpen, workOpen]);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setWorkOpen(false);
    setHidden(false);
  }, [location.pathname, location.search]);

  // Lock background Lenis scroll while mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      stop();
    } else {
      start();
    }
    return () => start();
  }, [mobileOpen, stop, start]);

  // Close dropdown / mobile menu on Escape and return keyboard focus cleanly
  useEffect(() => {
    if (!workOpen && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (workOpen) {
          setWorkOpen(false);
          workBtnRef.current?.focus();
        }
        if (mobileOpen) {
          setMobileOpen(false);
          mobileToggleRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [workOpen, mobileOpen]);

  const openDropdown = () => {
    if (closeTimeout.current) window.clearTimeout(closeTimeout.current);
    setWorkOpen(true);
  };

  const scheduleCloseDropdown = () => {
    if (closeTimeout.current) window.clearTimeout(closeTimeout.current);
    closeTimeout.current = window.setTimeout(() => setWorkOpen(false), 150);
  };

  const isRouteActive = (to: string) => {
    if (to === "/work") return location.pathname.startsWith("/work");
    if (to === "/about")
      return (
        location.pathname.startsWith("/about") ||
        location.pathname.startsWith("/studio")
      );
    return location.pathname.startsWith(to);
  };

  return (
    <>
      <header
        onFocus={() => setHidden(false)}
        className={cn(
          "fixed top-0 left-0 right-0 z-nav w-full transition-[transform,background-color,border-color,backdrop-filter] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          hidden ? "-translate-y-full" : "translate-y-0",
          scrolled
            ? "border-b border-white/18 bg-black/28 backdrop-blur-xl shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)]"
            : "border-b border-white/8 bg-white/[0.02] backdrop-blur-[6px]",
        )}
      >
        <div className="mx-auto flex h-18 sm:h-20 w-full max-w-[96rem] items-center justify-between gap-6 px-5 sm:px-10 lg:px-14">
          {/* Left: Wings Studios India emblem + wordmark */}
          <Link
            to="/"
            aria-label={settings.studioName || STUDIO.studioName}
            className="group inline-flex items-center gap-3 rounded-[2px] px-1 py-0.5"
          >
            <SmartImage
              src={logoSrc}
              alt={logoAlt}
              fit="contain"
              priority
              compactPlaceholder
              className="h-10 sm:h-12 w-auto drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)] transition-transform duration-ui ease-cinematic group-hover:scale-[1.04]"
            />
            <span className="hidden sm:inline-block font-display text-lg sm:text-xl tracking-[0.02em] text-paper text-glass-shadow leading-none">
              {studioName}
            </span>
          </Link>

          {/* Centre / Right: mono uppercase navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_LINKS.map((item) => {
              const active = isRouteActive(item.to);

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.to}
                    className="relative"
                    onMouseEnter={openDropdown}
                    onMouseLeave={scheduleCloseDropdown}
                    onBlur={(e) => {
                      if (
                        !e.currentTarget.contains(e.relatedTarget as Node | null)
                      ) {
                        setWorkOpen(false);
                      }
                    }}
                  >
                    <button
                      ref={workBtnRef}
                      type="button"
                      aria-expanded={workOpen}
                      aria-haspopup="menu"
                      onClick={() => setWorkOpen((prev) => !prev)}
                      className={cn(
                        "group/nav relative inline-flex items-center gap-1.5 rounded-[2px] px-1 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer",
                        active ? "text-paper" : "text-paper/85 hover:text-paper",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-block size-1.5 rounded-full bg-signal transition-opacity duration-300",
                          active
                            ? "opacity-100"
                            : "opacity-0 group-hover/nav:opacity-100 group-focus-visible/nav:opacity-100",
                        )}
                      />
                      <span>{item.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          "size-3 text-paper/75 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          workOpen && "rotate-180 text-signal-text",
                        )}
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 left-3 right-0 h-px origin-left scale-x-0 bg-signal transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:scale-x-100 group-focus-visible/nav:scale-x-100"
                      />
                    </button>

                    <AnimatePresence>
                      {workOpen && (
                        <motion.div
                          role="menu"
                          aria-label="Work categories"
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{
                            duration: 0.24,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="glass-panel-strong absolute left-0 top-full mt-2 w-72 rounded-[4px] p-2"
                        >
                          {NAV_WORK_DROPDOWN.map((sub) => (
                            <Link
                              key={sub.to}
                              role="menuitem"
                              to={sub.to}
                              onClick={() => setWorkOpen(false)}
                              className="group/dd flex items-center justify-between gap-3 rounded-[2px] px-3 py-2.5 transition-colors hover:bg-white/[0.1] focus-visible:bg-white/[0.1]"
                            >
                              <div className="flex flex-col gap-0.5">
                                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-paper group-hover/dd:text-signal-text group-focus-visible/dd:text-signal-text transition-colors">
                                  {sub.label}
                                </span>
                                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-paper/75">
                                  {sub.meta}
                                </span>
                              </div>
                              <span className="font-mono text-[10px] text-paper/75 group-hover/dd:text-paper">
                                {sub.count}
                              </span>
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "group/nav relative inline-flex items-center gap-1.5 rounded-[2px] px-1 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors",
                    active ? "text-paper" : "text-paper/85 hover:text-paper",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-block size-1.5 rounded-full bg-signal transition-opacity duration-300",
                      active
                        ? "opacity-100"
                        : "opacity-0 group-hover/nav:opacity-100 group-focus-visible/nav:opacity-100",
                    )}
                  />
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0.5 left-3 right-0 h-px origin-left scale-x-0 bg-signal transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/nav:scale-x-100 group-focus-visible/nav:scale-x-100"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Far right: Magnetic CTA + Mobile trigger */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:block">
              <CinemaButton
                to="/contact"
                variant="red"
                size="sm"
                magnetic
                icon="play"
              >
                START A PROJECT
              </CinemaButton>
            </div>

            <button
              ref={mobileToggleRef}
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="glass-chip inline-flex lg:hidden size-10 items-center justify-center rounded-[2px] text-paper cursor-pointer"
            >
              {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen frosted glass slate drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-sticky flex flex-col justify-between bg-black/55 backdrop-blur-2xl px-6 pt-24 pb-10 lg:hidden overflow-y-auto"
          >
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-3 pb-2 border-b border-white/15">
                <SmartImage
                  src={logoSrc}
                  alt={logoAlt}
                  fit="contain"
                  compactPlaceholder
                  className="h-11 w-auto"
                />
                <span className="font-display text-lg tracking-[0.02em] text-paper">
                  {studioName}
                </span>
              </div>

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col divide-y divide-white/15"
              >
                {NAV_LINKS.map((item, idx) => {
                  const active = isRouteActive(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-baseline justify-between py-4"
                    >
                      <span
                        className={cn(
                          "font-display text-4xl leading-none text-glass-shadow",
                          active ? "text-signal" : "text-paper",
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-paper/75">
                        0{idx + 1}
                      </span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex flex-col gap-5 border-t border-white/16 pt-6">
              <CinemaButton
                to="/contact"
                variant="red"
                size="md"
                onClick={() => setMobileOpen(false)}
                className="w-full justify-between"
              >
                START A PROJECT
              </CinemaButton>
              <div className="flex flex-col gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-paper/80">
                <span>{settings.email || STUDIO.email}</span>
                <span>{settings.phone || STUDIO.phone}</span>
                <span>ANDHERI EAST · MUMBAI</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed 2px signal-red scroll progress bar at bottom-left of viewport */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-overlay h-[2px] bg-transparent"
      >
        <div
          ref={progressBarRef}
          style={{ transform: "scaleX(0)" }}
          className="h-full w-full origin-left bg-signal will-change-transform"
        />
      </div>
    </>
  );
}
