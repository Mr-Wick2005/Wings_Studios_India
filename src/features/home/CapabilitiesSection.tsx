import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Button, Container, Section, SmartImage } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { Service, SiteContent } from "@/types/content";

interface CapabilitiesSectionProps {
  services: Service[];
  content: SiteContent;
}

export function CapabilitiesSection({
  services,
  content,
}: CapabilitiesSectionProps) {
  const ordered = [...services].sort((a, b) => a.order - b.order);
  const [activeId, setActiveId] = useState<string>(() => ordered[0]?.id ?? "");
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window === "undefined" ? true : window.innerWidth >= 1024,
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (ordered.length === 0) return null;

  const activeService =
    ordered.find((s) => s.id === activeId) ?? ordered[0];

  return (
    <Section spacing="lg" tone="elevated" divider="bottom">
      <Container className="flex flex-col gap-14 lg:gap-20">
        {/* Editorial Section Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-3 max-w-2xl">
            <span className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
              04 // {content["home.services.eyebrow"] || "Our Capabilities"}
            </span>
            <h2 className="font-display text-editorial-chapter font-semibold text-foreground">
              {content["home.services.headline"] || "Four Integrated Production Units"}
            </h2>
          </div>

          <Button variant="ghost" asChild>
            <Link to="/services">
              Full Capabilities Breakdown
              <ArrowRight />
            </Link>
          </Button>
        </div>

        {/* Asymmetric Split-Screen Composition */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Interactive Typographic Chapters */}
          <div className="lg:col-span-7 divide-y divide-border border-y border-border">
            {ordered.map((service) => {
              const isActive = service.id === activeService.id;
              return (
                <div key={service.id} className="py-6 sm:py-8">
                  <button
                    type="button"
                    aria-expanded={isActive}
                    onClick={() => setActiveId(service.id)}
                    onPointerEnter={() => setActiveId(service.id)}
                    onFocus={() => setActiveId(service.id)}
                    className="group flex w-full items-baseline justify-between gap-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span
                        className={cn(
                          "font-mono text-xs sm:text-sm tracking-[0.14em] transition-colors",
                          isActive ? "text-primary" : "text-ink-muted",
                        )}
                      >
                        {service.number}
                      </span>
                      <h3
                        className={cn(
                          "font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-[-0.028em] transition-colors",
                          isActive
                            ? "text-foreground"
                            : "text-ink-muted group-hover:text-foreground",
                        )}
                      >
                        {service.title}
                      </h3>
                    </div>

                    <span
                      className={cn(
                        "font-mono text-[11px] tracking-[0.16em] uppercase transition-colors",
                        isActive ? "text-primary" : "text-ink-subtle",
                      )}
                    >
                      {isActive ? "ACTIVE UNIT" : "INSPECT"}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        key="details"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-col gap-6 pl-8 sm:pl-11 pt-5">
                          <p className="max-w-[54ch] font-sans text-base leading-relaxed text-ink-secondary">
                            {service.description || service.summary}
                          </p>

                          {service.deliverables.length > 0 && (
                            <div className="grid gap-2.5 sm:grid-cols-2 border-t border-border-subtle pt-4">
                              {service.deliverables.map((item) => (
                                <div
                                  key={item}
                                  className="flex items-center gap-2.5 font-sans text-sm text-foreground/90"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="size-1.5 shrink-0 rounded-full bg-primary"
                                  />
                                  <span>{item}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {!isDesktop && (
                            <div className="overflow-hidden border border-border bg-obsidian">
                              <SmartImage
                                src={service.coverImage}
                                alt={service.title}
                                aspectRatio="16/9"
                              />
                            </div>
                          )}

                          <div>
                            <Link
                              to={`/services#${service.slug}`}
                              className="group inline-flex items-center gap-1.5 border-b border-primary/70 pb-1 font-sans text-xs font-medium tracking-[0.06em] text-foreground uppercase transition-colors hover:text-primary"
                            >
                              <span>Scope Unit {service.number}</span>
                              <ArrowUpRight className="size-3.5 text-primary transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Right Sticky Cinema Visual Aperture (Desktop) */}
          {isDesktop && (
            <div className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-4">
              <div className="relative overflow-hidden border border-border bg-obsidian shadow-cinema">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeService.id}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <SmartImage
                      src={activeService.coverImage}
                      alt={activeService.title}
                      aspectRatio="4/3"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/92 via-obsidian/55 to-transparent p-5">
                  <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] uppercase">
                    <span className="text-primary">UNIT {activeService.number}</span>
                    <span className="text-ink-secondary">{activeService.title}</span>
                  </div>
                </div>
              </div>

              <p className="font-mono text-[11px] tracking-[0.14em] text-ink-muted uppercase">
                MUMBAI FLOOR · IN-HOUSE EDITORIAL &amp; VFX PIPELINE
              </p>
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
