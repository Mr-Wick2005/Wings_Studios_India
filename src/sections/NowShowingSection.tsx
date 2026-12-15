import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import type { FilmSlate } from "@/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import {
  CinemaButton,
  CinemaHeadline,
  FilmNegativeStrip,
  SectionLabel,
} from "@/components/cinema";
import { cn } from "@/lib/utils";

/**
 * "Now Showing" — Framer Film Negative Horizontal Gallery Showcase
 * Reads live published projects (Lankasur, Beanies Coffee, Flexy, Mussc, Capuf-Embedded, AI Previs)
 * over a transparent frosted glass slide.
 */
export function NowShowingSection() {
  const { cms } = useSiteContext();
  const films = cms.films;
  const navigate = useNavigate();

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stepSignal, setStepSignal] = useState({ seq: 0, delta: 0 });

  const safeIndex = films.length > 0 ? activeIndex % films.length : 0;
  const activeFilm = films[safeIndex] ?? films[0];

  const handleStep = useCallback(
    (delta: number) => {
      if (films.length === 0) return;
      setActiveIndex((prev) => (prev + delta + films.length) % films.length);
      setStepSignal((prev) => ({ seq: prev.seq + 1, delta }));
    },
    [films.length],
  );

  const handleOpenFilm = useCallback(
    (film: FilmSlate) => {
      navigate(`/work/${film.slug}`);
    },
    [navigate],
  );

  if (!activeFilm) return null;

  return (
    <section
      id="now-showing"
      aria-label="Now Showing Selected Films"
      className="surface-ink scroll-mt-20 relative flex min-h-[92svh] flex-col justify-between overflow-hidden py-16 sm:py-20 lg:py-24"
    >
      {/* Top Header Bar */}
      <div className="mx-auto grid w-full max-w-[96rem] grid-cols-1 items-center gap-4 px-5 sm:px-10 md:grid-cols-3 lg:px-14">
        <div className="flex items-center gap-3">
          <SectionLabel label="SELECTED WORK" tone="ink" />
          <span className="hidden xl:inline-block font-mono text-[10px] uppercase tracking-[0.14em] text-paper/65">
            35MM FILM NEGATIVE
          </span>
        </div>

        <div className="md:text-center">
          <CinemaHeadline
            as="h2"
            size="lg"
            prefix="NOW "
            accent="SHOWING"
            className="text-paper"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 md:justify-end">
          {/* Interactive Reel Transport Controls */}
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous film frame"
              className="glass-chip inline-flex size-8 items-center justify-center rounded-[2px] text-paper/85 transition-colors hover:border-paper/60 hover:text-paper cursor-pointer"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Resume film strip roll" : "Pause film strip roll"}
              aria-pressed={paused}
              className="glass-chip inline-flex size-8 items-center justify-center rounded-[2px] text-paper/85 transition-colors hover:border-paper/60 hover:text-paper cursor-pointer"
            >
              {paused ? (
                <Play className="size-3.5" />
              ) : (
                <Pause className="size-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next film frame"
              className="glass-chip inline-flex size-8 items-center justify-center rounded-[2px] text-paper/85 transition-colors hover:border-paper/60 hover:text-paper cursor-pointer"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <Link
            to="/work"
            className="glass-chip inline-flex items-center gap-2 rounded-[2px] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/90 transition-colors hover:border-signal/70 hover:text-signal-text"
          >
            <span>ALL FILMS ({String(films.length).padStart(2, "0")})</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Edge-to-Edge Framer Film Negative Horizontal Scroll Strip */}
      <div className="relative my-8 sm:my-10 w-full">
        <FilmNegativeStrip
          films={films}
          activeIndex={safeIndex}
          onActiveChange={setActiveIndex}
          onOpenFilm={handleOpenFilm}
          paused={paused}
          stepSignal={stepSignal}
        />

        <div className="mx-auto mt-3 flex w-full max-w-[96rem] flex-wrap items-center justify-between gap-3 px-5 sm:px-10 lg:px-14 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/70">
          <span>HOVER TO INSPECT · DRAG OR SWIPE REEL ⇄ · CLICK ACTIVE FRAME TO OPEN</span>
          <div
            role="tablist"
            aria-label="Jump to project"
            className="flex flex-wrap items-center gap-1.5"
          >
            {films.map((film, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={film.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "rounded-[2px] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer",
                    isSelected
                      ? "bg-signal text-white"
                      : "bg-white/[0.06] text-paper/75 hover:bg-white/[0.14] hover:text-paper",
                  )}
                >
                  {film.indexLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Film Readout (Frosted Liquid-Glass Bar) */}
      <div className="mx-auto w-full max-w-[96rem] px-5 sm:px-10 lg:px-14">
        <div className="glass-panel grid gap-6 rounded-[6px] p-6 sm:p-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8 flex flex-col gap-3" aria-live="polite">
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em]">
              <span className="text-signal-text font-medium tabular-nums">
                {activeFilm.indexLabel} /{" "}
                {String(films.length).padStart(2, "0")}
              </span>
              <span aria-hidden="true" className="text-paper/55">
                ·
              </span>
              <span className="text-paper/85">
                {activeFilm.formatTag} · {activeFilm.director} ·{" "}
                {activeFilm.year}
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-paper/45">
                ·
              </span>
              <span className="hidden sm:inline text-film-amber">
                {activeFilm.cameraSpec}
              </span>
            </div>

            <div className="overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.h3
                  key={activeFilm.id}
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-[clamp(2.4rem,5.4vw,5rem)] leading-[0.9] text-paper text-glass-shadow"
                >
                  {activeFilm.title.toUpperCase()}
                </motion.h3>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={`${activeFilm.id}-syn`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
                className="type-body max-w-[56ch] text-paper/85"
              >
                {activeFilm.synopsis}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-4">
            <CinemaButton
              to={`/work/${activeFilm.slug}`}
              variant="red"
              size="lg"
              icon="play"
            >
              WATCH THE FILM
            </CinemaButton>
          </div>
        </div>
      </div>
    </section>
  );
}
