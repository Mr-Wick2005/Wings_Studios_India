import type {
  Category,
  ProcessStep,
  Project,
  ProjectCredit,
  ProjectMediaItem,
  Service,
  Showreel,
  SiteContent,
  SiteSettings,
  SocialLinks,
  StudioPillar,
  StudioStat,
  TeamMember,
} from "@/types/content";

/* ==========================================================================
   SUPABASE DATABASE ROW INTERFACES & PURE DOMAIN MAPPERS
   ========================================================================== */

export interface DbSiteSettingsRow {
  id: number;
  studio_name: string;
  short_name: string;
  tagline: string;
  logo_url: string;
  logo_alt: string;
  brand_card_url: string;
  brand_card_alt: string;
  og_image_url: string;
  og_image_alt: string;
  favicon_url: string;
  email: string;
  phone: string;
  phone_href: string;
  whatsapp_url: string;
  address_lines: string[] | null;
  city: string;
  google_maps_url: string;
  availability_badge: string;
  socials: SocialLinks | null;
  copyright_text: string;
  seo_title: string;
  seo_description: string;
}

export interface DbSiteContentRow {
  key: string;
  value: unknown;
}

export interface DbCategoryRow {
  id: string;
  slug: string;
  label: string;
  description: string;
  sort_order: number;
  status: string;
}

export interface DbProjectMediaRow {
  id: string;
  project_id: string;
  media_type: "image" | "video";
  url: string;
  alt_text: string;
  poster_url: string;
  poster_alt: string;
  caption: string;
  aspect_ratio: string;
  sort_order: number;
  status: string;
}

export interface DbProjectRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category_id: string | null;
  cover_image_url: string;
  cover_image_alt: string;
  card_image_url: string;
  card_image_alt: string;
  video_url: string;
  year: number;
  duration: string;
  aspect_ratio: string;
  client_name: string | null;
  is_concept: boolean;
  is_featured: boolean;
  brief: string;
  concept: string;
  approach: string;
  outcome: string;
  deliverables: string[] | null;
  credits: unknown;
  seo_title: string;
  seo_description: string;
  og_image_url: string;
  og_image_alt: string;
  sort_order: number;
  status: string;
  category?: { id: string; slug: string; label: string } | null;
  media?: DbProjectMediaRow[] | null;
}

export interface DbServiceRow {
  id: string;
  slug: string;
  service_number: string;
  title: string;
  summary: string;
  description: string;
  cover_image_url: string;
  cover_image_alt: string;
  deliverables: string[] | null;
  workflow_highlights: string[] | null;
  sort_order: number;
  status: string;
}

export interface DbProcessStepRow {
  id: string;
  slug: string;
  step_number: string;
  title: string;
  subtitle: string;
  duration_badge: string;
  description: string;
  deliverables: string[] | null;
  image_url: string;
  image_alt: string;
  sort_order: number;
  status: string;
}

export interface DbTeamMemberRow {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  photo_url: string;
  photo_alt: string;
  is_founder: boolean;
  linkedin_url: string;
  imdb_url: string;
  sort_order: number;
  status: string;
}

export interface DbShowreelRow {
  id: string;
  slug: string;
  title: string;
  caption: string;
  video_url: string;
  poster_url: string;
  poster_alt: string;
  duration: string;
  year: number;
  aspect_ratio: string;
  sort_order: number;
  status: string;
}

export function mapSiteSettingsRow(row: DbSiteSettingsRow): SiteSettings {
  return {
    studioName: row.studio_name,
    shortName: row.short_name,
    tagline: row.tagline,
    logoUrl: row.logo_url,
    logoAlt: row.logo_alt || undefined,
    brandCardUrl: row.brand_card_url,
    brandCardAlt: row.brand_card_alt || undefined,
    ogImageUrl: row.og_image_url || undefined,
    ogImageAlt: row.og_image_alt || undefined,
    faviconUrl: row.favicon_url,
    email: row.email,
    phone: row.phone,
    phoneHref: row.phone_href || row.phone.replace(/\s+/g, ""),
    whatsappUrl: row.whatsapp_url || undefined,
    addressLines: row.address_lines ?? [],
    city: row.city,
    googleMapsUrl: row.google_maps_url,
    availabilityBadge: row.availability_badge || undefined,
    socials: row.socials ?? {},
    copyrightText: row.copyright_text,
    seoTitle: row.seo_title || undefined,
    seoDescription: row.seo_description || undefined,
  };
}

export function mapSiteContentRows(
  rows: DbSiteContentRow[],
  fallback: SiteContent,
): SiteContent {
  const merged: SiteContent = { ...fallback };
  for (const row of rows) {
    if (typeof row.value === "string") {
      merged[row.key] = row.value;
    } else if (
      row.value &&
      typeof row.value === "object" &&
      "text" in row.value &&
      typeof (row.value as { text: unknown }).text === "string"
    ) {
      merged[row.key] = (row.value as { text: string }).text;
    }
  }
  return merged;
}

export function extractStructuredList<T>(
  rows: DbSiteContentRow[],
  targetKey: string,
  fallback: T[],
): T[] {
  const found = rows.find((r) => r.key === targetKey);
  if (!found || !Array.isArray(found.value)) {
    return fallback;
  }
  return found.value as T[];
}

export function mapCategoryRow(row: DbCategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    label: row.label,
    description: row.description || undefined,
    order: row.sort_order,
  };
}

function normalizeProjectAspect(
  ratio: string,
): "16/9" | "2.39/1" | "4/5" {
  if (ratio === "2.39/1" || ratio === "4/5") return ratio;
  return "16/9";
}

function normalizeMediaAspect(
  ratio: string,
): "16/9" | "2.39/1" | "4/5" | "4/3" {
  if (ratio === "2.39/1" || ratio === "4/5" || ratio === "4/3") return ratio;
  return "16/9";
}

function parseCredits(raw: unknown): ProjectCredit[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is { role: unknown; name: unknown } =>
        Boolean(item) && typeof item === "object" && "role" in item && "name" in item,
    )
    .map((item) => ({
      role: String(item.role),
      name: String(item.name),
    }));
}

export function mapProjectMediaRow(row: DbProjectMediaRow): ProjectMediaItem {
  return {
    id: row.id,
    type: row.media_type === "video" ? "video" : "image",
    url: row.url ?? "",
    altText: row.alt_text || undefined,
    posterUrl: row.poster_url || undefined,
    posterAlt: row.poster_alt || undefined,
    caption: row.caption ?? "",
    aspectRatio: normalizeMediaAspect(row.aspect_ratio),
  };
}

export function mapProjectRow(row: DbProjectRow, includeDraftMedia = false): Project {
  const sortedMedia = [...(row.media ?? [])]
    .filter((m) => includeDraftMedia || m.status === "published")
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(mapProjectMediaRow);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    categoryId: row.category_id,
    categorySlug: row.category?.slug ?? "uncategorized",
    categoryLabel: row.category?.label ?? "Production",
    client: row.client_name ?? "",
    year: row.year,
    duration: row.duration,
    aspectRatio: normalizeProjectAspect(row.aspect_ratio),
    featured: row.is_featured,
    isConcept: row.is_concept,
    order: row.sort_order,
    isSampleNarrative: row.is_concept || (row.client_name ?? "").includes("Sample"),
    coverImage: row.cover_image_url ?? "",
    coverImageAlt: row.cover_image_alt || undefined,
    cardImage: row.card_image_url || row.cover_image_url || "",
    cardImageAlt: row.card_image_alt || row.cover_image_alt || undefined,
    videoUrl: row.video_url || undefined,
    overview: row.summary,
    brief: row.brief,
    concept: row.concept,
    approach: row.approach,
    outcome: row.outcome || undefined,
    deliverables: row.deliverables ?? [],
    gallery: sortedMedia,
    credits: parseCredits(row.credits),
    seoTitle: row.seo_title || undefined,
    seoDescription: row.seo_description || undefined,
    ogImageUrl: row.og_image_url || undefined,
    ogImageAlt: row.og_image_alt || undefined,
  };
}

export function mapServiceRow(row: DbServiceRow): Service {
  return {
    id: row.id,
    slug: row.slug,
    number: row.service_number,
    title: row.title,
    summary: row.summary,
    description: row.description,
    coverImage: row.cover_image_url ?? "",
    coverImageAlt: row.cover_image_alt || undefined,
    deliverables: row.deliverables ?? [],
    workflowHighlights:
      row.workflow_highlights && row.workflow_highlights.length > 0
        ? row.workflow_highlights
        : undefined,
    order: row.sort_order,
  };
}

export function mapProcessStepRow(row: DbProcessStepRow): ProcessStep {
  return {
    id: row.id,
    slug: row.slug,
    number: row.step_number,
    title: row.title,
    subtitle: row.subtitle,
    durationBadge: row.duration_badge,
    description: row.description,
    deliverables: row.deliverables ?? [],
    imageUrl: row.image_url ?? "",
    imageAlt: row.image_alt || undefined,
    order: row.sort_order,
  };
}

export function mapTeamMemberRow(row: DbTeamMemberRow): TeamMember {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    role: row.role,
    bio: row.bio || undefined,
    photoUrl: row.photo_url ?? "",
    photoAlt: row.photo_alt || undefined,
    isFounder: row.is_founder,
    order: row.sort_order,
    linkedinUrl: row.linkedin_url || undefined,
    imdbUrl: row.imdb_url || undefined,
  };
}

export function mapShowreelRow(row: DbShowreelRow): Showreel {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    caption: row.caption,
    videoUrl: row.video_url ?? "",
    posterUrl: row.poster_url ?? "",
    posterAlt: row.poster_alt || undefined,
    duration: row.duration,
    year: row.year,
    aspectRatio: row.aspect_ratio === "2.39/1" ? "2.39/1" : "16/9",
  };
}

export function sortStats(list: StudioStat[]): StudioStat[] {
  return [...list].sort((a, b) => a.order - b.order);
}

export function sortPillars(list: StudioPillar[]): StudioPillar[] {
  return [...list].sort((a, b) => a.order - b.order);
}
