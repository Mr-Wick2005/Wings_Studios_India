import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import type { SiteSettings } from "@/types/content";
import { Button, Container, SmartImage } from "@/components/ui";
import { useMagnetic } from "@/lib/motion/use-magnetic";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Work", to: "/work" },
  { label: "Capabilities", to: "/services" },
  { label: "Process", to: "/process" },
  { label: "Studio", to: "/about" },
  { label: "Contact", to: "/contact" },
] as const;

interface SiteHeaderProps {
  settings: SiteSettings;
}

function MagneticNavLink({ label, to }: { label: string; to: string }) {
  const magnet = useMagnetic({ strength: 0.22, maxOffset: 6 });

  return (
    <motion.span
      className="inline-flex"
      style={{ x: magnet.x, y: magnet.y }}
      onPointerMove={magnet.onPointerMove}
      onPointerLeave={magnet.onPointerLeave}
    >
      <NavLink
        to={to}
        end={to === "/"}
        className={({ isActive }) =>
          cn(
            "relative rounded-xs px-3.5 py-2 font-sans text-sm font-medium tracking-[0.01em] transition-colors duration-micro",
            "outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isActive ? "text-foreground" : "text-ink-muted hover:text-foreground",
          )
        }
      >
        {({ isActive }) => (
          <>
            <span>{label}</span>
            {isActive && (
              <span aria-hidden="true" className="absolute inset-x-3.5 bottom-0.5 h-0.5 bg-primary" />
            )}
          </>
        )}
      </NavLink>
    </motion.span>
  );
}

export function SiteHeader({ settings }: SiteHeaderProps) {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const closeMenu = useCallback((restoreFocus = true) => {
    setMobileOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
      }
      return;
    }

    wasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      if (event.key !== "Tab" || !drawerRef.current) {
        return;
      }

      const focusables = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );

      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, closeMenu]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-toast focus:rounded-sm focus:bg-primary focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      <header
        className={cn(
          "sticky top-0 z-nav w-full transition-[background-color,border-color,backdrop-filter] duration-ui ease-cinematic",
          scrolled
            ? "border-b border-border bg-obsidian/92 backdrop-blur-md"
            : "border-b border-border-subtle bg-obsidian/80 backdrop-blur-sm",
        )}
      >
        <Container
          as="nav"
          aria-label="Primary"
          className="flex h-20 items-center justify-between gap-6"
        >
          {/* Studio Logo */}
          <Link
            to="/"
            className="inline-flex items-center gap-3 rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <SmartImage
              src={settings.logoUrl}
              alt={`${settings.studioName} emblem`}
              fit="contain"
              priority
              compactPlaceholder
              className="h-9 w-auto sm:h-10"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-sm sm:text-base font-semibold tracking-[0.08em] text-foreground uppercase">
                {settings.shortName}
              </span>
              <span className="hidden font-mono text-[9px] tracking-[0.2em] text-ink-muted uppercase sm:block mt-0.5">
                MUMBAI · INDIA
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <MagneticNavLink key={item.to} label={item.label} to={item.to} />
            ))}
          </div>

          {/* Desktop CTA + Mobile Hamburger */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:block">
              <Button variant="primary" size="sm" magnetic asChild>
                <Link to="/contact">Start a Project</Link>
              </Button>
            </div>

            <button
              ref={triggerRef}
              type="button"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-dialog"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex lg:hidden size-11 items-center justify-center border border-border bg-surface-1 text-foreground transition-colors duration-micro hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </Container>
      </header>

      {/* Keyboard-Accessible Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            id="mobile-nav-dialog"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile site navigation"
            className="fixed inset-0 z-modal lg:hidden"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => closeMenu(true)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 right-0 flex w-full max-w-sm flex-col justify-between border-l border-border bg-obsidian p-6 shadow-cinema overflow-y-auto"
            >
              <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <span className="font-display text-sm font-semibold tracking-[0.08em] text-foreground uppercase">
                    {settings.studioName}
                  </span>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => closeMenu(true)}
                    className="inline-flex size-11 items-center justify-center border border-border bg-surface-1 text-foreground transition-colors duration-micro hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                  >
                    <X className="size-5" />
                  </button>
                </div>

                <nav aria-label="Mobile primary" className="flex flex-col divide-y divide-border-subtle">
                  {[{ label: "Home", to: "/" }, ...NAV_LINKS].map((item, idx) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/"}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "flex items-baseline justify-between py-4 font-display text-2xl font-semibold transition-colors duration-micro",
                          "outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isActive
                            ? "text-primary"
                            : "text-foreground hover:text-primary",
                        )
                      }
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-ink-subtle">
                        0{idx + 1}
                      </span>
                    </NavLink>
                  ))}
                </nav>
              </div>

              <div className="flex flex-col gap-4 border-t border-border pt-6 mt-8">
                <Button variant="primary" size="lg" className="w-full" asChild>
                  <Link to="/contact" onClick={() => setMobileOpen(false)}>
                    Start a Project
                  </Link>
                </Button>
                <div className="flex flex-col gap-1 font-mono text-xs text-ink-muted">
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-primary transition-colors"
                  >
                    {settings.email}
                  </a>
                  <span>{settings.city}</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
