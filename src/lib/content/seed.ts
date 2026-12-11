import type {
  Category,
  ProcessStep,
  Project,
  Service,
  Showreel,
  SiteContent,
  SiteSettings,
  StudioPillar,
  StudioStat,
  TeamMember,
} from "@/types/content";

/* ==========================================================================
   WINGS STUDIOS INDIA — VERIFIED SEED CONTENT
   Strictly grounded in verified studio facts, repository assets, founder/team
   biographies, and Mumbai office coordinates. No fabricated project counts,
   client claims, or broken placeholder URLs.
   ========================================================================== */

export const SEED_SITE_SETTINGS: SiteSettings = {
  studioName: "Wings Studios India",
  shortName: "Wings Studios",
  tagline: "Film, Cinematography, VFX & AI-Assisted Production House",
  logoUrl: "/assets/logowings.png",
  brandCardUrl: "/assets/logowings.jpg",
  faviconUrl: "/assets/favicon.ico",
  email: "info@wingsstudiosindia.net",
  phone: "+91 99678 29399",
  phoneHref: "+919967829399",
  whatsappUrl: "https://wa.me/919967829399",
  addressLines: [
    "201, 2nd Floor, ACME Plaza No. 2",
    "Opp. Sangam Cinema, Andheri Kurla Road",
    "Andheri East, Mumbai, Maharashtra",
  ],
  city: "Mumbai, India",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=ACME+Plaza+Andheri+Kurla+Road+Andheri+East+Mumbai",
  availabilityBadge: "Andheri East, Mumbai · Film & Commercial Production",
  socials: {},
  copyrightText: "© 2026 Wings Studios India. All rights reserved.",
};

export const SEED_SITE_CONTENT: SiteContent = {
  // Home — Hero
  "home.hero.eyebrow": "Mumbai · Film & Digital Production House",
  "home.hero.headline": "Stories Made to Move.",
  "home.hero.subcopy":
    "Wings Studios India creates films, commercial campaigns, visual effects and AI-assisted previsualization — bringing ideas to life from the first frame to the final master.",
  "home.hero.primaryCta": "Watch Showreel",
  "home.hero.secondaryCta": "Explore Work",

  // Home — Studio Introduction
  "home.positioning.eyebrow": "Studio Manifesto",
  "home.positioning.statement":
    "From the first frame of an idea to the final master on screen—we build cinematic campaigns, episodic series, and visual worlds engineered to hold attention.",

  // Home — Showreel
  "home.showreel.eyebrow": "Motion Reel",
  "home.showreel.headline": "Selected Frames in Motion",
  "home.showreel.subcopy":
    "Narrative series, macro tabletop commercials, VFX environment extensions, and brand storytelling produced out of Andheri East, Mumbai.",

  // Home — Featured Work
  "home.work.eyebrow": "Selected Work",
  "home.work.headline": "Campaigns & Narrative Slates",
  "home.work.subcopy":
    "Original episodic drama, commercial tabletop cinematography, and hardware product films crafted end-to-end.",

  // Home — Services Snapshot
  "home.services.eyebrow": "Capabilities",
  "home.services.headline": "Four Integrated Production Units",
  "home.services.subcopy":
    "Commission full turnkey execution from script to master, or bring in a dedicated unit for principal photography, VFX, or AI previsualization.",

  // Home — Process Strip
  "home.process.eyebrow": "Production Pipeline",
  "home.process.headline": "Five Disciplined Gates from Brief to Master",
  "home.process.subcopy":
    "Defined creative and technical checkpoints keep directorial ambition aligned with schedule and budget.",

  // Home — Studio Intro
  "home.studio.eyebrow": "Behind the Studio",
  "home.studio.headline": "Tradition on Set. Precision in the Suite.",
  "home.studio.body":
    "Led from Mumbai by founder Gali Muralidhar's 15+ years in the Indian film industry, our directors, editors, and VFX artists work as a single cohesive unit.",

  // Global Enquiry CTA
  "cta.eyebrow": "Commission a Production",
  "cta.headline": "Have a Story Worth Telling?",
  "cta.subcopy":
    "Share your script, treatment, or commercial brief with our Andheri East, Mumbai production desk.",
  "cta.buttonLabel": "Start a Project",

  // Work Page
  "work.eyebrow": "Portfolio Index",
  "work.headline": "Selected Films, Series & Commercials",
  "work.subcopy":
    "Explore episodic narrative productions, commercial films, and visual-effects-driven work produced by Wings Studios India.",

  // Services Page
  "services.eyebrow": "Our Capabilities",
  "services.headline": "End-to-End Film & Digital Production",
  "services.subcopy":
    "From concept development and AI storyboarding to multi-camera principal photography, VFX compositing, colour grading, and broadcast/OTT delivery.",
  "services.ai.eyebrow": "Hybrid Filmmaking",
  "services.ai.headline": "AI-Assisted Planning Without Losing the Human Frame",
  "services.ai.body":
    "We deploy AI where it sharpens preparation—rapid storyboarding, lighting previsualization, and lens iteration—so crews spend set hours capturing authentic performance and craft.",

  // About Page
  "about.eyebrow": "About Wings Studios India",
  "about.headline": "An Integrated Film Production House in Mumbai",
  "about.lead":
    "Wings Studios India delivers end-to-end creative and technical film execution—from first script breakdown to final graded master.",
  "about.storyParagraph1":
    "Operating from ACME Plaza on Andheri Kurla Road—Mumbai's core production corridor—we partner with brands, advertising agencies, and producers to craft visual work that endures.",
  "about.storyParagraph2":
    "Our pipeline bridges classical filmmaking discipline—script craft, lighting design, lens selection, and editorial rhythm—with modern VFX compositing and AI-assisted previsualization.",
  "about.visionEyebrow": "Studio Philosophy",
  "about.visionQuote":
    "To build a future-ready film studio where classical cinematography and emerging visual tools serve the story first.",
  "about.visionSubtext":
    "Technology never replaces taste. Every frame leaves our suite colour-calibrated, sound-mixed, and built for the screen it lives on.",
  "about.founderEyebrow": "Founder & Creative Director",
  "about.founderHeadline": "Leadership Grounded in Indian Cinema",
  "about.teamEyebrow": "Core Crew",
  "about.teamHeadline": "The People Behind the Frame",

  // Process Page
  "process.eyebrow": "Our Process",
  "process.headline": "From First Brief to Final Master",
  "process.subcopy":
    "Every production moves through five transparent stages with concrete deliverables, frame-accurate review cuts, and technical QC.",

  // Contact Page
  "contact.eyebrow": "Project Enquiry",
  "contact.headline": "Have a Story Worth Telling?",
  "contact.subcopy":
    "Tell us what you are producing, your target shoot or delivery window, and which units you need on the slate.",
  "contact.sla":
    "Direct producer response within one business day from our Andheri East, Mumbai office.",

  // Privacy Page
  "privacy.title": "Privacy Policy",
  "privacy.effectiveDate": "Effective Date: December 2026",
  "privacy.intro":
    "Wings Studios India respects your privacy and handles all production briefs, scripts, treatments, and contact details with strict studio confidentiality.",

  // 404 Page
  "notFound.code": "SLATE // 404",
  "notFound.headline": "This Scene Was Left in the Edit Suite.",
  "notFound.subcopy":
    "The route you requested does not exist or has moved to a different reel.",
};

export const SEED_SHOWREEL: Showreel = {
  id: "showreel-main",
  title: "Wings Studios India — Studio Showreel",
  caption:
    "Narrative series, commercial tabletop craft, VFX compositing, and brand films produced in Mumbai.",
  videoUrl: "/assets/background_video.mp4",
  posterUrl: "/assets/whoweare-section.png",
  duration: "01:12",
  year: 2026,
  aspectRatio: "16/9",
};

/**
 * Verified studio facts only — grounded directly in the founder's verified
 * 15+ year industry record, the 4 active studio units, and Mumbai operations.
 */
export const SEED_STATS: StudioStat[] = [
  {
    id: "stat-leadership",
    value: "15+ Yrs",
    label: "Founder Film Industry Leadership",
    order: 1,
  },
  {
    id: "stat-units",
    value: "04 Units",
    label: "Pre · Set · Post & VFX · AI Previs",
    order: 2,
  },
  {
    id: "stat-base",
    value: "Mumbai",
    label: "Andheri East Production Corridor",
    order: 3,
  },
];

export const SEED_PILLARS: StudioPillar[] = [
  {
    id: "pillar-story",
    title: "Creative Storytelling",
    description:
      "Every lens choice, lighting ratio, and editorial cut is anchored to narrative tension and emotional clarity.",
    order: 1,
  },
  {
    id: "pillar-precision",
    title: "Technical Precision",
    description:
      "Disciplined pre-production breakdowns, cinema camera packages, and calibrated colour/VFX finishing pipelines.",
    order: 2,
  },
  {
    id: "pillar-integrated",
    title: "Integrated Production",
    description:
      "Direction, principal photography, editorial, VFX compositing, and AI previsualization operate under one Mumbai roof.",
    order: 3,
  },
  {
    id: "pillar-ai",
    title: "AI-Assisted Visual Planning",
    description:
      "Rapid concept frames and shot blocking let producers and brands lock visual direction before stepping on set.",
    order: 4,
  },
  {
    id: "pillar-delivery",
    title: "Reliable Master Delivery",
    description:
      "Transparent milestone gates and QC-verified broadcast, OTT, theatrical, and social masters delivered on schedule.",
    order: 5,
  },
];

export const SEED_CATEGORIES: Category[] = [
  {
    id: "cat-series",
    slug: "series",
    label: "Series",
    description: "Long-form episodic and streaming originals",
    order: 1,
  },
  {
    id: "cat-ads",
    slug: "ads",
    label: "Commercials & Ads",
    description: "Brand films, TVCs, and digital product campaigns",
    order: 2,
  },
  {
    id: "cat-ai",
    slug: "ai-previs",
    label: "AI Previs & VFX",
    description: "Concept previsualization and visual effects sequences",
    order: 3,
  },
  {
    id: "cat-films",
    slug: "films",
    label: "Feature Films",
    description: "Theatrical and narrative feature slates in development",
    order: 4,
  },
];

export const SEED_PROJECTS: Project[] = [
  {
    id: "proj-lankasur",
    slug: "lankasur",
    title: "Lankasur",
    categorySlug: "series",
    categoryLabel: "Series",
    client: "Original Episodic Production",
    year: 2025,
    duration: "Episodic Series",
    aspectRatio: "4/5",
    featured: true,
    order: 1,
    isSampleNarrative: false,
    coverImage: "/assets/lankasur.jpg",
    portraitImage: "/assets/lankasur.jpg",
    videoUrl: "/assets/background_video.mp4",
    overview:
      "A high-stakes mythological crime-thriller series pairing atmospheric live-action cinematography with dramatic VFX worldbuilding.",
    brief:
      "Establish an unmistakable visual mythos capable of anchoring a multi-episode thriller for streaming audiences while keeping set extensions disciplined within episodic schedules.",
    concept:
      "Grounded chiaroscuro lighting inspired by Indian noir, punctuated by practical firelight and symbolic architectural silhouettes.",
    approach:
      "Pre-visualized key dramatic beats prior to set builds, captured atmospheric principal photography, and finished digital environment extensions, colour grading, and sound design in-house.",
    deliverables: [
      "4K UHD Episodic Masters",
      "Theatrical Key Art & Title Design",
      "VFX Environment Extensions",
      "Trailer & Promotional Cutdowns",
    ],
    gallery: [
      {
        id: "lankasur-g1",
        type: "image",
        url: "/assets/lankasur.jpg",
        caption: "Official key poster art and tonal grade reference — Lankasur",
        aspectRatio: "4/5",
      },
    ],
    credits: [
      { role: "Studio", name: "Wings Studios India" },
      { role: "Founder & Creative Director", name: "Gali Muralidhar" },
      { role: "VFX & Editorial", name: "Hari Nagendrababu" },
      { role: "VFX & Compositing", name: "Shiva" },
    ],
  },
  {
    id: "proj-beanies-coffee",
    slug: "beanies-coffee",
    title: "Beanies Coffee",
    categorySlug: "ads",
    categoryLabel: "Commercials & Ads",
    client: "Commercial Production",
    year: 2025,
    duration: "Commercial Film",
    aspectRatio: "16/9",
    featured: true,
    order: 2,
    isSampleNarrative: false,
    coverImage: "/assets/1.png",
    portraitImage: "/assets/1.png",
    overview:
      "High-craft tabletop and lifestyle commercial celebrating rich aroma, roast textures, and kinetic morning energy.",
    brief:
      "Deliver an appetizing commercial film and social cutdown suite built around macro product detail and bold flavour identity.",
    concept:
      "Macro sensory cinema—treating steam, roast granules, and liquid pours with precision tabletop lighting rigs.",
    approach:
      "Combined high-speed macro lens work with controlled specular lighting and rhythmic editorial cuts tailored for widescreen and vertical formats.",
    deliverables: [
      "Master Commercial Film",
      "15s & 06s Digital Cutdowns",
      "9:16 Social Reels Suite",
      "Graded Product Key Stills",
    ],
    gallery: [
      {
        id: "beanies-g1",
        type: "image",
        url: "/assets/1.png",
        caption: "Commercial master frame — Beanies Coffee",
        aspectRatio: "16/9",
      },
    ],
    credits: [
      { role: "Production House", name: "Wings Studios India" },
      { role: "Creative Direction", name: "Gali Muralidhar" },
      { role: "Editorial & Grade", name: "Hari Nagendrababu" },
    ],
  },
  {
    id: "proj-flexy",
    slug: "flexy",
    title: "Flexy",
    categorySlug: "ads",
    categoryLabel: "Commercials & Ads",
    client: "Commercial Campaign",
    year: 2024,
    duration: "Brand Film",
    aspectRatio: "16/9",
    featured: true,
    order: 3,
    isSampleNarrative: false,
    coverImage: "/assets/2.png",
    overview:
      "Dynamic commercial film built around clean industrial motion, contemporary pacing, and tactile product storytelling.",
    brief:
      "Translate functional product versatility into a confident, modern brand film across digital and retail touchpoints.",
    concept:
      "Seamless visual transitions linking everyday environments with crisp studio product hero moments.",
    approach:
      "Storyboards and camera blocking were pre-timed in pre-production so match-cuts landed cleanly in editorial and motion-graphics finishing.",
    deliverables: [
      "Master Digital Commercial",
      "Product Focus Cutdowns",
      "Motion Graphics Package",
    ],
    gallery: [
      {
        id: "flexy-g1",
        type: "image",
        url: "/assets/2.png",
        caption: "Principal campaign frame — Flexy",
        aspectRatio: "16/9",
      },
    ],
    credits: [
      { role: "Production House", name: "Wings Studios India" },
      { role: "Business Development", name: "Vaishali P Jadhav" },
      { role: "Post & VFX", name: "Shiva" },
    ],
  },
  {
    id: "proj-mussc",
    slug: "mussc",
    title: "Mussc",
    categorySlug: "ads",
    categoryLabel: "Commercials & Ads",
    client: "Commercial Campaign",
    year: 2024,
    duration: "Commercial Film",
    aspectRatio: "2.39/1",
    featured: true,
    order: 4,
    isSampleNarrative: false,
    coverImage: "/assets/4.png",
    overview:
      "Mood-driven widescreen commercial piece pairing sculpted contrast lighting with sound-first editorial momentum.",
    brief:
      "Craft a visually distinctive digital campaign that establishes immediate atmosphere within the opening frames.",
    concept:
      "High-contrast silhouette framing and warm metallic highlights synced tightly to bespoke sound design.",
    approach:
      "Executed controlled studio photography in Mumbai followed by custom colour grading and audio finishing.",
    deliverables: [
      "Widescreen Hero Commercial",
      "Social Teaser Cutdowns",
      "Colour-Graded Key Stills",
    ],
    gallery: [
      {
        id: "mussc-g1",
        type: "image",
        url: "/assets/4.png",
        caption: "Graded widescreen master frame — Mussc",
        aspectRatio: "2.39/1",
      },
    ],
    credits: [
      { role: "Production House", name: "Wings Studios India" },
      { role: "Editorial & VFX", name: "Hari Nagendrababu" },
    ],
  },
  {
    id: "proj-capuf-embedded",
    slug: "capuf-embedded",
    title: "Capuf-Embedded",
    categorySlug: "ads",
    categoryLabel: "Commercials & Ads",
    client: "Product & Hardware Showcase",
    year: 2024,
    duration: "Product Film",
    aspectRatio: "16/9",
    featured: false,
    order: 5,
    isSampleNarrative: false,
    coverImage: "/assets/3.png",
    overview:
      "Precision technology showcase turning complex embedded hardware engineering into a clear, executive-ready visual narrative.",
    brief:
      "Communicate embedded hardware architecture through crisp dark-field macro visuals and structured motion callouts.",
    concept:
      "Architectural hardware cinematography accented with restrained technical motion graphics.",
    approach:
      "Combined macro product photography with clean 2.5D composited callouts and measured editorial pacing.",
    deliverables: [
      "Enterprise Overview Film",
      "Website Hero Motion Loop",
      "Technical Feature Vignettes",
    ],
    gallery: [
      {
        id: "capuf-g1",
        type: "image",
        url: "/assets/3.png",
        caption: "Hardware showcase frame — Capuf-Embedded",
        aspectRatio: "16/9",
      },
    ],
    credits: [
      { role: "Production House", name: "Wings Studios India" },
      { role: "VFX & Motion Graphics", name: "Shiva" },
    ],
  },
  {
    id: "proj-optical-previs-lab",
    slug: "neural-previs-reel",
    title: "AI Previsualization Study",
    categorySlug: "ai-previs",
    categoryLabel: "AI Previs & VFX",
    client: "Wings Studios Internal R&D",
    year: 2026,
    duration: "Previs Study",
    aspectRatio: "2.39/1",
    featured: false,
    isConcept: true,
    order: 6,
    isSampleNarrative: true,
    coverImage: "/assets/ai-film.png",
    overview:
      "Internal studio look-development study translating script pages into lens-accurate animatics prior to set construction.",
    brief:
      "Demonstrate how directorial framing, focal-length selection, and lighting mood are validated days before principal photography.",
    concept:
      "Pair traditional shot-listing discipline with rapid AI concept frames and 3D camera blocking.",
    approach:
      "Generated lighting mood boards, blocked virtual anamorphic camera moves, and packaged a shot-by-shot visual blueprint for department heads.",
    deliverables: [
      "2.39:1 Previs Animatic",
      "Lighting & Colour Script",
      "Camera & Lens Blocking Deck",
    ],
    gallery: [
      {
        id: "previs-g1",
        type: "image",
        url: "/assets/ai-film.png",
        caption: "Concept visualization mood plate — Wings Studios R&D",
        aspectRatio: "4/3",
      },
    ],
    credits: [
      { role: "Studio R&D", name: "Wings Studios India" },
      { role: "Creative Direction", name: "Gali Muralidhar" },
    ],
  },
];

export const SEED_SERVICES: Service[] = [
  {
    id: "srv-pre-production",
    slug: "pre-production",
    number: "01",
    title: "Pre-Production",
    summary:
      "Concept treatments, script breakdowns, storyboards, casting, and Mumbai location logistics built before cameras roll.",
    description:
      "Great films are won before stepping onto the floor. Our Mumbai pre-production unit develops director's treatments, scripts, shot lists, budgets, casting, and permits so every shoot day runs with calm precision.",
    coverImage: "/assets/pre-production.png",
    deliverables: [
      "Concept & Director's Treatment",
      "Scriptwriting, Shot Lists & Storyboards",
      "Location Scouting & Permitting",
      "Casting, Styling & Shoot Scheduling",
    ],
    order: 1,
  },
  {
    id: "srv-production",
    slug: "production",
    number: "02",
    title: "Production",
    summary:
      "Cinema camera packages, experienced Mumbai crew, lighting design, and disciplined direction on set and location.",
    description:
      "Whether shooting an episodic series, a high-speed tabletop commercial, or an on-location brand film, our production crews scale cleanly to the brief's creative and technical demands.",
    coverImage: "/assets/production.png",
    deliverables: [
      "Principal Photography & Cinematography",
      "Multi-Camera & Macro Tabletop Rigs",
      "Production Design, Grip & Lighting",
      "On-Set Direction, DIT & Client Village",
    ],
    order: 2,
  },
  {
    id: "srv-post-production",
    slug: "post-production",
    number: "03",
    title: "Post-Production & VFX",
    summary:
      "Narrative editorial, CGI & VFX compositing, colour grading, and theatrical/broadcast sound finishing.",
    description:
      "Our in-house editors and VFX artists sculpt narrative rhythm, build seamless digital extensions, grade for OTT, broadcast, and social colour spaces, and master final deliverables.",
    coverImage: "/assets/post-production.png",
    deliverables: [
      "Offline & Online Narrative Editing",
      "VFX Compositing, Cleanup & Motion Titles",
      "Colour Grading & Look Finishing",
      "Sound Design, Mixing & Multi-Format Masters",
    ],
    order: 3,
  },
  {
    id: "srv-ai-filmmaking",
    slug: "ai-assisted-filmmaking",
    number: "04",
    title: "AI-Assisted Filmmaking",
    summary:
      "Rapid concept visualization, AI storyboarding, and lighting previsualization that sharpen human craft on set.",
    description:
      "We integrate AI responsibly into pre-production and look-development—allowing directors, agencies, and brands to audition visual worlds, lighting ratios, and camera compositions before committing set budgets.",
    coverImage: "/assets/ai-film.png",
    deliverables: [
      "AI-Assisted Storyboards & Animatics",
      "Lighting & Set Concept Previsualization",
      "Script Breakdown & Lens Exploration",
      "Hybrid Live-Action + Generative VFX Plates",
    ],
    workflowHighlights: [
      "Compress visual look-dev from weeks to days",
      "Align stakeholders on mood before shoot day",
      "Human directorial & colour craft on every final frame",
    ],
    order: 4,
  },
];

export const SEED_PROCESS_STEPS: ProcessStep[] = [
  {
    id: "step-01",
    number: "01",
    title: "Discovery & Creative Brief",
    subtitle: "Aligning objective, audience, tone, and scope",
    durationBadge: "Stage 01 · Brief Lock",
    description:
      "We unpack your script, brand objective, target screens, budget architecture, and delivery window into a concrete production plan.",
    deliverables: [
      "Scoped Production Brief",
      "Schedule & Budget Architecture",
      "Visual Direction References",
    ],
    imageUrl: "/assets/whoweare-section.png",
    order: 1,
  },
  {
    id: "step-02",
    number: "02",
    title: "Script, Storyboard & AI Previsualization",
    subtitle: "Seeing the film before stepping onto the floor",
    durationBadge: "Stage 02 · Visual Blueprint",
    description:
      "Scripts are translated into shot lists, AI-assisted concept frames, casting decks, and confirmed locations so every department works from one visual blueprint.",
    deliverables: [
      "Shooting Script & Director's Treatment",
      "Storyboard & Previs Animatic",
      "Confirmed Cast, Crew & Call Sheets",
    ],
    imageUrl: "/assets/pre-production.png",
    order: 2,
  },
  {
    id: "step-03",
    number: "03",
    title: "Principal Photography",
    subtitle: "Cinema-grade execution on set and location",
    durationBadge: "Stage 03 · Production",
    description:
      "Our cinematographers, gaffers, art directors, and line producers capture every scheduled setup with calibrated monitor review and redundant DIT media backup.",
    deliverables: [
      "4K+ Camera Originals & Verified Backups",
      "On-Set Proxy Dailies",
      "VFX Tracking & Lighting Reference Plates",
    ],
    imageUrl: "/assets/production.png",
    order: 3,
  },
  {
    id: "step-04",
    number: "04",
    title: "Editorial, VFX & Colour Grading",
    subtitle: "Sculpting pace, atmosphere, and sonic depth",
    durationBadge: "Stage 04 · Post Suite",
    description:
      "Offline cuts progress through timecoded review links into VFX compositing, bespoke colour grading, original score, and final sound mix.",
    deliverables: [
      "Timecoded Client Review Cuts",
      "Final VFX Composites & Motion Titles",
      "Calibrated Colour Grade & Audio Mix",
    ],
    imageUrl: "/assets/post-production.png",
    order: 4,
  },
  {
    id: "step-05",
    number: "05",
    title: "Final Master Delivery",
    subtitle: "Broadcast, OTT, theatrical, and social handoff",
    durationBadge: "Stage 05 · Master QC",
    description:
      "QC-verified masters, multi-aspect cutdowns (16:9, 2.39:1, 9:16, 1:1), clean textless splits, and archival project bundles are handed off ready for release.",
    deliverables: [
      "ProRes / Broadcast / OTT Master Files",
      "Multi-Platform Aspect Cutdowns",
      "Clean Textless Splits & Archival Bundle",
    ],
    imageUrl: "/assets/ai-film.png",
    order: 5,
  },
];

export const SEED_TEAM_MEMBERS: TeamMember[] = [
  {
    id: "team-founder",
    name: "Gali Muralidhar",
    role: "Founder & Creative Director",
    bio: "With over 15 years in the Indian film industry, Gali Muralidhar leads narrative and commercial productions that unite classical storytelling discipline with modern filmmaking technology.",
    photoUrl: "/assets/galimurli.jpg",
    isFounder: true,
    order: 0,
  },
  {
    id: "team-hari",
    name: "Hari Nagendrababu",
    role: "VFX Artist & Editor",
    bio: "Shapes narrative editorial rhythm, visual effects compositing, and finishing pipelines across episodic series and commercial films.",
    photoUrl: "/assets/hari.jpg",
    isFounder: false,
    order: 1,
  },
  {
    id: "team-vaishali",
    name: "Vaishali P Jadhav",
    role: "Business Development Executive",
    bio: "Partners with brands, agencies, and production stakeholders from initial brief intake through milestone delivery.",
    photoUrl: "/assets/team-member1.jpg",
    isFounder: false,
    order: 2,
  },
  {
    id: "team-shiva",
    name: "Shiva",
    role: "VFX Artist & Editor",
    bio: "Specializes in digital compositing, motion graphics, cleanup, and post-production finishing.",
    photoUrl: "/assets/shiva.jpg",
    isFounder: false,
    order: 3,
  },
];
