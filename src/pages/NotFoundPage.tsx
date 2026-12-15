import { useEffect } from "react";
import { STUDIO } from "@/content";
import { CinemaButton, SectionLabel } from "@/components/cinema";

export default function NotFoundPage() {
  useEffect(() => {
    document.title = `404 — ${STUDIO.studioName}`;
  }, []);

  return (
    <section className="surface-ink flex min-h-[82svh] items-center justify-center px-5 py-32 text-center">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-6">
        <SectionLabel label="SLATE // 404" tone="ink" />
        <h1 className="type-display-hero text-paper">
          LEFT IN THE <span className="text-signal">EDIT</span> SUITE.
        </h1>
        <p className="type-body max-w-md text-paper/80">
          The scene you requested does not exist or has moved to a different
          reel.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-2">
          <CinemaButton to="/" variant="red" size="md" icon="play">
            RETURN TO HOME
          </CinemaButton>
          <CinemaButton to="/work" variant="ghost-dark" size="md" icon="arrow">
            EXPLORE FILMS
          </CinemaButton>
        </div>
      </div>
    </section>
  );
}
