import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import type { Project } from "@/types/content";
import { SmartImage } from "@/components/ui";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  aspectRatio?: "16/9" | "4/5" | "2.39/1" | "native";
  index?: number;
  priority?: boolean;
  className?: string;
}

export function ProjectCard({
  project,
  aspectRatio = "native",
  index,
  priority = false,
  className,
}: ProjectCardProps) {
  const imageSrc =
    aspectRatio === "4/5" && project.portraitImage
      ? project.portraitImage
      : project.cardImage || project.coverImage;

  const imageAlt =
    project.cardImageAlt ||
    project.coverImageAlt ||
    `${project.title} — ${project.categoryLabel}`;

  return (
    <article className={cn("group flex flex-col", className)}>
      <Link
        to={`/work/${project.slug}`}
        data-cursor="project"
        data-cursor-label="View"
        className="flex flex-col gap-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div
          className="film-frame relative overflow-hidden border border-border bg-surface-1"
        >
          <SmartImage
            src={imageSrc}
            alt={imageAlt}
            aspectRatio={aspectRatio}
            priority={priority}
            placeholderLabel="Archive plate reserved"
            className="transition-transform duration-editorial ease-cinematic group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-transparent opacity-60 transition-opacity duration-ui group-hover:opacity-25" />

          {project.duration && (
            <span className="pointer-events-none absolute bottom-3 left-3 border border-border bg-obsidian/85 px-2.5 py-1 font-mono text-xs tracking-[0.16em] text-ink-secondary uppercase backdrop-blur-xs">
              {project.duration}
            </span>
          )}
        </div>

        {/* Unboxed Editorial Campaign Metadata */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4 font-mono text-xs tracking-[0.15em] text-ink-muted uppercase">
            <span>
              {typeof index === "number"
                ? `${String(index + 1).padStart(2, "0")} // `
                : ""}
              <span className="text-primary">{project.categoryLabel}</span>
            </span>
            <span>{project.year}</span>
          </div>

          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground transition-colors duration-micro group-hover:text-primary">
              {project.title}
            </h3>
            <span className="inline-flex shrink-0 items-center gap-1 font-sans text-xs font-medium text-ink-secondary transition-colors group-hover:text-primary">
              <span>Inspect</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-micro group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </span>
          </div>

          {project.overview && (
            <p className="max-w-[58ch] font-sans text-sm sm:text-base leading-relaxed text-ink-secondary">
              {project.overview}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
