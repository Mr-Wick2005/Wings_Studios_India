/* ==========================================================================
   WINGS STUDIOS INDIA — CENTRALIZED VERIFIED ASSET MANIFEST
   Every local image & video in `public/assets/` audited for:
     - Exact filename & case-insensitive path resolution
     - Ultra-compact AVIF derivative (`public/assets/avif/*.avif`)
     - High-efficiency WebP derivative (`public/assets/webp/*.webp`)
     - Intrinsic pixel width & height (prevents Cumulative Layout Shift)
     - Native aspect ratio & art-directed focal object-position
   ========================================================================== */

export interface VerifiedImageAsset {
  /** Canonical fallback path in `public/assets/` (original file untouched). */
  fallbackSrc: string;
  /** Next-gen AVIF derivative in `public/assets/avif/`. */
  avifSrc: string;
  /** High-efficiency WebP derivative in `public/assets/webp/`. */
  webpSrc: string;
  /** Verified intrinsic pixel width. */
  width: number;
  /** Verified intrinsic pixel height. */
  height: number;
  /** CSS aspect-ratio string matching intrinsic dimensions. */
  nativeAspect: string;
  /** Art-directed default CSS object-position so faces/titles never clip. */
  objectPosition: string;
  /** Human-readable asset audit description. */
  description: string;
}

export interface VerifiedVideoAsset {
  src: string;
  posterSrc: string;
  mimeType: string;
  aspectRatio: "16/9" | "2.39/1";
}

export const DEFAULT_VIDEO_POSTER = "";

export const STUDIO_VIDEO_ASSETS: Record<string, VerifiedVideoAsset> = {
  "/assets/background_video.mp4": {
    src: "/assets/background_video.mp4",
    posterSrc: DEFAULT_VIDEO_POSTER,
    mimeType: "video/mp4",
    aspectRatio: "16/9",
  },
};

export const STUDIO_IMAGE_MANIFEST: Record<string, VerifiedImageAsset> = {
  "/assets/1.png": {
    fallbackSrc: "/assets/1.png",
    avifSrc: "/assets/avif/1.avif",
    webpSrc: "/assets/webp/1.webp",
    width: 1759,
    height: 854,
    nativeAspect: "1759 / 854",
    objectPosition: "50% 50%",
    description: "Beanies Coffee — commercial master widescreen still",
  },
  "/assets/2.png": {
    fallbackSrc: "/assets/2.png",
    avifSrc: "/assets/avif/2.avif",
    webpSrc: "/assets/webp/2.webp",
    width: 1734,
    height: 992,
    nativeAspect: "1734 / 992",
    objectPosition: "50% 50%",
    description: "Flexy — commercial brand film hero frame",
  },
  "/assets/3.png": {
    fallbackSrc: "/assets/3.png",
    avifSrc: "/assets/avif/3.avif",
    webpSrc: "/assets/webp/3.webp",
    width: 1305,
    height: 792,
    nativeAspect: "1305 / 792",
    objectPosition: "50% 50%",
    description: "Capuf-Embedded — hardware product cinematography frame",
  },
  "/assets/4.png": {
    fallbackSrc: "/assets/4.png",
    avifSrc: "/assets/avif/4.avif",
    webpSrc: "/assets/webp/4.webp",
    width: 1844,
    height: 858,
    nativeAspect: "1844 / 858",
    objectPosition: "50% 45%",
    description: "Mussc — anamorphic 2.15:1 commercial master frame",
  },
  "/assets/lankasur.jpg": {
    fallbackSrc: "/assets/lankasur.jpg",
    avifSrc: "/assets/avif/lankasur.avif",
    webpSrc: "/assets/webp/lankasur.webp",
    width: 731,
    height: 1280,
    nativeAspect: "731 / 1280",
    objectPosition: "50% 22%",
    description: "Lankasur — theatrical key poster art (vertical 731x1280)",
  },
  "/assets/pre-production.png": {
    fallbackSrc: "/assets/pre-production.png",
    avifSrc: "/assets/avif/pre-production.avif",
    webpSrc: "/assets/webp/pre-production.webp",
    width: 1536,
    height: 1024,
    nativeAspect: "3 / 2",
    objectPosition: "50% 50%",
    description: "Unit 01 — Pre-Production storyboarding & planning visual",
  },
  "/assets/production.png": {
    fallbackSrc: "/assets/production.png",
    avifSrc: "/assets/avif/production.avif",
    webpSrc: "/assets/webp/production.webp",
    width: 1024,
    height: 1024,
    nativeAspect: "1 / 1",
    objectPosition: "50% 45%",
    description: "Unit 02 — Principal photography & set production visual",
  },
  "/assets/post-production.png": {
    fallbackSrc: "/assets/post-production.png",
    avifSrc: "/assets/avif/post-production.avif",
    webpSrc: "/assets/webp/post-production.webp",
    width: 1024,
    height: 1024,
    nativeAspect: "1 / 1",
    objectPosition: "50% 50%",
    description: "Unit 03 — Post-production, editorial, colour & VFX suite",
  },
  "/assets/ai-film.png": {
    fallbackSrc: "/assets/ai-film.png",
    avifSrc: "/assets/avif/ai-film.avif",
    webpSrc: "/assets/webp/ai-film.webp",
    width: 1024,
    height: 1024,
    nativeAspect: "1 / 1",
    objectPosition: "50% 45%",
    description: "Unit 04 — AI-assisted filmmaking & previsualization plate",
  },
  "/assets/whoweare-section.png": {
    fallbackSrc: "/assets/whoweare-section.png",
    avifSrc: "/assets/avif/whoweare-section.avif",
    webpSrc: "/assets/webp/whoweare-section.webp",
    width: 1024,
    height: 1024,
    nativeAspect: "1 / 1",
    objectPosition: "50% 45%",
    description: "Wings Studios India — studio floor & cinematography frame",
  },
  "/assets/galimurli.jpg": {
    fallbackSrc: "/assets/galimurli.jpg",
    avifSrc: "/assets/avif/galimurli.avif",
    webpSrc: "/assets/webp/galimurli.webp",
    width: 856,
    height: 784,
    nativeAspect: "856 / 784",
    objectPosition: "50% 20%",
    description: "Gali Muralidhar — Founder & Creative Director portrait",
  },
  "/assets/hari.jpg": {
    fallbackSrc: "/assets/hari.jpg",
    avifSrc: "/assets/avif/hari.avif",
    webpSrc: "/assets/webp/hari.webp",
    width: 853,
    height: 1280,
    nativeAspect: "853 / 1280",
    objectPosition: "50% 18%",
    description: "Hari Nagendrababu — VFX Artist & Editor portrait",
  },
  "/assets/team-member1.jpg": {
    fallbackSrc: "/assets/team-member1.jpg",
    avifSrc: "/assets/avif/team-member1.avif",
    webpSrc: "/assets/webp/team-member1.webp",
    width: 1280,
    height: 1243,
    nativeAspect: "1280 / 1243",
    objectPosition: "50% 20%",
    description: "Vaishali P Jadhav — Business Development Executive portrait",
  },
  "/assets/shiva.jpg": {
    fallbackSrc: "/assets/shiva.jpg",
    avifSrc: "/assets/avif/shiva.avif",
    webpSrc: "/assets/webp/shiva.webp",
    width: 325,
    height: 442,
    nativeAspect: "325 / 442",
    objectPosition: "50% 18%",
    description: "Shiva — VFX Artist & Editor portrait",
  },
  "/assets/logowings.png": {
    fallbackSrc: "/assets/logowings.png",
    avifSrc: "/assets/avif/logowings.avif",
    webpSrc: "/assets/webp/logowings.webp",
    width: 1024,
    height: 625,
    nativeAspect: "1024 / 625",
    objectPosition: "50% 50%",
    description: "Wings Studios India — transparent studio emblem",
  },
  "/assets/logowings.jpg": {
    fallbackSrc: "/assets/logowings.jpg",
    avifSrc: "/assets/avif/logowings.avif",
    webpSrc: "/assets/webp/logowings.webp",
    width: 1280,
    height: 970,
    nativeAspect: "1280 / 970",
    objectPosition: "50% 50%",
    description: "Wings Studios India — studio brand card",
  },
};

const LOWERCASE_LOOKUP: Record<string, VerifiedImageAsset> = Object.fromEntries(
  Object.entries(STUDIO_IMAGE_MANIFEST).map(([key, asset]) => [
    key.toLowerCase(),
    asset,
  ]),
);

/**
 * Normalizes local `/assets/...` or `assets/...` paths (including filename
 * casing mismatches) against the verified studio asset manifest.
 */
export function resolveStudioImage(
  rawSrc?: string | null,
): VerifiedImageAsset | null {
  if (!rawSrc) return null;
  const trimmed = rawSrc.trim();
  if (!trimmed) return null;

  const withoutQuery = trimmed.split("?")[0] ?? trimmed;
  const normalized = withoutQuery.startsWith("assets/")
    ? `/${withoutQuery}`
    : withoutQuery;

  return (
    STUDIO_IMAGE_MANIFEST[normalized] ??
    LOWERCASE_LOOKUP[normalized.toLowerCase()] ??
    null
  );
}

/**
 * Resolves an explicit video poster URL to its lightweight WebP derivative.
 * Returns "" when no poster is supplied (or if a legacy `whoweare-section`
 * placeholder path is stored in CMS) so videos start directly without flashing
 * an unrelated background photo.
 */
export function resolveVideoPosterUrl(rawSrc?: string | null): string {
  const trimmed = typeof rawSrc === "string" ? rawSrc.trim() : "";
  if (!trimmed || /whoweare-section/i.test(trimmed)) return "";
  const entry = resolveStudioImage(trimmed);
  if (entry) return entry.webpSrc;
  return trimmed;
}

/**
 * Repairs UTF-8 -> Windows-1252 mojibake sequences (e.g. `â€”`, `Â·`, `â€™`)
 * present in legacy database seed imports so live CMS text always renders cleanly.
 */
export function sanitizeMojibake(input: string): string {
  if (!input || !/[ÃâÂ]/.test(input)) return input;
  return input
    .replace(/â€”/g, "—")
    .replace(/â€“/g, "–")
    .replace(/Â·/g, "·")
    .replace(/â€™/g, "’")
    .replace(/â€˜/g, "‘")
    .replace(/â€œ/g, "“")
    .replace(/â€\u009d/g, "”")
    .replace(/â€¦/g, "…")
    .replace(/Â©/g, "©")
    .replace(/Â /g, " ");
}
