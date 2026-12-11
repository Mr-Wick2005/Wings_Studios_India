import { sanitizeMojibake } from "@/lib/assets/manifest";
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
   Sanitizes UTF-8 mojibake and maps verified studio assets cleanly.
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

function clean(val?: string | null): string {
  if (!val) return "";
  return sanitizeMojibake(val);
}

/** Verified fallback plates for database rows originally seeded with empty URLs. */
const PROJECT_FALLBACK_COVERS: Record<string, string> = {
  lankasur: "/assets/lankasur.jpg",
  "beanies-coffee": "/assets/1.png",
  flexy: "/assets/2.png",
  "capuf-embedded": "/assets/3.png",
  mussc: "/assets/4.png",
  "neural-previs-reel": "/assets/ai-film.png",
};

const PROCESS_FALLBACK_IMAGES: Record<string, string> = {
  "01": "/assets/whoweare-section.png",
  "02": "/assets/pre-production.png",
  "03": "/assets/production.png",
  "04": "/assets/post-production.png",
  "05": "/assets/ai-film.png",
};

export function mapSiteSettingsRow(row: DbSiteSettingsRow): SiteSettings {
  const rawHref = (row.phone_href || row.phone || "").replace(/\s+/g, "");
  const isLegacyWrongNumber = /9967892939/.test(rawHref) || /99678\s*92939/.test(row.phone || "");
  const normalizedPhone = isLegacyWrongNumber ? "+91 99678 29399" : row.phone;
  const normalizedPhoneHref = isLegacyWrongNumber ? "+919967829399" : rawHref;

  return {
    studioName: clean(row.studio_name),
    shortName: clean(row.short_name),
    tagline: clean(row.tagline),
    logoUrl: row.logo_url,
    logoAlt: clean(row.logo_alt) || undefined,
    brandCardUrl: row.brand_card_url,
    brandCardAlt: clean(row.brand_card_alt) || undefined,
    ogImageUrl: row.og_image_url || undefined,
    ogImageAlt: clean(row.og_image_alt) || undefined,
    faviconUrl: row.favicon_url,
    email: row.email,
    phone: normalizedPhone,
    phoneHref: normalizedPhoneHref,
    whatsappUrl: row.whatsapp_url || "https://wa.me/919967829399",
    addressLines: (row.address_lines ?? []).map((l) => clean(l)),
    city: clean(row.city),
    googleMapsUrl: row.google_maps_url,
    availabilityBadge: clean(row.availability_badge) || undefined,
    socials: row.socials ?? {},
    copyrightText: clean(row.copyright_text),
    seoTitle: clean(row.seo_title) || undefined,
    seoDescription: clean(row.seo_description) || undefined,
  };
}

export function mapSiteContentRows(
  rows: DbSiteContentRow[],
  fallback: SiteContent,
): SiteContent {
  const merged: SiteContent = { ...fallback };
  for (const row of rows) {
    if (typeof row.value === "string") {
      merged[row.key] = clean(row.value);
    } else if (
      row.value &&
      typeof row.value === "object" &&
      "text" in row.value &&
      typeof (row.value as { text: unknown }).text === "string"
    ) {
      merged[row.key] = clean((row.value as { text: string }).text);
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
    label: clean(row.label),
    description: clean(row.description) || undefined,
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
      role: clean(String(item.role)),
      name: clean(String(item.name)),
    }));
}

export function mapProjectMediaRow(row: DbProjectMediaRow): ProjectMediaItem {
  return {
    id: row.id,
    type: row.media_type === "video" ? "video" : "image",
    url: (row.url ?? "").trim(),
    altText: clean(row.alt_text) || undefined,
    posterUrl: row.poster_url || undefined,
    posterAlt: clean(row.poster_alt) || undefined,
    caption: clean(row.caption),
    aspectRatio: normalizeMediaAspect(row.aspect_ratio),
  };
}

export function mapProjectRow(row: DbProjectRow, includeDraftMedia = false): Project {
  const allMappedMedia = [...(row.media ?? [])]
    .filter((m) => includeDraftMedia || m.status === "published")
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(mapProjectMediaRow);

  // Exclude empty test placeholder slots whenever verified media items exist
  const verifiedMedia = allMappedMedia.filter((m) => m.url.length > 0);
  const gallery = verifiedMedia.length > 0 ? verifiedMedia : allMappedMedia;

  const firstGalleryImage = verifiedMedia.find((m) => m.type === "image")?.url ?? "";
  const resolvedCover =
    (row.cover_image_url ?? "").trim() ||
    firstGalleryImage ||
    PROJECT_FALLBACK_COVERS[row.slug] ||
    "";
  const resolvedCard =
    (row.card_image_url ?? "").trim() || resolvedCover;

  const clientRaw = clean(row.client_name).replace(/\s*\(Sample[^)]*\)/gi, '').trim();

  return {
    id: row.id,
    slug: row.slug,
    title: clean(row.title),
    categoryId: row.category_id,
    categorySlug: row.category?.slug ?? "uncategorized",
    categoryLabel: clean(row.category?.label) || "Production",
    client: clientRaw,
    year: row.year,
    duration: clean(row.duration),
    aspectRatio:
      row.slug === "lankasur"
        ? "4/5"
        : row.slug === "mussc"
          ? "2.39/1"
          : normalizeProjectAspect(row.aspect_ratio),
    featured: row.is_featured,
    isConcept: row.is_concept,
    order: row.sort_order,
    isSampleNarrative: row.is_concept || clientRaw.includes("Sample"),
    coverImage: resolvedCover,
    coverImageAlt: clean(row.cover_image_alt) || undefined,
    cardImage: resolvedCard,
    cardImageAlt: clean(row.card_image_alt || row.cover_image_alt) || undefined,
    portraitImage: row.slug === "lankasur" ? "/assets/lankasur.jpg" : undefined,
    videoUrl: (row.video_url ?? "").trim() || undefined,
    overview: clean(row.summary),
    brief: clean(row.brief),
    concept: clean(row.concept),
    approach: clean(row.approach),
    outcome: clean(row.outcome) || undefined,
    deliverables: (row.deliverables ?? []).map((d) => clean(d)),
    gallery,
    credits: parseCredits(row.credits),
    seoTitle: clean(row.seo_title) || undefined,
    seoDescription: clean(row.seo_description) || undefined,
    ogImageUrl: row.og_image_url || undefined,
    ogImageAlt: clean(row.og_image_alt) || undefined,
  };
}

export function mapServiceRow(row: DbServiceRow): Service {
  return {
    id: row.id,
    slug: row.slug,
    number: row.service_number,
    title: clean(row.title),
    summary: clean(row.summary),
    description: clean(row.description),
    coverImage: (row.cover_image_url ?? "").trim(),
    coverImageAlt: clean(row.cover_image_alt) || undefined,
    deliverables: (row.deliverables ?? []).map((d) => clean(d)),
    workflowHighlights:
      row.workflow_highlights && row.workflow_highlights.length > 0
        ? row.workflow_highlights.map((w) => clean(w))
        : undefined,
    order: row.sort_order,
  };
}

export function mapProcessStepRow(row: DbProcessStepRow): ProcessStep {
  const stepNum = row.step_number;
  return {
    id: row.id,
    slug: row.slug,
    number: stepNum,
    title: clean(row.title),
    subtitle: clean(row.subtitle),
    durationBadge: clean(row.duration_badge),
    description: clean(row.description),
    deliverables: (row.deliverables ?? []).map((d) => clean(d)),
    imageUrl:
      (row.image_url ?? "").trim() || PROCESS_FALLBACK_IMAGES[stepNum] || "",
    imageAlt: clean(row.image_alt) || undefined,
    order: row.sort_order,
  };
}

export function mapTeamMemberRow(row: DbTeamMemberRow): TeamMember {
  return {
    id: row.id,
    slug: row.slug,
    name: clean(row.name).trim(),
    role: clean(row.role),
    bio: clean(row.bio) || undefined,
    photoUrl: (row.photo_url ?? "").trim(),
    photoAlt: clean(row.photo_alt) || undefined,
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
    title: clean(row.title),
    caption: clean(row.caption),
    videoUrl: (row.video_url ?? "").trim(),
    posterUrl: (row.poster_url ?? "").trim() || "/assets/whoweare-section.png",
    posterAlt: clean(row.poster_alt) || undefined,
    duration: clean(row.duration),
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
