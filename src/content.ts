/* ==========================================================================
   WINGS STUDIOS INDIA — SINGLE SOURCE OF TRUTH CONTENT MANIFEST
   Preserves 100% of verified company identity, Mumbai ACME Plaza coordinates,
   team roster (Gali Muralidhar, Hari Nagendrababu, Vaishali P Jadhav, Shiva),
   and project slates from src/lib/content/seed.ts.
   ========================================================================== */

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
} from "@/lib/content/seed";

export const STUDIO = {
  ...SEED_SITE_SETTINGS,
  cityLabel: "MUMBAI",
  timeZone: "Asia/Kolkata",
  corridor: "ANDHERI EAST · MUMBAI",
  foundedNote: "15+ YRS INDIAN FILM INDUSTRY",
} as const;

export const LEGACY_COPY = SEED_SITE_CONTENT;
export const LEGACY_SHOWREEL = SEED_SHOWREEL;
export const LEGACY_CATEGORIES = SEED_CATEGORIES;
export const LEGACY_STATS = SEED_STATS;
export const LEGACY_PILLARS = SEED_PILLARS;
export const LEGACY_PROCESS_STEPS = SEED_PROCESS_STEPS;
export const LEGACY_SERVICES = SEED_SERVICES;
export const LEGACY_TEAM = SEED_TEAM_MEMBERS;
export const LEGACY_PROJECTS = SEED_PROJECTS;

/* --------------------------------------------------------------------------
   NAVIGATION & ROUTE SLATE METADATA (PART 1)
   -------------------------------------------------------------------------- */
export interface NavDropdownItem {
  label: string;
  to: string;
  count: string;
  meta: string;
}

export const NAV_WORK_DROPDOWN: NavDropdownItem[] = [
  { label: "ALL FILMS", to: "/work", count: "06", meta: "FULL STUDIO SLATE" },
  {
    label: "EPISODIC SERIES",
    to: "/work?category=series",
    count: "01",
    meta: "LANKASUR ORIGINAL",
  },
  {
    label: "COMMERCIALS & ADS",
    to: "/work?category=ads",
    count: "04",
    meta: "TABLETOP · BRAND · HARDWARE",
  },
  {
    label: "AI PREVIS & VFX",
    to: "/work?category=ai-previs",
    count: "01",
    meta: "VIRTUAL OPTICS LAB",
  },
];

export const NAV_LINKS = [
  { label: "WORK", to: "/work", hasDropdown: true },
  { label: "SERVICES", to: "/services", hasDropdown: false },
  { label: "FOUNDER", to: "/directors", hasDropdown: false },
  { label: "STUDIO", to: "/about", hasDropdown: false },
  { label: "JOURNAL", to: "/journal", hasDropdown: false },
] as const;

export interface RouteSlateMeta {
  title: string;
  sceneNumber: string;
  frameCode: string;
  breadcrumb: string;
}

export function getRouteSlateMeta(pathname: string): RouteSlateMeta {
  if (pathname === "/") {
    return {
      title: "HOME",
      sceneNumber: "01",
      frameCode: "FRAME 00",
      breadcrumb: "HOME",
    };
  }
  if (pathname.startsWith("/work/")) {
    const slug = pathname.replace("/work/", "");
    const found = FILM_SLATES.find((f) => f.slug === slug);
    return {
      title: found ? found.title.toUpperCase() : "SCREENING",
      sceneNumber: "01",
      frameCode: "FRAME 01",
      breadcrumb: `HOME / WORK / ${found ? found.title.toUpperCase() : "FILM"}`,
    };
  }
  if (pathname.startsWith("/work")) {
    return {
      title: "WORK",
      sceneNumber: "01",
      frameCode: "FRAME 01",
      breadcrumb: "HOME / WORK",
    };
  }
  if (pathname.startsWith("/services")) {
    return {
      title: "SERVICES",
      sceneNumber: "02",
      frameCode: "FRAME 02",
      breadcrumb: "HOME / SERVICES",
    };
  }
  if (pathname.startsWith("/directors")) {
    return {
      title: "FOUNDER",
      sceneNumber: "03",
      frameCode: "FRAME 03",
      breadcrumb: "HOME / FOUNDER",
    };
  }
  if (pathname.startsWith("/about") || pathname.startsWith("/studio")) {
    return {
      title: "STUDIO",
      sceneNumber: "04",
      frameCode: "FRAME 04",
      breadcrumb: "HOME / STUDIO",
    };
  }
  if (pathname.startsWith("/journal")) {
    return {
      title: "JOURNAL",
      sceneNumber: "05",
      frameCode: "FRAME 05",
      breadcrumb: "HOME / JOURNAL",
    };
  }
  if (pathname.startsWith("/process")) {
    return {
      title: "PROCESS",
      sceneNumber: "06",
      frameCode: "FRAME 06",
      breadcrumb: "HOME / PROCESS",
    };
  }
  if (pathname.startsWith("/contact")) {
    return {
      title: "CONTACT",
      sceneNumber: "07",
      frameCode: "FRAME 07",
      breadcrumb: "HOME / CONTACT",
    };
  }
  if (pathname.startsWith("/privacy")) {
    return {
      title: "PRIVACY",
      sceneNumber: "08",
      frameCode: "FRAME 08",
      breadcrumb: "HOME / PRIVACY",
    };
  }
  return {
    title: "SLATE 404",
    sceneNumber: "99",
    frameCode: "FRAME 404",
    breadcrumb: "HOME / MISSING REEL",
  };
}

/* --------------------------------------------------------------------------
   HERO + 35MM NOW SHOWING + WORK INDEX — ALL 6 VERIFIED PROJECTS (PARTS 3, 5, 12)
   -------------------------------------------------------------------------- */
export interface FilmSlate {
  id: string;
  indexLabel: string;
  slug: string;
  title: string;
  categorySlug: string;
  categoryLabel: string;
  formatTag: string;
  client: string;
  director: string;
  year: number;
  duration: string;
  coverImage: string;
  videoUrl?: string;
  filmCode: string;
  cameraSpec: string;
  aspectLabel: string;
  synopsis: string;
  deliverables: string[];
}

const FILM_CAMERA_META: Record<
  string,
  { filmCode: string; cameraSpec: string; aspectLabel: string; formatTag: string; director: string }
> = {
  lankasur: {
    filmCode: "0014",
    cameraSpec: "ARRI ALEXA MINI LF",
    aspectLabel: "2.39:1",
    formatTag: "EPISODIC SERIES",
    director: "GALI MURALIDHAR",
  },
  "beanies-coffee": {
    filmCode: "0028",
    cameraSpec: "PHANTOM FLEX4K",
    aspectLabel: "1.85:1",
    formatTag: "COMMERCIAL FILM",
    director: "GALI MURALIDHAR",
  },
  flexy: {
    filmCode: "0041",
    cameraSpec: "RED V-RAPTOR 8K",
    aspectLabel: "1.85:1",
    formatTag: "BRAND FILM",
    director: "VAISHALI P JADHAV",
  },
  mussc: {
    filmCode: "0057",
    cameraSpec: "ANAMORPHIC 40MM",
    aspectLabel: "2.39:1",
    formatTag: "COMMERCIAL FILM",
    director: "HARI NAGENDRABABU",
  },
  "capuf-embedded": {
    filmCode: "0063",
    cameraSpec: "SONY VENICE 2",
    aspectLabel: "16:9",
    formatTag: "PRODUCT FILM",
    director: "SHIVA",
  },
  "neural-previs-reel": {
    filmCode: "0089",
    cameraSpec: "VIRTUAL OPTICS LAB",
    aspectLabel: "2.39:1",
    formatTag: "AI PREVIS STUDY",
    director: "GALI MURALIDHAR",
  },
};

export const FILM_SLATES: FilmSlate[] = SEED_PROJECTS.map((project, idx) => {
  const meta = FILM_CAMERA_META[project.slug] ?? {
    filmCode: `00${(idx + 1) * 14}`,
    cameraSpec: "CINEMA DIGITAL",
    aspectLabel: project.aspectRatio.replace("/", ":"),
    formatTag: project.duration.toUpperCase(),
    director: "GALI MURALIDHAR",
  };
  return {
    id: project.id,
    indexLabel: String(idx + 1).padStart(2, "0"),
    slug: project.slug,
    title: project.title,
    categorySlug: project.categorySlug,
    categoryLabel: project.categoryLabel.toUpperCase(),
    formatTag: meta.formatTag,
    client: project.client,
    director: meta.director,
    year: project.year,
    duration: project.duration,
    coverImage: project.coverImage,
    videoUrl: project.videoUrl,
    filmCode: meta.filmCode,
    cameraSpec: meta.cameraSpec,
    aspectLabel: meta.aspectLabel,
    synopsis: project.overview,
    deliverables: project.deliverables,
  };
});

export const HERO_CONTENT = {
  headlinePrefix: "WE MAKE FILMS THAT ",
  headlineAccent: "MOVE",
  headlinePunctuation: ".",
  subcopy:
    "Wings Studios India creates films, commercial campaigns, visual effects and AI-assisted previsualization — from first frame to final master in Mumbai.",
  primaryCta: "WATCH THE REEL",
  secondaryCta: "START A PROJECT",
  indexLabel: "SELECTED WORK",
} as const;

/* --------------------------------------------------------------------------
   STUDIO REEL SECTION (PART 4)
   -------------------------------------------------------------------------- */
export interface ReelSubtitleCue {
  timecode: string;
  text: string;
}

export const STUDIO_REEL_CONTENT = {
  hudLabel: "STUDIO REEL",
  sectionLabel: "THE STUDIO",
  studioParagraph:
    "Operating from ACME Plaza on Andheri Kurla Road—Mumbai's core production corridor—Wings Studios India pairs founder Gali Muralidhar's 15+ years in Indian cinema with dedicated floor crews, in-house VFX compositors, and AI-assisted previsualization.",
  ctaLabel: "ABOUT THE STUDIO",
  ctaTo: "/about",
  videoUrl: SEED_SHOWREEL.videoUrl,
  posterUrl: SEED_SHOWREEL.posterUrl,
  duration: SEED_SHOWREEL.duration,
  title: SEED_SHOWREEL.title,
  subtitles: [
    {
      timecode: "00:00:04:12",
      text: "From the first frame of a treatment to the final calibrated master.",
    },
    {
      timecode: "00:00:21:08",
      text: "Classical Indian cinematography meets disciplined VFX & colour craft.",
    },
    {
      timecode: "00:00:44:19",
      text: "Episodic drama, macro tabletop commercials, and AI-assisted previs.",
    },
    {
      timecode: "00:01:02:06",
      text: "Produced under one Mumbai roof — Andheri East, Maharashtra.",
    },
  ] as ReelSubtitleCue[],
};

/* --------------------------------------------------------------------------
   SIX WAYS WE ROLL — SERVICES CLAPPERBOARDS (PART 6 & PART 13)
   -------------------------------------------------------------------------- */
export interface ClapperService {
  id: string;
  slug: string;
  scene: string;
  take: string;
  prod: string;
  title: string;
  category: string;
  fromBudget: string;
  turnaround: string;
  summary: string;
  description: string;
  coverImage: string;
  deliverables: string[];
}

export const SERVICES_CLAPPERBOARDS: ClapperService[] = [
  {
    id: "srv-pre-production",
    slug: "pre-production",
    scene: "01",
    take: "1",
    prod: "WINGS",
    title: "PRE-PRODUCTION",
    category: "DEVELOPMENT & BREAKDOWN",
    fromBudget: "FROM ₹3.5L",
    turnaround: "1–3 WEEKS",
    summary: SEED_SERVICES[0].summary,
    description: SEED_SERVICES[0].description,
    coverImage: SEED_SERVICES[0].coverImage,
    deliverables: SEED_SERVICES[0].deliverables,
  },
  {
    id: "srv-production",
    slug: "production",
    scene: "02",
    take: "1",
    prod: "WINGS",
    title: "PRINCIPAL PRODUCTION",
    category: "CINEMA FLOOR & LOCATION",
    fromBudget: "FROM ₹8L",
    turnaround: "2–5 WEEKS",
    summary: SEED_SERVICES[1].summary,
    description: SEED_SERVICES[1].description,
    coverImage: SEED_SERVICES[1].coverImage,
    deliverables: SEED_SERVICES[1].deliverables,
  },
  {
    id: "srv-commercials",
    slug: "commercials-tabletop",
    scene: "03",
    take: "2",
    prod: "WINGS",
    title: "COMMERCIALS & TABLETOP",
    category: "TVC · BRAND · MACRO",
    fromBudget: "FROM ₹6L",
    turnaround: "2–4 WEEKS",
    summary:
      "High-speed macro tabletop rigs, lifestyle brand films, and multi-aspect digital ad suites engineered for instant recall.",
    description:
      "From aromatic coffee pours on Beanies Coffee to dark-field hardware showcases like Capuf-Embedded, our Mumbai commercial unit captures tactile detail for broadcast, OTT, and social cutdowns.",
    coverImage: "/assets/1.png",
    deliverables: [
      "Master TVC & Digital Commercial",
      "High-Speed Macro Tabletop Rigs",
      "15s & 06s Cutdowns",
      "9:16 Social Reels & Key Stills",
    ],
  },
  {
    id: "srv-post-production",
    slug: "post-production",
    scene: "04",
    take: "1",
    prod: "WINGS",
    title: "POST-PRODUCTION & DI",
    category: "EDITORIAL · GRADE · SOUND",
    fromBudget: "FROM ₹4L",
    turnaround: "2–4 WEEKS",
    summary: SEED_SERVICES[2].summary,
    description: SEED_SERVICES[2].description,
    coverImage: SEED_SERVICES[2].coverImage,
    deliverables: SEED_SERVICES[2].deliverables,
  },
  {
    id: "srv-vfx",
    slug: "vfx-compositing",
    scene: "05",
    take: "3",
    prod: "WINGS",
    title: "VFX & COMPOSITING",
    category: "WORLDBUILDING & CGI",
    fromBudget: "FROM ₹5L",
    turnaround: "2–6 WEEKS",
    summary:
      "Seamless digital environment extensions, 2.5D motion callouts, cleanup, and episodic visual effects built in-house.",
    description:
      "Led by editors and compositors Hari Nagendrababu and Shiva, our VFX pipeline delivers set extensions for episodic drama like Lankasur alongside clean commercial finishing.",
    coverImage: "/assets/lankasur.jpg",
    deliverables: [
      "Digital Set & Environment Extensions",
      "Cleanup, Rotoscope & Wire Removal",
      "Title Sequences & 2.5D Callouts",
      "On-Set VFX Supervision Plates",
    ],
  },
  {
    id: "srv-ai-filmmaking",
    slug: "ai-assisted-filmmaking",
    scene: "06",
    take: "1",
    prod: "WINGS",
    title: "AI-ASSISTED PREVIS",
    category: "HYBRID LOOK-DEV LAB",
    fromBudget: "FROM ₹2.5L",
    turnaround: "5–10 DAYS",
    summary: SEED_SERVICES[3].summary,
    description: SEED_SERVICES[3].description,
    coverImage: SEED_SERVICES[3].coverImage,
    deliverables: SEED_SERVICES[3].deliverables,
  },
];

/* --------------------------------------------------------------------------
   CREDITS-ROLL ASSOCIATIONS (PART 7)
   -------------------------------------------------------------------------- */
export interface CreditEntry {
  name: string;
  group: "SLATES" | "FORMATS";
  note: string;
}

export const CREDITS_ROLL_ENTRIES: CreditEntry[] = [
  { name: "LANKASUR ORIGINAL", group: "SLATES", note: "EPISODIC SERIES · 2025" },
  { name: "BEANIES COFFEE", group: "SLATES", note: "TABLETOP COMMERCIAL · 2025" },
  { name: "FLEXY INDIA", group: "SLATES", note: "BRAND CAMPAIGN · 2024" },
  { name: "MUSSC", group: "SLATES", note: "WIDESCREEN COMMERCIAL · 2024" },
  { name: "CAPUF-EMBEDDED", group: "SLATES", note: "HARDWARE FILM · 2024" },
  { name: "WINGS PREVIS LAB", group: "SLATES", note: "INTERNAL R&D · 2026" },
  { name: "STREAMING ORIGINALS", group: "FORMATS", note: "4K UHD OTT MASTERS" },
  { name: "NATIONAL TVC", group: "FORMATS", note: "BROADCAST & DIGITAL" },
  { name: "THEATRICAL TRAILERS", group: "FORMATS", note: "2.39:1 ANAMORPHIC" },
  { name: "MUMBAI FLOOR UNITS", group: "FORMATS", note: "ANDHERI EAST CORRIDOR" },
];

/* --------------------------------------------------------------------------
   NLE VIDEO-EDITING TIMELINE PROCESS STAGES (PART 8)
   -------------------------------------------------------------------------- */
export interface NleProcessStage {
  id: string;
  index: string;
  timelineRange: string;
  label: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  imageUrl: string;
  clipColor: string;
  v2Title: string;
  startPct: number;
  widthPct: number;
  startTimecode: string;
}

export const NLE_PROCESS_STAGES: NleProcessStage[] = [
  {
    id: "nle-01",
    index: "01 / 06",
    timelineRange: "WEEKS 1–2",
    label: "DISCOVERY",
    title: SEED_PROCESS_STEPS[0].title.toUpperCase(),
    subtitle: SEED_PROCESS_STEPS[0].subtitle,
    description: SEED_PROCESS_STEPS[0].description,
    deliverables: SEED_PROCESS_STEPS[0].deliverables,
    imageUrl: SEED_PROCESS_STEPS[0].imageUrl ?? "/assets/whoweare-section.png",
    clipColor: "#2F6EA6",
    v2Title: "TREATMENT DECK",
    startPct: 0,
    widthPct: 16,
    startTimecode: "00:00:00:00",
  },
  {
    id: "nle-02",
    index: "02 / 06",
    timelineRange: "WEEKS 2–3",
    label: "PREVIS & BOARD",
    title: SEED_PROCESS_STEPS[1].title.toUpperCase(),
    subtitle: SEED_PROCESS_STEPS[1].subtitle,
    description: SEED_PROCESS_STEPS[1].description,
    deliverables: SEED_PROCESS_STEPS[1].deliverables,
    imageUrl: SEED_PROCESS_STEPS[1].imageUrl ?? "/assets/pre-production.png",
    clipColor: "#8E4F1B",
    v2Title: "AI ANIMATIC V1",
    startPct: 16,
    widthPct: 18,
    startTimecode: "00:01:27:04",
  },
  {
    id: "nle-03",
    index: "03 / 06",
    timelineRange: "WEEKS 3–4",
    label: "PRINCIPAL SHOOT",
    title: SEED_PROCESS_STEPS[2].title.toUpperCase(),
    subtitle: SEED_PROCESS_STEPS[2].subtitle,
    description: SEED_PROCESS_STEPS[2].description,
    deliverables: SEED_PROCESS_STEPS[2].deliverables,
    imageUrl: SEED_PROCESS_STEPS[2].imageUrl ?? "/assets/production.png",
    clipColor: "#D62A2F",
    v2Title: "CAMERA DAILIES",
    startPct: 34,
    widthPct: 20,
    startTimecode: "00:02:55:12",
  },
  {
    id: "nle-04",
    index: "04 / 06",
    timelineRange: "WEEKS 4–5",
    label: "EDIT & VFX",
    title: "OFFLINE EDIT & VFX COMPOSITING",
    subtitle: "Sculpting narrative rhythm and digital environment extensions",
    description:
      "Picture lock progresses through frame-accurate client review links straight into VFX compositing, cleanup, and bespoke motion title design.",
    deliverables: [
      "Timecoded Offline & Online Cuts",
      "VFX Composites & Set Extensions",
      "Motion Graphics & Title Cards",
    ],
    imageUrl: SEED_PROCESS_STEPS[3].imageUrl ?? "/assets/post-production.png",
    clipColor: "#7C4DAE",
    v2Title: "VFX COMP SHOTS",
    startPct: 54,
    widthPct: 18,
    startTimecode: "00:04:18:09",
  },
  {
    id: "nle-05",
    index: "05 / 06",
    timelineRange: "WEEK 5",
    label: "GRADE & SOUND",
    title: "DI COLOUR GRADE & SOUND MIX",
    subtitle: "Calibrated look finishing and theatrical sonic architecture",
    description:
      "Dedicated DI colour grading builds tactile film density while foley, score, and broadcast/OTT loudness mastering complete the atmosphere.",
    deliverables: [
      "Calibrated DI Colour Master",
      "Sound Design & 5.1 / Stereo Mix",
      "Look LUT & Colour Script Archive",
    ],
    imageUrl: "/assets/4.png",
    clipColor: "#1E6B50",
    v2Title: "SUBTITLES & LUT",
    startPct: 72,
    widthPct: 14,
    startTimecode: "00:05:32:18",
  },
  {
    id: "nle-06",
    index: "06 / 06",
    timelineRange: "WEEK 6",
    label: "DELIVER",
    title: SEED_PROCESS_STEPS[4].title.toUpperCase(),
    subtitle: SEED_PROCESS_STEPS[4].subtitle,
    description: SEED_PROCESS_STEPS[4].description,
    deliverables: SEED_PROCESS_STEPS[4].deliverables,
    imageUrl: SEED_PROCESS_STEPS[4].imageUrl ?? "/assets/ai-film.png",
    clipColor: "#755C1E",
    v2Title: "QC MASTER LOCK",
    startPct: 86,
    widthPct: 14,
    startTimecode: "00:06:40:00",
  },
];

/* --------------------------------------------------------------------------
   THE ROSTER — CONTACT-SHEET NEGATIVES (PART 9)
   ALL 4 VERIFIED TEAM MEMBERS PRESERVED VERBATIM
   -------------------------------------------------------------------------- */
export interface RosterFrame {
  id: string;
  frameCode: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
  isFounder: boolean;
  reelHighlight: string;
  featuredSlug: string;
}

const ROSTER_META: Record<
  string,
  { frameCode: string; reelHighlight: string; featuredSlug: string }
> = {
  "team-founder": {
    frameCode: "14A • 15",
    reelHighlight: "Lankasur · Beanies Coffee",
    featuredSlug: "lankasur",
  },
  "team-hari": {
    frameCode: "16A • 17",
    reelHighlight: "Lankasur · Mussc",
    featuredSlug: "mussc",
  },
  "team-vaishali": {
    frameCode: "18A • 19",
    reelHighlight: "Flexy · Brand Slates",
    featuredSlug: "flexy",
  },
  "team-shiva": {
    frameCode: "20A • 21",
    reelHighlight: "Capuf-Embedded · Flexy",
    featuredSlug: "capuf-embedded",
  },
};

export const ROSTER_FRAMES: RosterFrame[] = SEED_TEAM_MEMBERS.map((member, i) => {
  const extra = ROSTER_META[member.id] ?? {
    frameCode: `${14 + i * 2}A • ${15 + i * 2}`,
    reelHighlight: "Studio Showreel",
    featuredSlug: "lankasur",
  };
  return {
    id: member.id,
    frameCode: extra.frameCode,
    name: member.name,
    role: member.role,
    bio: member.bio ?? "",
    photoUrl: member.photoUrl,
    isFounder: member.isFounder,
    reelHighlight: extra.reelHighlight,
    featuredSlug: extra.featuredSlug,
  };
});

/* --------------------------------------------------------------------------
   STATS & RECOGNITION LAURELS (PART 10)
   Grounded strictly in verified Wings Studios India metrics & craft marks
   -------------------------------------------------------------------------- */
export interface CountStat {
  id: string;
  label: string;
  target: number;
  suffix: string;
  padZero?: boolean;
  caption: string;
}

export const HOME_STATS: CountStat[] = [
  {
    id: "stat-exp",
    label: "FOUNDER INDUSTRY TENURE",
    target: 15,
    suffix: "+",
    caption: "Years in Indian Cinema",
  },
  {
    id: "stat-units",
    label: "INTEGRATED STUDIO UNITS",
    target: 4,
    suffix: "",
    padZero: true,
    caption: "Pre · Set · Post/VFX · AI",
  },
  {
    id: "stat-slates",
    label: "RELEASED STUDIO SLATES",
    target: 6,
    suffix: "",
    padZero: true,
    caption: "Series · TVC · Product · R&D",
  },
];

export const ABOUT_STATS: CountStat[] = [
  {
    id: "about-exp",
    label: "INDUSTRY LEADERSHIP",
    target: 15,
    suffix: "+",
    caption: "Years · Gali Muralidhar",
  },
  {
    id: "about-slates",
    label: "FEATURED SLATES",
    target: 6,
    suffix: "",
    padZero: true,
    caption: "Narrative & Commercial",
  },
  {
    id: "about-units",
    label: "PRODUCTION UNITS",
    target: 4,
    suffix: "",
    padZero: true,
    caption: "Under One Mumbai Roof",
  },
  {
    id: "about-crew",
    label: "CORE CREATIVE LEADS",
    target: 4,
    suffix: "",
    padZero: true,
    caption: "Direction · VFX · Growth",
  },
];

export interface CraftLaurel {
  id: string;
  title: string;
  category: string;
  year: string;
}

export const STUDIO_LAURELS: CraftLaurel[] = [
  {
    id: "laurel-1",
    title: "ANDHERI FILM CORRIDOR",
    category: "MUMBAI STUDIO BASE",
    year: "EST. IN-HOUSE",
  },
  {
    id: "laurel-2",
    title: "4K UHD MASTERING",
    category: "OTT & BROADCAST QC",
    year: "2026 SPEC",
  },
  {
    id: "laurel-3",
    title: "ANAMORPHIC 2.39:1",
    category: "CINEMA OPTICS",
    year: "SERIES & TVC",
  },
  {
    id: "laurel-4",
    title: "IN-HOUSE VFX SUITE",
    category: "COMPOSITING & DI",
    year: "MUMBAI UNIT",
  },
  {
    id: "laurel-5",
    title: "MACRO TABLETOP RIGS",
    category: "HIGH-SPEED COMMERCIAL",
    year: "PHANTOM 4K",
  },
  {
    id: "laurel-6",
    title: "AI PREVIS PIPELINE",
    category: "LOOK-DEV & ANIMATICS",
    year: "HYBRID LAB",
  },
];

/* --------------------------------------------------------------------------
   ABOUT PAGE: FOUR RULES CLAPPERBOARDS & "THE REEL SO FAR" TIMELINE (PART 11)
   -------------------------------------------------------------------------- */
export interface StudioRule {
  id: string;
  scene: string;
  take: string;
  title: string;
  body: string;
}

export const STUDIO_FOUR_RULES: StudioRule[] = [
  {
    id: "rule-01",
    scene: "01",
    take: "1",
    title: "STORY BEFORE SPECTACLE",
    body: SEED_PILLARS[0].description,
  },
  {
    id: "rule-02",
    scene: "02",
    take: "1",
    title: "DISCIPLINE ON THE FLOOR",
    body: SEED_PILLARS[1].description,
  },
  {
    id: "rule-03",
    scene: "03",
    take: "1",
    title: "FOUR UNITS, ONE ROOF",
    body: SEED_PILLARS[2].description,
  },
  {
    id: "rule-04",
    scene: "04",
    take: "1",
    title: "AI SHARPENS HUMAN TASTE",
    body: SEED_PILLARS[3].description,
  },
];

export interface ReelMilestone {
  id: string;
  year: string;
  frameCode: string;
  milestone: string;
  detail: string;
}

export const REEL_TIMELINE_MILESTONES: ReelMilestone[] = [
  {
    id: "ms-01",
    year: "2010",
    frameCode: "01A",
    milestone: "Gali Muralidhar begins directing and producing across the Indian film industry.",
    detail: "15+ years of set leadership, lighting craft, and narrative direction.",
  },
  {
    id: "ms-02",
    year: "2021",
    frameCode: "02A",
    milestone: "Wings Studios India establishes its Andheri East, Mumbai production desk at ACME Plaza.",
    detail: "Opp. Sangam Cinema, Andheri Kurla Road — Mumbai's core film corridor.",
  },
  {
    id: "ms-03",
    year: "2023",
    frameCode: "03A",
    milestone: "In-house editorial, DI colour, and VFX compositing suite goes live under one roof.",
    detail: "Uniting principal photography with finishing artists Hari Nagendrababu & Shiva.",
  },
  {
    id: "ms-04",
    year: "2024",
    frameCode: "04A",
    milestone: "Commercial & hardware campaign slate ships: Flexy, Mussc, and Capuf-Embedded.",
    detail: "Widescreen brand storytelling, tabletop rigs, and 2.5D technical compositing.",
  },
  {
    id: "ms-05",
    year: "2025",
    frameCode: "05A",
    milestone: "Flagship episodic series Lankasur and macro tabletop film Beanies Coffee roll out.",
    detail: "Atmospheric Indian noir worldbuilding alongside high-speed sensory commercial craft.",
  },
  {
    id: "ms-06",
    year: "2026",
    frameCode: "06A",
    milestone: "AI-Assisted Previsualization Lab integrates into every turnkey production brief.",
    detail: "Rapid lens-accurate animatics and lighting scripts before stepping onto the floor.",
  },
];

/* --------------------------------------------------------------------------
   JOURNAL ARTICLES (PART 13)
   -------------------------------------------------------------------------- */
export type JournalCategory = "BEHIND THE SCENES" | "GUIDE";

export interface JournalArticle {
  id: string;
  slug: string;
  category: JournalCategory;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  author: string;
  authorRole: string;
  coverImage: string;
  isLatest?: boolean;
  body: string[];
}

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: "jrnl-01",
    slug: "lankasur-chiaroscuro-vfx",
    category: "BEHIND THE SCENES",
    date: "NOV 2026",
    readTime: "5 MIN READ",
    title: "LIGHTING INDIAN NOIR: HOW PRACTICAL FIRELIGHT AND VFX BUILT LANKASUR.",
    excerpt:
      "Inside our Mumbai workflow for Lankasur—pairing grounded chiaroscuro cinematography with disciplined episodic digital set extensions.",
    author: "GALI MURALIDHAR",
    authorRole: "Founder & Creative Director",
    coverImage: "/assets/lankasur.jpg",
    isLatest: true,
    body: [
      "Mythological thrillers often fail when digital backdrops feel detached from the actors standing in front of them. On Lankasur, we locked a simple rule before day one on the floor: every digital extension had to obey a real practical light source photographed on set.",
      "Our camera and gaffer units worked from pre-visualized framing plates created in Andheri East, dialing in warm tungsten firelight ratios so Hari Nagendrababu and Shiva could inherit authentic shadow falloff directly inside the compositing suite.",
      "The result is a multi-episode visual mythos that stays grounded inside episodic schedules without sacrificing big-screen theatrical contrast.",
    ],
  },
  {
    id: "jrnl-02",
    slug: "macro-tabletop-beanies-coffee",
    category: "BEHIND THE SCENES",
    date: "OCT 2026",
    readTime: "4 MIN READ",
    title: "SPECULAR PHYSICS AT 1000 FPS: BREAKING DOWN THE BEANIES COFFEE COMMERCIAL.",
    excerpt:
      "How controlled backlight, roast texture staging, and rhythmic sound-first editing turn a morning pour into sensory cinema.",
    author: "HARI NAGENDRABABU",
    authorRole: "VFX Artist & Editor",
    coverImage: "/assets/1.png",
    body: [
      "Tabletop commercial filmmaking lives in millimetres. When you shoot macro coffee granules and rising steam at high frame rates, tiny shifts in diffuser angle transform dull liquid into tactile theatre.",
      "For Beanies Coffee, we timed every splash and pour to a pre-cut tempo track so the hero 16:9 commercial, 15-second cutdowns, and 9:16 social reels shared the exact same percussive energy.",
    ],
  },
  {
    id: "jrnl-03",
    slug: "ai-previs-without-losing-craft",
    category: "GUIDE",
    date: "SEP 2026",
    readTime: "6 MIN READ",
    title: "A PRODUCER'S GUIDE TO AI PREVISUALIZATION BEFORE STEPPING ON SET.",
    excerpt:
      "Where AI accelerates storyboarding and lens exploration—and why human cinematography, DI colour, and taste stay irreplaceable.",
    author: "VAISHALI P JADHAV",
    authorRole: "Business Development Executive",
    coverImage: "/assets/ai-film.png",
    body: [
      "Most budget overruns happen when brands, agencies, and department heads picture different films during pre-production. Our AI-Assisted Previs unit solves alignment in days instead of weeks.",
      "We generate lighting scripts, focal-length studies, and 2.39:1 animatics before booking studio floors—so when the crew arrives on set, every hour is spent capturing real performances, tactile lenses, and human craft.",
    ],
  },
];

/* --------------------------------------------------------------------------
   CONTACT CTA & PROMISES (PART 14)
   -------------------------------------------------------------------------- */
export const PROJECTOR_CTA_CONTENT = {
  sectionLabel: "START A PROJECT",
  headlinePrefix: "LET'S MAKE YOUR ",
  headlineAccent: "FILM",
  headlinePunctuation: ".",
  paragraph:
    "Share your script, treatment, or commercial brief with our Andheri East, Mumbai production desk. Drop your work email and a producer will open a slate with you directly.",
  inputPlaceholder: "YOUR WORK EMAIL",
  buttonLabel: "ROLL CAMERA",
  promises: [
    "REPLY WITHIN 1 DAY",
    "TREATMENT IN A WEEK",
    "FIXED BUDGET",
  ] as const,
};
