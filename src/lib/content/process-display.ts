import type { ProcessStep } from "@/types/content";

/**
 * Keeps the five-stage CMS model intact while presenting the six-stage public
 * workflow requested by the studio. Creative development and production
 * planning remain traceable to the same source stage.
 */
export function getDisplayProcessSteps(steps: ProcessStep[]): ProcessStep[] {
  const ordered = [...steps].sort((a, b) => a.order - b.order);

  if (ordered.length !== 5) return ordered;

  return [
    {
      ...ordered[0],
      number: "01",
      title: "Brief & Discovery",
      order: 1,
    },
    {
      ...ordered[1],
      id: `${ordered[1].id}-creative`,
      number: "02",
      title: "Creative Development",
      subtitle: "Building the narrative and visual language",
      description:
        "Concept, treatment, narrative approach, and visual language are aligned before detailed production planning begins.",
      deliverables: ordered[1].deliverables.slice(0, 2),
      durationBadge: "Stage 02 · Creative Lock",
      order: 2,
    },
    {
      ...ordered[1],
      id: `${ordered[1].id}-preproduction`,
      number: "03",
      title: "Pre-Production",
      deliverables: ordered[1].deliverables.slice(1),
      durationBadge: "Stage 03 · Production Ready",
      order: 3,
    },
    {
      ...ordered[2],
      number: "04",
      title: "Production",
      durationBadge: "Stage 04 · Production",
      order: 4,
    },
    {
      ...ordered[3],
      number: "05",
      title: "Post-Production",
      durationBadge: "Stage 05 · Post Suite",
      order: 5,
    },
    {
      ...ordered[4],
      number: "06",
      title: "Final Master Delivery",
      durationBadge: "Stage 06 · Master QC",
      order: 6,
    },
  ];
}
