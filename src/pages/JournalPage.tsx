import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

import type { JournalArticle, JournalCategory } from "@/content";
import { useLenis } from "@/hooks/useLenis";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { CinemaButton, PageHead, SectionLabel } from "@/components/cinema";
import { SmartImage } from "@/components/ui/smart-image";
import { ProjectorCtaSection } from "@/sections";
import { cn } from "@/lib/utils";

type FilterValue = "ALL" | JournalCategory;

/**
 * Journal Page (Transparent Frosted Glass Slides) — 100% live from /admin/landing
 */
export default function JournalPage() {
  const { cms } = useSiteContext();
  const articles = cms.journal;
  const { stop, start } = useLenis();
  const [filter, setFilter] = useState<FilterValue>("ALL");
  const [openArticle, setOpenArticle] = useState<JournalArticle | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.title = `Journal — ${cms.settings.studioName}`;
  }, [cms.settings.studioName]);

  useEffect(() => {
    if (openArticle) {
      stop();
      const raf = window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpenArticle(null);
      };
      window.addEventListener("keydown", onKey);
      return () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener("keydown", onKey);
      };
    }

    start();
    if (lastTriggerRef.current) {
      lastTriggerRef.current.focus();
      lastTriggerRef.current = null;
    }
    return undefined;
  }, [openArticle, stop, start]);

  const handleOpenArticle = (
    article: JournalArticle,
    trigger: HTMLElement | null,
  ) => {
    lastTriggerRef.current = trigger;
    setOpenArticle(article);
  };

  const counts = useMemo(
    () => ({
      ALL: articles.length,
      "BEHIND THE SCENES": articles.filter(
        (a) => a.category === "BEHIND THE SCENES",
      ).length,
      GUIDE: articles.filter((a) => a.category === "GUIDE").length,
    }),
    [articles],
  );

  const visibleArticles = useMemo(() => {
    if (filter === "ALL") return articles;
    return articles.filter((a) => a.category === filter);
  }, [filter, articles]);

  const featuredPost =
    filter === "ALL"
      ? visibleArticles.find((a) => a.isLatest) ?? visibleArticles[0]
      : null;

  const gridPosts = featuredPost
    ? visibleArticles.filter((a) => a.id !== featuredPost.id)
    : visibleArticles;

  const tabs: { value: FilterValue; label: string }[] = [
    { value: "ALL", label: `ALL ${String(counts.ALL).padStart(2, "0")}` },
    {
      value: "BEHIND THE SCENES",
      label: `BEHIND THE SCENES ${String(counts["BEHIND THE SCENES"]).padStart(2, "0")}`,
    },
    { value: "GUIDE", label: `GUIDE ${String(counts.GUIDE).padStart(2, "0")}` },
  ];

  return (
    <>
      <PageHead
        numeral="05"
        frameCaption="FRAME 05 · DISPATCH"
        breadcrumb="JOURNAL"
        hudLabel="JOURNAL"
        headlinePrefix="NOTES FROM THE "
        headlineAccent="SET"
        intro="Production breakdowns, tabletop lighting studies, VFX compositing logs, and AI previsualization notes from our Mumbai floor and edit suite."
        stats={[
          { label: "DISPATCHES", value: String(counts.ALL).padStart(2, "0") },
          {
            label: "BEHIND SCENES",
            value: String(counts["BEHIND THE SCENES"]).padStart(2, "0"),
          },
          { label: "GUIDES", value: String(counts.GUIDE).padStart(2, "0") },
        ]}
        offsetSeconds={9180}
      />

      <section className="surface-paper py-16 sm:py-24">
        <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-14 px-5 sm:px-10 lg:px-14">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/18 pb-6">
            <SectionLabel label="PRODUCTION NOTES" tone="ink" />

            <div
              role="tablist"
              aria-label="Filter journal entries"
              className="flex flex-wrap gap-2"
            >
              {tabs.map((tab) => {
                const active = filter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.value)}
                    className={cn(
                      "rounded-[2px] border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] backdrop-blur-md transition-colors cursor-pointer",
                      active
                        ? "border-signal bg-signal text-white"
                        : "border-white/25 bg-white/[0.06] text-paper/85 hover:border-white/60 hover:text-paper",
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {featuredPost && (
            <motion.article
              layout
              role="button"
              tabIndex={0}
              aria-label={`Read article: ${featuredPost.title}`}
              onClick={(e) => handleOpenArticle(featuredPost, e.currentTarget)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleOpenArticle(featuredPost, e.currentTarget);
                }
              }}
              className="glass-panel group grid gap-8 rounded-[6px] p-5 sm:p-7 lg:grid-cols-12 lg:items-center cursor-pointer"
            >
              <div className="lg:col-span-7 relative overflow-hidden rounded-[4px] border border-white/18 bg-black/40">
                <span className="absolute top-4 left-4 z-10 rounded-[2px] bg-signal px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                  LATEST
                </span>
                <SmartImage
                  src={featuredPost.coverImage}
                  alt={featuredPost.title}
                  aspectRatio="16/10"
                  className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
                />
              </div>

              <div className="lg:col-span-5 flex flex-col items-start gap-5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-signal-text">
                  <span>{featuredPost.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredPost.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredPost.readTime}</span>
                </div>

                <h2 className="font-display text-4xl sm:text-5xl leading-[0.94] text-paper text-glass-shadow">
                  <span className="bg-gradient-to-r from-signal to-signal bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[length:100%_2px] group-focus-visible:bg-[length:100%_2px]">
                    {featuredPost.title}
                  </span>
                </h2>

                <p className="type-body text-paper/85">
                  {featuredPost.excerpt}
                </p>

                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-signal-text">
                  BY {featuredPost.author} — {featuredPost.authorRole}
                </span>
              </div>
            </motion.article>
          )}

          <motion.div
            layout
            className="grid grid-cols-1 gap-8 md:grid-cols-2"
          >
            <AnimatePresence mode="popLayout">
              {gridPosts.map((post) => (
                <motion.article
                  key={post.id}
                  layout
                  role="button"
                  tabIndex={0}
                  aria-label={`Read article: ${post.title}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => handleOpenArticle(post, e.currentTarget)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOpenArticle(post, e.currentTarget);
                    }
                  }}
                  className="glass-panel group flex flex-col gap-5 rounded-[6px] p-5 cursor-pointer"
                >
                  <div className="relative overflow-hidden rounded-[4px] border border-white/18 bg-black/40">
                    <SmartImage
                      src={post.coverImage}
                      alt={post.title}
                      aspectRatio="16/10"
                      className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
                    />
                  </div>

                  <div className="flex flex-col items-start gap-3">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-signal-text">
                      <span>{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h3 className="font-display text-3xl sm:text-4xl leading-[0.95] text-paper text-glass-shadow">
                      <span className="bg-gradient-to-r from-signal to-signal bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[length:100%_2px] group-focus-visible:bg-[length:100%_2px]">
                        {post.title}
                      </span>
                    </h3>

                    <p className="font-sans text-sm sm:text-base leading-relaxed text-paper/85">
                      {post.excerpt}
                    </p>

                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-signal-text">
                      BY {post.author}
                    </span>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {openArticle && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={openArticle.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenArticle(null)}
            className="fixed inset-0 z-modal flex items-center justify-center bg-black/72 p-4 sm:p-8 backdrop-blur-2xl"
          >
            <motion.article
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel-strong relative max-h-[88svh] w-full max-w-3xl overflow-y-auto rounded-[8px] p-6 sm:p-10 text-paper shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/16 pb-4">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-signal-text">
                  {openArticle.category} · {openArticle.date} ·{" "}
                  {openArticle.readTime}
                </span>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setOpenArticle(null)}
                  className="inline-flex items-center gap-1 rounded-[2px] border border-white/25 bg-white/[0.06] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-paper hover:border-signal hover:bg-signal hover:text-white cursor-pointer"
                >
                  <span>CLOSE</span>
                  <X className="size-3.5" />
                </button>
              </div>

              <h2 className="mt-6 font-display text-3xl sm:text-5xl leading-[0.94] text-paper text-glass-shadow">
                {openArticle.title}
              </h2>

              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-paper/80">
                BY {openArticle.author} · {openArticle.authorRole}
              </p>

              <div className="my-6 overflow-hidden rounded-[4px] border border-white/18">
                <SmartImage
                  src={openArticle.coverImage}
                  alt={openArticle.title}
                  aspectRatio="16/9"
                />
              </div>

              <div className="flex flex-col gap-4 font-sans text-base leading-relaxed text-paper/90">
                {openArticle.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="mt-8 border-t border-white/16 pt-6">
                <CinemaButton
                  to="/contact"
                  variant="red"
                  size="sm"
                  icon="play"
                  onClick={() => setOpenArticle(null)}
                >
                  DISCUSS A SIMILAR PRODUCTION
                </CinemaButton>
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      <ProjectorCtaSection />
    </>
  );
}
