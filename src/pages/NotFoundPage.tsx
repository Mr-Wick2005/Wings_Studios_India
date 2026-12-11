import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { getFeaturedProjects } from "@/lib/content";
import type { Project } from "@/types/content";
import { useSiteContext } from "@/components/layout/PublicLayout";
import { ProjectCard } from "@/components/blocks/ProjectCard";
import { Button, Container, Heading, Section, Tag } from "@/components/ui";

export default function NotFoundPage() {
  const { settings, content } = useSiteContext();
  const [suggested, setSuggested] = useState<Project[]>([]);

  useEffect(() => {
    document.title = `404 Not Found — ${settings.studioName}`;
    getFeaturedProjects().then((rows) => setSuggested(rows.slice(0, 2)));
  }, [settings.studioName]);

  return (
    <>
      <Section spacing="lg" tone="gradient" divider="bottom" grain>
        <Container size="narrow" className="flex flex-col items-center text-center gap-6">
          <Tag variant="gold" mono>
            {content["notFound.code"] || "ERR // 00:04:04:00"}
          </Tag>
          <Heading
            as="h1"
            size="display-xl"
            align="center"
            lead={
              content["notFound.subcopy"] ||
              "The page you requested could not be found."
            }
          >
            {content["notFound.headline"] || "Out of Frame"}
          </Heading>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Button variant="primary" size="lg" magnetic asChild>
              <Link to="/">
                <ArrowLeft />
                Return to Home
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/work">
                Browse Selected Work
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </Container>
      </Section>

      {suggested.length > 0 && (
        <Section spacing="md" tone="obsidian">
          <Container className="flex flex-col gap-8">
            <Heading eyebrow="Continue Exploring" size="h2">
              Featured Productions
            </Heading>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {suggested.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </Container>
        </Section>
      )}
    </>
  );
}
