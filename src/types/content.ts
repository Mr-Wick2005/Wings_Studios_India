/* ==========================================================================
   WINGS STUDIOS INDIA — CONTENT & DOMAIN TYPES
   Single contract shared across public routes, seed layer, and Supabase CMS.
   ========================================================================== */

export type ContentStatus = "draft" | "published";

export interface SocialLinks {
  instagram?: string;
  youtube?: string;
  linkedin?: string;
  facebook?: string;
  x?: string;
  vimeo?: string;
}

export interface SiteSettings {
  studioName: string;
  shortName: string;
  tagline: string;
  logoUrl: string;
  logoAlt?: string;
  brandCardUrl: string;
  brandCardAlt?: string;
  ogImageUrl?: string;
  ogImageAlt?: string;
  faviconUrl: string;
  email: string;
  phone: string;
  phoneHref: string;
  whatsappUrl?: string;
  addressLines: string[];
  city: string;
  googleMapsUrl: string;
  availabilityBadge?: string;
  socials: SocialLinks;
  copyrightText: string;
  seoTitle?: string;
  seoDescription?: string;
}

/**
 * Key/value page copy dictionary so every headline, intro, and CTA string
 * is centrally editable via /admin without changing page components.
 */
export type SiteContent = Record<string, string>;

export interface Category {
  id: string;
  slug: string;
  label: string;
  description?: string;
  order: number;
}

export interface ProjectMediaItem {
  id: string;
  type: "image" | "video";
  /** Empty string "" intentionally renders SmartImage -> MediaPlaceholder. */
  url: string;
  altText?: string;
  posterUrl?: string;
  posterAlt?: string;
  caption: string;
  aspectRatio: "16/9" | "2.39/1" | "4/5" | "4/3";
}

export interface ProjectCredit {
  role: string;
  name: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  categoryId?: string | null;
  categorySlug: string;
  categoryLabel: string;
  client: string;
  year: number;
  duration: string;
  aspectRatio: "16/9" | "2.39/1" | "4/5";
  featured: boolean;
  isConcept?: boolean;
  order: number;
  isSampleNarrative?: boolean;
  /** Master detail cover image. Empty string renders MediaPlaceholder. */
  coverImage: string;
  coverImageAlt?: string;
  /** Optional distinct card thumbnail (defaults to coverImage). */
  cardImage?: string;
  cardImageAlt?: string;
  /** Optional vertical key art for featured asymmetric grids. */
  portraitImage?: string;
  /** Optional case-study video URL. */
  videoUrl?: string;
  /** Concise executive summary / logline (maps to projects.summary). */
  overview: string;
  /** Client challenge and production brief. */
  brief: string;
  /** Creative and directorial concept. */
  concept: string;
  /** On-set, VFX, colour, and AI-assisted production approach. */
  approach: string;
  /** Delivered result / impact (maps to projects.outcome). */
  outcome?: string;
  /** Final outputs delivered. */
  deliverables: string[];
  /** Case study frames, BTS stills, or video clips. */
  gallery: ProjectMediaItem[];
  /** Production crew and department credits. */
  credits: ProjectCredit[];
  seoTitle?: string;
  seoDescription?: string;
  ogImageUrl?: string;
  ogImageAlt?: string;
}

export interface AdjacentProjectSummary {
  slug: string;
  title: string;
  categoryLabel: string;
  coverImage: string;
}

export interface ProjectDetailPayload {
  project: Project;
  previous: AdjacentProjectSummary | null;
  next: AdjacentProjectSummary | null;
}

export interface Service {
  id: string;
  slug: string;
  number: string;
  title: string;
  summary: string;
  description: string;
  coverImage: string;
  coverImageAlt?: string;
  deliverables: string[];
  workflowHighlights?: string[];
  order: number;
}

export interface TeamMember {
  id: string;
  slug?: string;
  name: string;
  role: string;
  bio?: string;
  photoUrl: string;
  photoAlt?: string;
  isFounder: boolean;
  order: number;
  linkedinUrl?: string;
  imdbUrl?: string;
}

export interface ProcessStep {
  id: string;
  slug?: string;
  number: string;
  title: string;
  subtitle: string;
  durationBadge: string;
  description: string;
  deliverables: string[];
  imageUrl?: string;
  imageAlt?: string;
  order: number;
}

export interface Showreel {
  id: string;
  slug?: string;
  title: string;
  caption: string;
  videoUrl: string;
  posterUrl: string;
  posterAlt?: string;
  duration: string;
  year: number;
  aspectRatio: "16/9" | "2.39/1";
}

export interface StudioStat {
  id: string;
  value: string;
  label: string;
  order: number;
}

export interface StudioPillar {
  id: string;
  title: string;
  description: string;
  order: number;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  projectType: string;
  budgetRange?: string;
  timeline?: string;
  message: string;
  createdAt: string;
}

export type CreateEnquiryInput = Omit<Enquiry, "id" | "createdAt">;
