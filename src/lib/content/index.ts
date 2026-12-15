import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/lazyClient";
import type {
  Category,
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

export { isSupabaseConfigured };
export {
  ContactApiError,
  submitContactBrief,
  type ContactSubmissionSuccess,
} from "@/lib/contactClient";

export interface GetProjectsOptions {
  categorySlug?: string;
  featuredOnly?: boolean;
  simulateError?: boolean;
  delayMs?: number;
}

function wait(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isPreviewQueryRequested(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return params.get("preview") === "1";
}

export async function isCurrentSessionAdmin(): Promise<boolean> {
  const supabase = await getSupabaseClient();
  if (!supabase) return false;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.user) return false;

  const { data, error } = await supabase.rpc("is_admin");
  if (error) return false;
  return Boolean(data);
}

async function shouldIncludeDrafts(): Promise<boolean> {
  if (!isPreviewQueryRequested()) return false;
  return isCurrentSessionAdmin();
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    return {
      ...SEED_SITE_SETTINGS,
      socials: { ...SEED_SITE_SETTINGS.socials },
    };
  }

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    return {
      ...SEED_SITE_SETTINGS,
      socials: { ...SEED_SITE_SETTINGS.socials },
    };
  }

  return mapSiteSettingsRow(data as DbSiteSettingsRow);
}

export async function getSiteContent(): Promise<SiteContent> {
  const supabase = await getSupabaseClient();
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

/**
 * Always returns verified studio metrics grounded in founder experience,
 * active studio units, and Mumbai operations — filtering out legacy unverified
 * vanity counters (`50+`, `30+`, `2020`) if still stored in `site_content`.
 */
export async function getStudioStats(): Promise<StudioStat[]> {
  const supabase = await getSupabaseClient();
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

  const raw = extractStructuredList<StudioStat>(
    data as DbSiteContentRow[],
    "studio.stats",
    SEED_STATS,
  );

  const hasLegacyUnverifiedCounters = raw.some(
    (s) => s.value === "50+" || s.value === "30+" || s.value === "2020",
  );
  if (hasLegacyUnverifiedCounters) {
    return sortStats(SEED_STATS);
  }

  return sortStats(raw);
}

export async function getStudioPillars(): Promise<StudioPillar[]> {
  const supabase = await getSupabaseClient();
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

  const extracted = extractStructuredList<StudioPillar>(
    data as DbSiteContentRow[],
    "studio.pillars",
    SEED_PILLARS,
  );

  if (extracted.length < SEED_PILLARS.length) {
    return sortPillars(SEED_PILLARS);
  }

  return sortPillars(extracted);
}

export async function getShowreel(): Promise<Showreel | null> {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    return SEED_SHOWREEL ? { ...SEED_SHOWREEL } : null;
  }

  const includeDrafts = await shouldIncludeDrafts();
  let query = supabase
    .from("showreel")
    .select("*")
    .order("sort_order", { ascending: true })
    .limit(1);

  if (!includeDrafts) {
    query = query.eq("status", "published");
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    return SEED_SHOWREEL ? { ...SEED_SHOWREEL } : null;
  }

  return data ? mapShowreelRow(data as DbShowreelRow) : null;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    return [...SEED_CATEGORIES].sort((a, b) => a.order - b.order);
  }

  const includeDrafts = await shouldIncludeDrafts();
  let query = supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (!includeDrafts) {
    query = query.eq("status", "published");
  }

  const { data, error } = await query;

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
    delayMs = 80,
  } = options;

  if (simulateError) {
    await wait(delayMs);
    throw new Error(
      "Unable to load projects right now. Check your connection and try again.",
    );
  }

  const supabase = await getSupabaseClient();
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

  const includeDrafts = await shouldIncludeDrafts();

  let query = supabase
    .from("projects")
    .select("*, category:categories(id, slug, label), media:project_media(*)")
    .order("sort_order", { ascending: true });

  if (!includeDrafts) {
    query = query.eq("status", "published");
  }

  if (featuredOnly) {
    query = query.eq("is_featured", true);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(
      "Unable to load productions from the database. Please try again shortly.",
    );
  }

  let mapped = ((data ?? []) as DbProjectRow[]).map((row) =>
    mapProjectRow(row, includeDrafts),
  );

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
  const ordered = isSupabaseConfigured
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
  const supabase = await getSupabaseClient();
  if (!supabase) {
    return [...SEED_SERVICES].sort((a, b) => a.order - b.order);
  }

  const includeDrafts = await shouldIncludeDrafts();
  let query = supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true });

  if (!includeDrafts) {
    query = query.eq("status", "published");
  }

  const { data, error } = await query;

  if (error || !data) {
    return [...SEED_SERVICES].sort((a, b) => a.order - b.order);
  }

  return (data as DbServiceRow[]).map(mapServiceRow);
}

export async function getProcessSteps(): Promise<ProcessStep[]> {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    return [...SEED_PROCESS_STEPS].sort((a, b) => a.order - b.order);
  }

  const includeDrafts = await shouldIncludeDrafts();
  let query = supabase
    .from("process_steps")
    .select("*")
    .order("sort_order", { ascending: true });

  if (!includeDrafts) {
    query = query.eq("status", "published");
  }

  const { data, error } = await query;

  if (error || !data) {
    return [...SEED_PROCESS_STEPS].sort((a, b) => a.order - b.order);
  }

  return (data as DbProcessStepRow[]).map(mapProcessStepRow);
}

export async function getTeamMembers(): Promise<{
  founder: TeamMember | null;
  members: TeamMember[];
}> {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    const ordered = [...SEED_TEAM_MEMBERS].sort((a, b) => a.order - b.order);
    return {
      founder: ordered.find((m) => m.isFounder) ?? null,
      members: ordered.filter((m) => !m.isFounder),
    };
  }

  const includeDrafts = await shouldIncludeDrafts();
  let query = supabase
    .from("team_members")
    .select("*")
    .order("sort_order", { ascending: true });

  if (!includeDrafts) {
    query = query.eq("status", "published");
  }

  const { data, error } = await query;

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
