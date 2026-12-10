import emailjs from "@emailjs/browser";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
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
  extractStructuredList,
  mapCategoryRow,
  mapProcessStepRow,
  mapProjectRow,
  mapServiceRow,
  mapShowreelRow,
  mapSiteContentRows,
  mapSiteSettingsRow,
  mapTeamMemberRow,
  sortPillars,
  sortStats,
  type DbCategoryRow,
  type DbProcessStepRow,
  type DbProjectRow,
  type DbServiceRow,
  type DbShowreelRow,
  type DbSiteContentRow,
  type DbSiteSettingsRow,
  type DbTeamMemberRow,
} from "./mappers";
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
   Reads live from Supabase when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
   are configured in .env.local; automatically falls back to seed.ts when
   keys are missing so the application always runs cleanly out of the box.
   ========================================================================== */

export { isSupabaseConfigured };

export interface GetProjectsOptions {
  categorySlug?: string;
  featuredOnly?: boolean;
  /** Used by UI state verification to exercise error recovery. */
  simulateError?: boolean;
  /** Slight async delay in ms for local seed fallback transitions. */
  delayMs?: number;
}

const localEnquiriesFallbackBuffer: Enquiry[] = [];

function wait(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!supabase) {
    return { ...SEED_SITE_SETTINGS, socials: { ...SEED_SITE_SETTINGS.socials } };
  }

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    return { ...SEED_SITE_SETTINGS, socials: { ...SEED_SITE_SETTINGS.socials } };
  }

  return mapSiteSettingsRow(data as DbSiteSettingsRow);
}

export async function getSiteContent(): Promise<SiteContent> {
  if (!supabase) {
    return { ...SEED_SITE_CONTENT };
  }

  const { data, error } = await supabase
    .from("site_content")
    .select("key, value");

  if (error || !data || data.length === 0) {
    return { ...SEED_SITE_CONTENT };
  }

  return mapSiteContentRows(data as DbSiteContentRow[], SEED_SITE_CONTENT);
}

export async function getStudioStats(): Promise<StudioStat[]> {
  if (!supabase) {
    return sortStats(SEED_STATS);
  }

  const { data, error } = await supabase
    .from("site_content")
    .select("key, value")
    .eq("key", "studio.stats");

  if (error || !data || data.length === 0) {
    return sortStats(SEED_STATS);
  }

  return sortStats(
    extractStructuredList<StudioStat>(
      data as DbSiteContentRow[],
      "studio.stats",
      SEED_STATS,
    ),
  );
}

export async function getStudioPillars(): Promise<StudioPillar[]> {
  if (!supabase) {
    return sortPillars(SEED_PILLARS);
  }

  const { data, error } = await supabase
    .from("site_content")
    .select("key, value")
    .eq("key", "studio.pillars");

  if (error || !data || data.length === 0) {
    return sortPillars(SEED_PILLARS);
  }

  return sortPillars(
    extractStructuredList<StudioPillar>(
      data as DbSiteContentRow[],
      "studio.pillars",
      SEED_PILLARS,
    ),
  );
}

export async function getShowreel(): Promise<Showreel | null> {
  if (!supabase) {
    return SEED_SHOWREEL ? { ...SEED_SHOWREEL } : null;
  }

  const { data, error } = await supabase
    .from("showreel")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    return SEED_SHOWREEL ? { ...SEED_SHOWREEL } : null;
  }

  return data ? mapShowreelRow(data as DbShowreelRow) : null;
}

export async function getCategories(): Promise<Category[]> {
  if (!supabase) {
    return [...SEED_CATEGORIES].sort((a, b) => a.order - b.order);
  }

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true });

  if (error || !data) {
    return [...SEED_CATEGORIES].sort((a, b) => a.order - b.order);
  }

  return (data as DbCategoryRow[]).map(mapCategoryRow);
}

export async function getProjects(
  options: GetProjectsOptions = {},
): Promise<Project[]> {
  const {
    categorySlug,
    featuredOnly = false,
    simulateError = false,
    delayMs = 120,
  } = options;

  if (simulateError) {
    await wait(delayMs);
    throw new Error(
      "Unable to load projects right now. Check your connection and try again.",
    );
  }

  if (!supabase) {
    await wait(delayMs);
    let list = [...SEED_PROJECTS].sort((a, b) => a.order - b.order);
    if (featuredOnly) {
      list = list.filter((p) => p.featured);
    }
    if (categorySlug && categorySlug !== "all") {
      list = list.filter((p) => p.categorySlug === categorySlug);
    }
    return list;
  }

  let query = supabase
    .from("projects")
    .select(
      "*, category:categories(id, slug, label), media:project_media(*)",
    )
    .eq("status", "published")
    .order("sort_order", { ascending: true });

  if (featuredOnly) {
    query = query.eq("is_featured", true);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(
      "Unable to load productions from the database. Please try again shortly.",
    );
  }

  let mapped = ((data ?? []) as DbProjectRow[]).map(mapProjectRow);

  if (categorySlug && categorySlug !== "all") {
    mapped = mapped.filter((p) => p.categorySlug === categorySlug);
  }

  return mapped;
}

export async function getFeaturedProjects(): Promise<Project[]> {
  return getProjects({ featuredOnly: true, delayMs: 0 });
}

export async function getProjectBySlug(
  slug: string,
): Promise<ProjectDetailPayload | null> {
  const ordered = supabase
    ? await getProjects({ delayMs: 0 })
    : [...SEED_PROJECTS].sort((a, b) => a.order - b.order);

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
          coverImage: prevProject.cardImage || prevProject.coverImage,
        }
      : null,
    next: nextProject
      ? {
          slug: nextProject.slug,
          title: nextProject.title,
          categoryLabel: nextProject.categoryLabel,
          coverImage: nextProject.cardImage || nextProject.coverImage,
        }
      : null,
  };
}

export async function getServices(): Promise<Service[]> {
  if (!supabase) {
    return [...SEED_SERVICES].sort((a, b) => a.order - b.order);
  }

  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true });

  if (error || !data) {
    return [...SEED_SERVICES].sort((a, b) => a.order - b.order);
  }

  return (data as DbServiceRow[]).map(mapServiceRow);
}

export async function getProcessSteps(): Promise<ProcessStep[]> {
  if (!supabase) {
    return [...SEED_PROCESS_STEPS].sort((a, b) => a.order - b.order);
  }

  const { data, error } = await supabase
    .from("process_steps")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true });

  if (error || !data) {
    return [...SEED_PROCESS_STEPS].sort((a, b) => a.order - b.order);
  }

  return (data as DbProcessStepRow[]).map(mapProcessStepRow);
}

export async function getTeamMembers(): Promise<{
  founder: TeamMember | null;
  members: TeamMember[];
}> {
  if (!supabase) {
    const ordered = [...SEED_TEAM_MEMBERS].sort((a, b) => a.order - b.order);
    return {
      founder: ordered.find((m) => m.isFounder) ?? null,
      members: ordered.filter((m) => !m.isFounder),
    };
  }

  const { data, error } = await supabase
    .from("team_members")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true });

  if (error || !data) {
    const ordered = [...SEED_TEAM_MEMBERS].sort((a, b) => a.order - b.order);
    return {
      founder: ordered.find((m) => m.isFounder) ?? null,
      members: ordered.filter((m) => !m.isFounder),
    };
  }

  const mapped = (data as DbTeamMemberRow[]).map(mapTeamMemberRow);
  return {
    founder: mapped.find((m) => m.isFounder) ?? null,
    members: mapped.filter((m) => !m.isFounder),
  };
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

  const phone = input.phone?.trim() || undefined;
  const company = input.company?.trim() || undefined;
  const budgetRange = input.budgetRange || undefined;
  const timeline = input.timeline || undefined;

  if (supabase) {
    // IMPORTANT: Do NOT chain .select() here — public anon RLS allows INSERT
    // only on `enquiries` and strictly denies public SELECT.
    const { error } = await supabase.from("enquiries").insert({
      name,
      email,
      phone: phone ?? null,
      company: company ?? null,
      project_type: input.projectType,
      budget_range: budgetRange ?? null,
      timeline: timeline ?? null,
      message,
    });

    if (error) {
      throw new Error(
        "Could not record your production brief right now. Please try again or email us directly.",
      );
    }
  } else {
    await wait(280);
  }

  // Optional client-side EmailJS notification bridge if configured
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
        phone: phone ?? "",
        company: company ?? "",
        project_type: input.projectType,
        budget_range: budgetRange ?? "",
        timeline: timeline ?? "",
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
    phone,
    company,
    projectType: input.projectType,
    budgetRange,
    timeline,
    message,
    createdAt: new Date().toISOString(),
  };

  if (!supabase) {
    localEnquiriesFallbackBuffer.push(record);
  }

  return record;
}
