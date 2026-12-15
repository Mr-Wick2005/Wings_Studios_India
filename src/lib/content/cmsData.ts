/* ==========================================================================
   WINGS STUDIOS INDIA — UNIFIED LIVE CMS BUNDLE
   Hydrates instantaneously from verified studio defaults (0ms LCP / 0 CLS)
   and seamlessly reflects every text, image, and video edit saved in /admin.
   ========================================================================== */

import {
  ABOUT_STATS,
  CREDITS_ROLL_ENTRIES,
  FILM_SLATES,
  HERO_CONTENT,
  HOME_STATS,
  JOURNAL_ARTICLES,
  NLE_PROCESS_STAGES,
  PROJECTOR_CTA_CONTENT,
  REEL_TIMELINE_MILESTONES,
  SERVICES_CLAPPERBOARDS,
  STUDIO_FOUR_RULES,
  STUDIO_LAURELS,
  STUDIO_REEL_CONTENT,
  type ClapperService,
  type CountStat,
  type CraftLaurel,
  type CreditEntry,
  type FilmSlate,
  type JournalArticle,
  type NleProcessStage,
  type ReelMilestone,
  type ReelSubtitleCue,
  type StudioRule,
} from "@/content";
import { resolveVideoPosterUrl } from "@/lib/assets/manifest";
import {
  getCategories,
  getProcessSteps,
  getProjects,
  getServices,
  getShowreel,
  getSiteContent,
  getSiteSettings,
  getTeamMembers,
} from "@/lib/content";
import {
  SEED_CATEGORIES,
  SEED_SITE_CONTENT,
  SEED_SITE_SETTINGS,
  SEED_TEAM_MEMBERS,
} from "@/lib/content/seed";
import { getSupabaseClient } from "@/lib/supabase/lazyClient";
import type { Category, SiteContent, SiteSettings } from "@/types/content";

export interface HeroCmsData {
  headlinePrefix: string;
  headlineAccent: string;
  headlinePunctuation: string;
  subcopy: string;
  primaryCta: string;
  secondaryCta: string;
  indexLabel: string;
  /** Optional custom looping video or static image overriding the default cycling film stills */
  backgroundMediaUrl: string;
  backgroundMediaType: "auto" | "image" | "video";
  backgroundPosterUrl: string;
}

export interface ReelCmsData {
  hudLabel: string;
  sectionLabel: string;
  studioParagraph: string;
  ctaLabel: string;
  ctaTo: string;
  videoUrl: string;
  posterUrl: string;
  duration: string;
  title: string;
  subtitles: ReelSubtitleCue[];
}

export interface FounderCmsData {
  id: string;
  name: string;
  role: string;
  eyebrow: string;
  headlinePrefix: string;
  headlineAccent: string;
  photoUrl: string;
  photoAlt: string;
  bio: string;
  extendedBio: string;
  quote: string;
  tenureBadge: string;
  locationBadge: string;
  highlights: string[];
  reelLabel: string;
  reelSlug: string;
  linkedinUrl: string;
  imdbUrl: string;
}

export interface CreditsCmsData {
  sectionLabel: string;
  headlinePrefix: string;
  headlineAccent: string;
  headlineSuffix: string;
  description: string;
  entries: CreditEntry[];
}

export interface StatsRecognitionCmsData {
  sectionLabel: string;
  headlinePrefix: string;
  headlineAccent: string;
  description: string;
  homeStats: CountStat[];
  aboutStats: CountStat[];
  laurels: CraftLaurel[];
}

export interface AboutCmsData {
  headlinePrefix: string;
  headlineAccent: string;
  headlineSuffix: string;
  lead: string;
  storyParagraph1: string;
  storyParagraph2: string;
  studioPhotoUrl: string;
  studioPhotoAlt: string;
  studioPhotoCaption: string;
  studioPhotoLocation: string;
  visionQuote: string;
  visionSubtext: string;
  fourRules: StudioRule[];
  milestones: ReelMilestone[];
}

export interface ProjectorCtaCmsData {
  sectionLabel: string;
  headlinePrefix: string;
  headlineAccent: string;
  headlinePunctuation: string;
  paragraph: string;
  inputPlaceholder: string;
  buttonLabel: string;
  promises: string[];
}

export interface ServiceMetaOverride {
  scene?: string;
  take?: string;
  prod?: string;
  category?: string;
  fromBudget?: string;
  turnaround?: string;
}

export interface CmsBundle {
  settings: SiteSettings;
  content: SiteContent;
  hero: HeroCmsData;
  reel: ReelCmsData;
  films: FilmSlate[];
  categories: Category[];
  services: ClapperService[];
  credits: CreditsCmsData;
  processStages: NleProcessStage[];
  founder: FounderCmsData;
  statsRecognition: StatsRecognitionCmsData;
  about: AboutCmsData;
  journal: JournalArticle[];
  projectorCta: ProjectorCtaCmsData;
}

const DEFAULT_FOUNDER_SEED =
  SEED_TEAM_MEMBERS.find((m) => m.isFounder) ?? SEED_TEAM_MEMBERS[0];

export const DEFAULT_FOUNDER_CMS: FounderCmsData = {
  id: DEFAULT_FOUNDER_SEED.id,
  name: DEFAULT_FOUNDER_SEED.name,
  role: DEFAULT_FOUNDER_SEED.role,
  eyebrow: "FOUNDER & CREATIVE DIRECTOR",
  headlinePrefix: "LED BY ",
  headlineAccent: "EXPERIENCE",
  photoUrl: DEFAULT_FOUNDER_SEED.photoUrl,
  photoAlt: `${DEFAULT_FOUNDER_SEED.name} — ${DEFAULT_FOUNDER_SEED.role}`,
  bio:
    DEFAULT_FOUNDER_SEED.bio ||
    "With over 15 years in the Indian film industry, Gali Muralidhar leads narrative and commercial productions that unite classical storytelling discipline with modern filmmaking technology.",
  extendedBio:
    "Operating from ACME Plaza on Andheri Kurla Road, Mumbai, he personally oversees creative treatments, camera craft, visual effects supervision, and final colour lock—ensuring every episodic series, brand commercial, and AI-previsualized slate carries unmistakable cinematic authority.",
  quote:
    "Technology never replaces taste. Every frame leaves our Mumbai floor anchored in human emotion, disciplined lighting, and craft.",
  tenureBadge: "15+ YEARS IN INDIAN CINEMA",
  locationBadge: "ANDHERI EAST · MUMBAI",
  highlights: [
    "Narrative Episodic & Commercial Direction",
    "End-to-End Floor Supervision & VFX Integration",
    "AI-Assisted Previsualization & Look-Dev",
  ],
  reelLabel: "LANKASUR · BEANIES COFFEE",
  reelSlug: "lankasur",
  linkedinUrl: "",
  imdbUrl: "",
};

export const DEFAULT_HERO_CMS: HeroCmsData = {
  headlinePrefix: HERO_CONTENT.headlinePrefix,
  headlineAccent: HERO_CONTENT.headlineAccent,
  headlinePunctuation: HERO_CONTENT.headlinePunctuation,
  subcopy: HERO_CONTENT.subcopy,
  primaryCta: HERO_CONTENT.primaryCta,
  secondaryCta: HERO_CONTENT.secondaryCta,
  indexLabel: HERO_CONTENT.indexLabel,
  backgroundMediaUrl: "",
  backgroundMediaType: "auto",
  backgroundPosterUrl: "",
};

export const DEFAULT_REEL_CMS: ReelCmsData = {
  hudLabel: STUDIO_REEL_CONTENT.hudLabel,
  sectionLabel: STUDIO_REEL_CONTENT.sectionLabel,
  studioParagraph: STUDIO_REEL_CONTENT.studioParagraph,
  ctaLabel: STUDIO_REEL_CONTENT.ctaLabel,
  ctaTo: STUDIO_REEL_CONTENT.ctaTo,
  videoUrl: STUDIO_REEL_CONTENT.videoUrl,
  posterUrl: resolveVideoPosterUrl(STUDIO_REEL_CONTENT.posterUrl),
  duration: STUDIO_REEL_CONTENT.duration,
  title: STUDIO_REEL_CONTENT.title,
  subtitles: [...STUDIO_REEL_CONTENT.subtitles],
};

export const DEFAULT_CREDITS_CMS: CreditsCmsData = {
  sectionLabel: "IN ASSOCIATION WITH",
  headlinePrefix: "TRUSTED BY THE PEOPLE WHO ",
  headlineAccent: "COMMISSION",
  headlineSuffix: " FILMS",
  description:
    "Episodic drama slates, commercial tabletop campaigns, and Mumbai broadcast production partners built from Andheri East.",
  entries: [...CREDITS_ROLL_ENTRIES],
};

export const DEFAULT_STATS_RECOGNITION_CMS: StatsRecognitionCmsData = {
  sectionLabel: "BY THE NUMBERS",
  headlinePrefix: "MADE TO BE ",
  headlineAccent: "SEEN",
  description:
    "Grounded in real Mumbai floor tenure, four integrated production departments, and calibrated OTT, broadcast, and theatrical master delivery.",
  homeStats: [...HOME_STATS],
  aboutStats: [...ABOUT_STATS],
  laurels: [...STUDIO_LAURELS],
};

export const DEFAULT_ABOUT_CMS: AboutCmsData = {
  headlinePrefix: "AN INTEGRATED MUMBAI ",
  headlineAccent: "FILM",
  headlineSuffix: " HOUSE",
  lead: SEED_SITE_CONTENT["about.lead"],
  storyParagraph1: SEED_SITE_CONTENT["about.storyParagraph1"],
  storyParagraph2: SEED_SITE_CONTENT["about.storyParagraph2"],
  studioPhotoUrl: "/assets/whoweare-section.png",
  studioPhotoAlt:
    "Wings Studios India production suite in Andheri East, Mumbai",
  studioPhotoCaption: "ACME PLAZA · ANDHERI EAST",
  studioPhotoLocation: "MUMBAI, MH",
  visionQuote: SEED_SITE_CONTENT["about.visionQuote"],
  visionSubtext: SEED_SITE_CONTENT["about.visionSubtext"],
  fourRules: [...STUDIO_FOUR_RULES],
  milestones: [...REEL_TIMELINE_MILESTONES],
};

export const DEFAULT_PROJECTOR_CTA_CMS: ProjectorCtaCmsData = {
  sectionLabel: PROJECTOR_CTA_CONTENT.sectionLabel,
  headlinePrefix: PROJECTOR_CTA_CONTENT.headlinePrefix,
  headlineAccent: PROJECTOR_CTA_CONTENT.headlineAccent,
  headlinePunctuation: PROJECTOR_CTA_CONTENT.headlinePunctuation,
  paragraph: PROJECTOR_CTA_CONTENT.paragraph,
  inputPlaceholder: PROJECTOR_CTA_CONTENT.inputPlaceholder,
  buttonLabel: PROJECTOR_CTA_CONTENT.buttonLabel,
  promises: [...PROJECTOR_CTA_CONTENT.promises],
};

export const DEFAULT_CMS_BUNDLE: CmsBundle = {
  settings: SEED_SITE_SETTINGS,
  content: SEED_SITE_CONTENT,
  hero: DEFAULT_HERO_CMS,
  reel: DEFAULT_REEL_CMS,
  films: [...FILM_SLATES],
  categories: [...SEED_CATEGORIES],
  services: [...SERVICES_CLAPPERBOARDS],
  credits: DEFAULT_CREDITS_CMS,
  processStages: [...NLE_PROCESS_STAGES],
  founder: DEFAULT_FOUNDER_CMS,
  statsRecognition: DEFAULT_STATS_RECOGNITION_CMS,
  about: DEFAULT_ABOUT_CMS,
  journal: [...JOURNAL_ARTICLES],
  projectorCta: DEFAULT_PROJECTOR_CTA_CMS,
};

/** Safe JSON object extractor from raw `site_content` rows */
function pickJson<T>(
  map: Map<string, unknown>,
  key: string,
  fallback: T,
): T {
  const val = map.get(key);
  if (val === undefined || val === null) return fallback;
  if (typeof val === "object" && !Array.isArray(val) && !Array.isArray(fallback)) {
    return { ...fallback, ...(val as Partial<T>) };
  }
  if (Array.isArray(val) && Array.isArray(fallback)) {
    return (val.length > 0 ? val : fallback) as unknown as T;
  }
  return fallback;
}

const NLE_CLIP_PALETTE = [
  "#2F6EA6",
  "#8E4F1B",
  "#D62A2F",
  "#7C4DAE",
  "#1E6B50",
  "#755C1E",
];

/**
 * Fetches live CMS content from Supabase and merges cleanly over verified defaults.
 * Every edit in `/admin` immediately reflects across all public pages and sections.
 */
export async function fetchLiveCmsBundle(): Promise<CmsBundle> {
  try {
    const [
      settings,
      content,
      showreel,
      projects,
      categories,
      dbServices,
      dbSteps,
      teamData,
      supabase,
    ] = await Promise.all([
      getSiteSettings(),
      getSiteContent(),
      getShowreel(),
      getProjects({ delayMs: 0 }).catch(() => []),
      getCategories(),
      getServices(),
      getProcessSteps(),
      getTeamMembers(),
      getSupabaseClient(),
    ]);

    const rawMap = new Map<string, unknown>();
    if (supabase) {
      const { data } = await supabase
        .from("site_content")
        .select("key, value")
        .like("key", "cms.%");
      for (const row of data ?? []) {
        rawMap.set(row.key as string, row.value);
      }
    }

    // 1. Hero
    const hero = pickJson<HeroCmsData>(rawMap, "cms.hero", DEFAULT_HERO_CMS);

    // 2. Studio Reel (merges `showreel` table + `cms.reel` JSON)
    const reelOverride = pickJson<ReelCmsData>(
      rawMap,
      "cms.reel",
      DEFAULT_REEL_CMS,
    );
    const reel: ReelCmsData = {
      ...reelOverride,
      title: showreel?.title || reelOverride.title,
      videoUrl: showreel?.videoUrl || reelOverride.videoUrl,
      posterUrl: resolveVideoPosterUrl(
        showreel?.posterUrl || reelOverride.posterUrl,
      ),
      duration: showreel?.duration || reelOverride.duration,
    };

    // 3. Projects -> FilmSlates (keeps all camera metadata + live DB title/cover/video/synopsis)
    const defaultFilmBySlug = new Map(FILM_SLATES.map((f) => [f.slug, f]));
    const films: FilmSlate[] =
      projects.length > 0
        ? projects.map((p, idx) => {
            const base = defaultFilmBySlug.get(p.slug);
            return {
              id: p.id,
              indexLabel: String(idx + 1).padStart(2, "0"),
              slug: p.slug,
              title: p.title,
              categorySlug: p.categorySlug,
              categoryLabel: p.categoryLabel.toUpperCase(),
              formatTag:
                base?.formatTag ||
                p.duration.toUpperCase() ||
                p.categoryLabel.toUpperCase(),
              client: p.client || p.categoryLabel,
              director:
                p.credits.find((c) => /director/i.test(c.role))?.name.toUpperCase() ||
                base?.director ||
                "GALI MURALIDHAR",
              year: p.year,
              duration: p.duration,
              coverImage: p.coverImage || base?.coverImage || "",
              videoUrl: p.videoUrl || undefined,
              filmCode: base?.filmCode || `00${(idx + 1) * 14}`,
              cameraSpec: base?.cameraSpec || "CINEMA DIGITAL",
              aspectLabel:
                base?.aspectLabel || p.aspectRatio.replace("/", ":"),
              synopsis: p.overview,
              deliverables: p.deliverables,
            };
          })
        : [...FILM_SLATES];

    // 4. Services -> ClapperService[] (merges `services` table + `cms.servicesMeta` + extra clapper units)
    const serviceMetaMap = pickJson<Record<string, ServiceMetaOverride>>(
      rawMap,
      "cms.servicesMeta",
      {},
    );
    const defaultSrvBySlug = new Map(
      SERVICES_CLAPPERBOARDS.map((s) => [s.slug, s]),
    );
    let services: ClapperService[] = [...SERVICES_CLAPPERBOARDS];
    if (dbServices.length > 0) {
      const mergedFromDb = dbServices.map((srv, idx) => {
        const base = defaultSrvBySlug.get(srv.slug);
        const meta = serviceMetaMap[srv.slug] ?? {};
        return {
          id: srv.id,
          slug: srv.slug,
          scene: meta.scene || srv.number || String(idx + 1).padStart(2, "0"),
          take: meta.take || base?.take || "1",
          prod: meta.prod || base?.prod || "WINGS",
          title: srv.title.toUpperCase(),
          category:
            meta.category ||
            base?.category ||
            "PRODUCTION UNIT",
          fromBudget: meta.fromBudget || base?.fromBudget || "CUSTOM SCOPE",
          turnaround: meta.turnaround || base?.turnaround || "2–4 WEEKS",
          summary: srv.summary,
          description: srv.description,
          coverImage: srv.coverImage || base?.coverImage || "",
          deliverables: srv.deliverables,
        };
      });

      // Keep any default clapper units not yet seeded in `services` table (e.g. Commercials & VFX)
      // unless admin already has >= 6 services in DB
      if (mergedFromDb.length >= 6) {
        services = mergedFromDb;
      } else {
        const seen = new Set(mergedFromDb.map((s) => s.slug));
        const extras = SERVICES_CLAPPERBOARDS.filter((d) => !seen.has(d.slug)).map(
          (d) => {
            const meta = serviceMetaMap[d.slug] ?? {};
            return { ...d, ...meta };
          },
        );
        services = [...mergedFromDb, ...extras].map((item, i) => ({
          ...item,
          scene: String(i + 1).padStart(2, "0"),
        }));
      }
    }

    // 5. Credits Roll
    const credits = pickJson<CreditsCmsData>(
      rawMap,
      "cms.credits",
      DEFAULT_CREDITS_CMS,
    );

    // 6. Process NLE Stages (merges `process_steps` table + `cms.processStages` override)
    const customStages = rawMap.get("cms.processStages");
    let processStages: NleProcessStage[] = [...NLE_PROCESS_STAGES];
    if (Array.isArray(customStages) && customStages.length > 0) {
      processStages = customStages as NleProcessStage[];
    } else if (dbSteps.length > 0) {
      const count = dbSteps.length;
      const baseWidth = Math.floor(100 / count);
      processStages = dbSteps.map((step, idx) => {
        const fallback = NLE_PROCESS_STAGES[idx];
        const startPct = idx * baseWidth;
        const widthPct =
          idx === count - 1 ? 100 - startPct : baseWidth;
        return {
          id: step.id,
          index: `${String(idx + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`,
          timelineRange:
            step.durationBadge || fallback?.timelineRange || `STAGE 0${idx + 1}`,
          label:
            fallback?.label ||
            step.title.split(" ").slice(0, 2).join(" ").toUpperCase(),
          title: step.title.toUpperCase(),
          subtitle: step.subtitle,
          description: step.description,
          deliverables: step.deliverables,
          imageUrl:
            step.imageUrl ||
            fallback?.imageUrl ||
            "/assets/whoweare-section.png",
          clipColor:
            fallback?.clipColor ||
            NLE_CLIP_PALETTE[idx % NLE_CLIP_PALETTE.length],
          v2Title: fallback?.v2Title || step.durationBadge.toUpperCase(),
          startPct,
          widthPct,
          startTimecode: fallback?.startTimecode || `00:0${idx}:00:00`,
        };
      });
    }

    // 7. Founder (merges `team_members` founder row + `cms.founder` JSON)
    const founderOverride = pickJson<FounderCmsData>(
      rawMap,
      "cms.founder",
      DEFAULT_FOUNDER_CMS,
    );
    const dbFounder = teamData.founder;
    const founder: FounderCmsData = {
      ...founderOverride,
      id: dbFounder?.id || founderOverride.id,
      name: dbFounder?.name || founderOverride.name,
      role: dbFounder?.role || founderOverride.role,
      photoUrl: dbFounder?.photoUrl || founderOverride.photoUrl,
      photoAlt:
        dbFounder?.photoAlt ||
        founderOverride.photoAlt ||
        `${dbFounder?.name || founderOverride.name} — ${dbFounder?.role || founderOverride.role}`,
      bio: dbFounder?.bio || founderOverride.bio,
      linkedinUrl: dbFounder?.linkedinUrl || founderOverride.linkedinUrl,
      imdbUrl: dbFounder?.imdbUrl || founderOverride.imdbUrl,
    };

    // 8. Stats & Craft Standards
    const statsRecognition = pickJson<StatsRecognitionCmsData>(
      rawMap,
      "cms.statsRecognition",
      DEFAULT_STATS_RECOGNITION_CMS,
    );

    // 9. About / Studio Page
    const aboutRaw = pickJson<AboutCmsData>(
      rawMap,
      "cms.about",
      DEFAULT_ABOUT_CMS,
    );
    const about: AboutCmsData = {
      ...aboutRaw,
      lead: content["about.lead"] || aboutRaw.lead,
      storyParagraph1:
        content["about.storyParagraph1"] || aboutRaw.storyParagraph1,
      storyParagraph2:
        content["about.storyParagraph2"] || aboutRaw.storyParagraph2,
      visionQuote: content["about.visionQuote"] || aboutRaw.visionQuote,
      visionSubtext: content["about.visionSubtext"] || aboutRaw.visionSubtext,
    };

    // 10. Journal Articles
    const journal = pickJson<JournalArticle[]>(
      rawMap,
      "cms.journal",
      JOURNAL_ARTICLES,
    );

    // 11. Projector CTA
    const projectorCta = pickJson<ProjectorCtaCmsData>(
      rawMap,
      "cms.projectorCta",
      DEFAULT_PROJECTOR_CTA_CMS,
    );

    return {
      settings,
      content,
      hero,
      reel,
      films,
      categories,
      services,
      credits,
      processStages,
      founder,
      statsRecognition,
      about,
      journal,
      projectorCta,
    };
  } catch {
    return DEFAULT_CMS_BUNDLE;
  }
}
