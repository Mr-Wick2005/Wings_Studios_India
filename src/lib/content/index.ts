import emailjs from "@emailjs/browser";
import type {
  Category,
  CreateEnquiryInput,
  Enquiry,
  ProcessStep,
  Project,
  ProjectDetailPayload,
  Service,
  Showreel,
  SiteContent,
  SiteSettings,
  StudioPillar,
  StudioStat,
  TeamMember,
} from "@/types/content";
import {
  SEED_CATEGORIES,
  SEED_PILLARS,
  SEED_PROCESS_STEPS,
  SEED_PROJECTS,
  SEED_SERVICES,
  SEED_SHOWREEL,
  SEED_SITE_CONTENT,
  SEED_SITE_SETTINGS,
  SEED_STATS,
  SEED_TEAM_MEMBERS,
} from "./seed";

/* ==========================================================================
   WINGS STUDIOS INDIA — CONTENT DATA ACCESS LAYER
   IMPORTANT: All pages and UI components must read/write ONLY through this
   module. Swapping from seed.ts to Supabase later touches only this folder.
   ========================================================================== */

export interface GetProjectsOptions {
  categorySlug?: string;
  featuredOnly?: boolean;
  /** Used by UI state tests / dev verification to exercise error recovery. */
  simulateError?: boolean;
  /** Slight async delay in ms to exercise real loading transitions cleanly. */
  delayMs?: number;
}

const submittedEnquiriesBuffer: Enquiry[] = [];

function wait(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return { ...SEED_SITE_SETTINGS, socials: { ...SEED_SITE_SETTINGS.socials } };
}

export async function getSiteContent(): Promise<SiteContent> {
  return { ...SEED_SITE_CONTENT };
}

export async function getShowreel(): Promise<Showreel | null> {
  return SEED_SHOWREEL ? { ...SEED_SHOWREEL } : null;
}

export async function getStudioStats(): Promise<StudioStat[]> {
  return [...SEED_STATS].sort((a, b) => a.order - b.order);
}

export async function getStudioPillars(): Promise<StudioPillar[]> {
  return [...SEED_PILLARS].sort((a, b) => a.order - b.order);
}

export async function getCategories(): Promise<Category[]> {
  return [...SEED_CATEGORIES].sort((a, b) => a.order - b.order);
}

export async function getProjects(
  options: GetProjectsOptions = {},
): Promise<Project[]> {
  const {
    categorySlug,
    featuredOnly = false,
    simulateError = false,
    delayMs = 140,
  } = options;

  await wait(delayMs);

  if (simulateError) {
    throw new Error(
      "Unable to load projects right now. Check your connection and try again.",
    );
  }

  let list = [...SEED_PROJECTS].sort((a, b) => a.order - b.order);

  if (featuredOnly) {
    list = list.filter((p) => p.featured);
  }

  if (categorySlug && categorySlug !== "all") {
    list = list.filter((p) => p.categorySlug === categorySlug);
  }

  return list;
}

export async function getFeaturedProjects(): Promise<Project[]> {
  return getProjects({ featuredOnly: true, delayMs: 0 });
}

export async function getProjectBySlug(
  slug: string,
): Promise<ProjectDetailPayload | null> {
  const ordered = [...SEED_PROJECTS].sort((a, b) => a.order - b.order);
  const index = ordered.findIndex((p) => p.slug === slug);

  if (index === -1) {
    return null;
  }

  const project = ordered[index];
  const prevProject = index > 0 ? ordered[index - 1] : null;
  const nextProject = index < ordered.length - 1 ? ordered[index + 1] : null;

  return {
    project,
    previous: prevProject
      ? {
          slug: prevProject.slug,
          title: prevProject.title,
          categoryLabel: prevProject.categoryLabel,
          coverImage: prevProject.coverImage,
        }
      : null,
    next: nextProject
      ? {
          slug: nextProject.slug,
          title: nextProject.title,
          categoryLabel: nextProject.categoryLabel,
          coverImage: nextProject.coverImage,
        }
      : null,
  };
}

export async function getServices(): Promise<Service[]> {
  return [...SEED_SERVICES].sort((a, b) => a.order - b.order);
}

export async function getProcessSteps(): Promise<ProcessStep[]> {
  return [...SEED_PROCESS_STEPS].sort((a, b) => a.order - b.order);
}

export async function getTeamMembers(): Promise<{
  founder: TeamMember | null;
  members: TeamMember[];
}> {
  const ordered = [...SEED_TEAM_MEMBERS].sort((a, b) => a.order - b.order);
  const founder = ordered.find((m) => m.isFounder) ?? null;
  const members = ordered.filter((m) => !m.isFounder);
  return { founder, members };
}

export async function submitEnquiry(
  input: CreateEnquiryInput,
): Promise<Enquiry> {
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (!name || !email || !message) {
    throw new Error("Please complete your name, email, and project brief.");
  }

  await wait(320);

  // Forward via EmailJS when environment keys are configured; otherwise store cleanly in local seed buffer
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (serviceId && templateId && publicKey) {
    await emailjs.send(
      serviceId,
      templateId,
      {
        from_name: name,
        from_email: email,
        phone: input.phone ?? "",
        company: input.company ?? "",
        project_type: input.projectType,
        budget_range: input.budgetRange ?? "",
        timeline: input.timeline ?? "",
        message,
        to_email: SEED_SITE_SETTINGS.email,
      },
      publicKey,
    );
  }

  const record: Enquiry = {
    id: `enq-${Date.now()}`,
    name,
    email,
    phone: input.phone?.trim() || undefined,
    company: input.company?.trim() || undefined,
    projectType: input.projectType,
    budgetRange: input.budgetRange || undefined,
    timeline: input.timeline || undefined,
    message,
    createdAt: new Date().toISOString(),
  };

  submittedEnquiriesBuffer.push(record);
  return record;
}
