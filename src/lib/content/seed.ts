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
   WINGS STUDIOS INDIA — SEED CONTENT
   Combines existing Wings Studios India repo assets, logos, projects, team,
   and descriptions with clearly marked sample case-study narratives and
   placeholder image slots ("") so SmartImage -> MediaPlaceholder is exercised.
   ========================================================================== */

export const SEED_SITE_SETTINGS: SiteSettings = {
  studioName: "Wings Studios India",
  shortName: "Wings Studios",
  tagline: "A Fully Integrated Film & Digital Production House",
  logoUrl: "/assets/logowings.png",
  brandCardUrl: "/assets/logowings.jpg",
  faviconUrl: "/assets/favicon.ico",
  email: "info@wingsstudiosindia.net",
  phone: "+91 99678 92939",
  phoneHref: "+9199678929399",
  addressLines: [
    "201, 2nd Floor, ACME Plaza No. 2",
    "Opp. Sangam Cinema, Andheri Kurla Road",
    "Andheri East, Mumbai, Maharashtra",
  ],
  city: "Mumbai, India",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=ACME+Plaza+Andheri+Kurla+Road+Andheri+East+Mumbai",
  availabilityBadge: "Booking Commercials, Series & VFX Slates — Mumbai",
  // Empty social URLs are intentionally hidden so zero dead '#' links render
  socials: {},
  copyrightText: "© 2026 Wings Studios India. All rights reserved.",
};

export const SEED_SITE_CONTENT: SiteContent = {
  // Home — Hero
  "home.hero.eyebrow": "Mumbai · Film & Digital Production House",
  "home.hero.headline": "Cinematic Storytelling Built for Modern Screens.",
  "home.hero.subcopy":
    "Wings Studios India delivers end-to-end series, commercial films, VFX compositing, and AI-assisted previsualization—from first script breakdown in Mumbai to final master delivery.",
  "home.hero.primaryCta": "Watch Studio Showreel",
  "home.hero.secondaryCta": "Explore Selected Work",

  // Home — Positioning Statement
  "home.positioning.eyebrow": "Who We Are",
  "home.positioning.statement":
    "A fully integrated Mumbai film studio uniting live-action cinematography, disciplined post-production, and AI-accelerated visual planning so brands and creators visualize faster and produce smarter.",

  // Home — Showreel
  "home.showreel.eyebrow": "Director's Cut",
  "home.showreel.headline": "Selected Frames & Motion Reel",
  "home.showreel.subcopy":
    "Highlights across narrative series, tabletop commercials, VFX worldbuilding, and brand storytelling.",

  // Home — Featured Work
  "home.work.eyebrow": "Selected Work",
  "home.work.headline": "Productions Crafted End-to-End",
  "home.work.subcopy":
    "Explore commercial campaigns and narrative series produced out of our Andheri East, Mumbai studio.",

  // Home — Services Snapshot
  "home.services.eyebrow": "Capabilities",
  "home.services.headline": "Four Integrated Production Units",
  "home.services.subcopy":
    "Hire Wings Studios India for full turnkey execution from script to master, or engage a specialized unit.",

  // Home — Process Strip
  "home.process.eyebrow": "How We Roll",
  "home.process.headline": "Five Disciplined Production Gates",
  "home.process.subcopy":
    "Clear sign-offs at every milestone keep creative ambition aligned with schedule and budget.",

  // Home — Studio Intro
  "home.studio.eyebrow": "Inside Wings Studios",
  "home.studio.headline": "Tradition on Set. Precision in the Suite.",
  "home.studio.body":
    "Founded in Mumbai and led by Gali Muralidhar's 15+ years of film industry experience, our team brings together directors, cinematographers, VFX artists, and editors under one roof.",

  // Global Enquiry CTA
  "cta.eyebrow": "Start a Conversation",
  "cta.headline": "Have a Script, Treatment, or Campaign Brief?",
  "cta.subcopy":
    "Share your timeline and deliverables—our Mumbai production desk responds within one business day.",
  "cta.buttonLabel": "Send a Production Brief",

  // Work Page
  "work.eyebrow": "Portfolio Archive",
  "work.headline": "Selected Films, Series & Commercials",
  "work.subcopy":
    "Filter across narrative series, brand commercials, and visual-effects-driven productions. Case study copy includes sample production notes ready for editorial customization.",

  // Services Page
  "services.eyebrow": "Our Services",
  "services.headline": "End-to-End Film & Digital Production",
  "services.subcopy":
    "From concept development and AI storyboarding to multi-camera principal photography, VFX compositing, colour grading, and final broadcast/OTT delivery.",
  "services.ai.eyebrow": "The Future of Production",
  "services.ai.headline": "AI-Assisted Filmmaking Without Losing the Human Frame",
  "services.ai.body":
    "We use AI where it sharpens preparation—rapid storyboarding, lighting previsualization, and shot iteration—so directors and crews spend set hours capturing authentic performance and craft.",

  // About Page
  "about.eyebrow": "About Wings Studios India",
  "about.headline": "A Fully Integrated Film Studio in the Heart of Mumbai",
  "about.lead":
    "Wings Studios India is a film and digital production company delivering end-to-end creative and technical execution—from concept development to final master delivery.",
  "about.storyParagraph1":
    "Based in Andheri East, Mumbai's production corridor, we partner with brands, advertising agencies, and content platforms to craft visual stories that hold attention and endure.",
  "about.storyParagraph2":
    "Our studio workflow bridges classical filmmaking discipline—script craft, production design, lighting, and editorial rhythm—with modern VFX pipelines and AI-assisted previsualization.",
  "about.visionEyebrow": "Our Vision",
  "about.visionQuote":
    "To build a future-ready creative studio blending cinematic tradition with emerging technology.",
  "about.visionSubtext":
    "We believe in stories that move people. Our commitment is to push visual boundaries while maintaining the dependability and craft that define great filmmaking.",
  "about.founderEyebrow": "Founder",
  "about.founderHeadline": "The Visionary Behind the Studio",
  "about.teamEyebrow": "Core Team",
  "about.teamHeadline": "The People Behind the Frame",

  // Process Page
  "process.eyebrow": "Production Pipeline",
  "process.headline": "From First Brief to Final Master",
  "process.subcopy":
    "Every production moves through five transparent gates with defined deliverables, review links, and technical quality checks.",

  // Contact Page
  "contact.eyebrow": "Get In Touch",
  "contact.headline": "Let's Create Together",
  "contact.subcopy":
    "Tell us what you are producing, your target shoot or delivery window, and how we can collaborate.",
  "contact.sla":
    "Direct producer response within 24 business hours from our Andheri East, Mumbai office.",

  // Privacy Page
  "privacy.title": "Privacy Policy",
  "privacy.effectiveDate": "Effective Date: December 2026",
  "privacy.intro":
    "Wings Studios India respects your privacy and handles all production briefs, scripts, treatments, and personal contact details with strict studio confidentiality.",

  // 404 Page
  "notFound.code": "ERR // 00:04:04:00",
  "notFound.headline": "This Scene Was Left in the Edit Suite.",
  "notFound.subcopy":
    "The page you requested does not exist or has moved to a new reel.",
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

export const SEED_STATS: StudioStat[] = [
  { id: "stat-projects", value: "50+", label: "Completed Projects", order: 1 },
  { id: "stat-team", value: "30+", label: "Crew & Specialists", order: 2 },
  { id: "stat-est", value: "2020", label: "Established in Mumbai", order: 3 },
];

export const SEED_PILLARS: StudioPillar[] = [
  {
    id: "pillar-story",
    title: "Clear Storytelling",
    description:
      "Every frame serves the narrative. We craft stories that resonate, engage, and leave lasting impact.",
    order: 1,
  },
  {
    id: "pillar-precision",
    title: "Technical Precision",
    description:
      "From pre-production planning to post-production finishing, every detail is executed with studio-grade discipline.",
    order: 2,
  },
  {
    id: "pillar-delivery",
    title: "Dependable Delivery",
    description:
      "On time, on budget, on brief. Transparent milestone reviews from first storyboard to final master.",
    order: 3,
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
    description: "Theatrical and festival narrative features (slate in development)",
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
    client: "Original Episodic Production (Sample Case Notes)",
    year: 2025,
    duration: "Episodic Series",
    aspectRatio: "16/9",
    featured: true,
    order: 1,
    isSampleNarrative: true,
    coverImage: "/assets/lankasur.jpg",
    portraitImage: "/assets/lankasur.jpg",
    videoUrl: "/assets/background_video.mp4",
    overview:
      "A high-stakes mythological crime-thriller series pairing atmospheric live-action cinematography with dramatic VFX worldbuilding.",
    brief:
      "Establish an unmistakable visual mythos capable of anchoring a multi-episode thriller on Indian streaming screens while keeping complex set extensions within episodic production schedules.",
    concept:
      "Grounded chiaroscuro lighting inspired by classic Indian noir, punctuated by burnt-gold practical firelight and symbolic architectural silhouettes.",
    approach:
      "Pre-visualized key dramatic beats with AI-assisted mood frames prior to set builds, shot anamorphic principal photography, and completed digital environment extensions, colour grading, and sound design in-house.",
    deliverables: [
      "4K UHD Episodic Masters",
      "Key Art & Title Sequence",
      "VFX Environment Extensions",
      "Trailer & Social Cutdowns",
    ],
    gallery: [
      {
        id: "lankasur-g1",
        type: "image",
        url: "/assets/lankasur.jpg",
        caption: "Key poster art and tonal grade reference",
        aspectRatio: "16/9",
      },
      {
        id: "lankasur-g2",
        type: "image",
        url: "",
        caption: "On-set lighting breakdown still (placeholder slot)",
        aspectRatio: "16/9",
      },
      {
        id: "lankasur-g3",
        type: "image",
        url: "",
        caption: "VFX composite pass frame (placeholder slot)",
        aspectRatio: "4/5",
      },
    ],
    credits: [
      { role: "Studio", name: "Wings Studios India" },
      { role: "Founder & Creative Producer", name: "Gali Muralidhar" },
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
    client: "Beanies Flavour Coffee (Sample Case Notes)",
    year: 2025,
    duration: "00:45 Commercial",
    aspectRatio: "16/9",
    featured: true,
    order: 2,
    isSampleNarrative: true,
    coverImage: "/assets/1.png",
    portraitImage: "/assets/1.png",
    overview:
      "High-craft tabletop and lifestyle commercial celebrating bold aroma, rich crema textures, and kinetic morning energy.",
    brief:
      "Create an instantly appetizing hero commercial and social reel suite that differentiates flavoured instant coffee in a crowded D2C category.",
    concept:
      "Macro sensory cinema—treating steam, roast granules, and golden liquid pours like luxury perfumery cinematography.",
    approach:
      "Combined high-speed macro lens work with controlled lighting rigs and crisp rhythmic editorial cuts tailored for both widescreen and vertical social placements.",
    deliverables: [
      "45s Master Brand Commercial",
      "15s & 06s Performance Cutdowns",
      "9:16 Reels & Shorts Suite",
      "Product Key Stills",
    ],
    gallery: [
      {
        id: "beanies-g1",
        type: "image",
        url: "/assets/1.png",
        caption: "Hero commercial frame — Beanies Coffee",
        aspectRatio: "16/9",
      },
      {
        id: "beanies-g2",
        type: "image",
        url: "",
        caption: "Macro tabletop rig BTS (placeholder slot)",
        aspectRatio: "16/9",
      },
    ],
    credits: [
      { role: "Production House", name: "Wings Studios India" },
      { role: "Executive Producer", name: "Gali Muralidhar" },
      { role: "Offline / Online Edit & Grade", name: "Hari Nagendrababu" },
    ],
  },
  {
    id: "proj-flexy",
    slug: "flexy",
    title: "Flexy",
    categorySlug: "ads",
    categoryLabel: "Commercials & Ads",
    client: "Flexy Brand Campaign (Sample Case Notes)",
    year: 2024,
    duration: "00:60 Brand Film",
    aspectRatio: "16/9",
    featured: true,
    order: 3,
    isSampleNarrative: true,
    coverImage: "/assets/2.png",
    overview:
      "Dynamic commercial film built around clean industrial motion, contemporary pacing, and tactile product storytelling.",
    brief:
      "Translate functional product versatility into a confident, modern brand film that resonates across digital and retail touchpoints.",
    concept:
      "Seamless visual transitions linking everyday environments with crisp studio product hero moments.",
    approach:
      "Storyboards and camera blocking were pre-timed in pre-production so match-cuts landed effortlessly in editorial and motion-graphics finishing.",
    deliverables: [
      "60s Master Digital Commercial",
      "20s Product Focus Edits",
      "Motion Graphics Package",
    ],
    gallery: [
      {
        id: "flexy-g1",
        type: "image",
        url: "/assets/2.png",
        caption: "Principal campaign still — Flexy",
        aspectRatio: "16/9",
      },
      {
        id: "flexy-g2",
        type: "image",
        url: "",
        caption: "Studio lighting setup still (placeholder slot)",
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
    client: "Mussc Lifestyle Campaign (Sample Case Notes)",
    year: 2024,
    duration: "00:40 Commercial",
    aspectRatio: "16/9",
    featured: true,
    order: 4,
    isSampleNarrative: true,
    coverImage: "/assets/4.png",
    overview:
      "Mood-driven commercial piece pairing sculpted contrast lighting with sound-first editorial momentum.",
    brief:
      "Craft a visually distinctive digital campaign that elevates brand perception within the first three seconds of playback.",
    concept:
      "High-contrast silhouette framing and warm metallic highlights synced tightly to custom sound design.",
    approach:
      "Executed single-stage studio photography in Mumbai followed by bespoke colour grading and sound mixing.",
    deliverables: [
      "40s Hero Film",
      "Social Teaser Cutdowns",
      "Colour-Graded Key Stills",
    ],
    gallery: [
      {
        id: "mussc-g1",
        type: "image",
        url: "/assets/4.png",
        caption: "Graded master frame — Mussc",
        aspectRatio: "16/9",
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
    client: "Capuf Embedded Systems (Sample Case Notes)",
    year: 2024,
    duration: "01:15 Product Film",
    aspectRatio: "16/9",
    featured: false,
    order: 5,
    isSampleNarrative: true,
    coverImage: "/assets/3.png",
    overview:
      "Precision technology showcase turning complex embedded hardware engineering into clear, executive-ready visual narrative.",
    brief:
      "Demystify embedded engineering capabilities for enterprise buyers through clean macro visuals and structured motion callouts.",
    concept:
      "Architectural dark-field hardware photography accented with restrained technical callout graphics.",
    approach:
      "Combined macro product cinematography with clean 2.5D composited callouts and authoritative pacing.",
    deliverables: [
      "75s Enterprise Overview Film",
      "Website Hero Loop",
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
      {
        id: "capuf-g2",
        type: "image",
        url: "",
        caption: "Motion callout breakdown (placeholder slot)",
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
    title: "Anamorphic Previs Study (Sample)",
    categorySlug: "ai-previs",
    categoryLabel: "AI Previs & VFX",
    client: "Wings Studios Internal R&D (Sample Placeholder)",
    year: 2026,
    duration: "00:50 Previs Study",
    aspectRatio: "2.39/1",
    featured: false,
    order: 6,
    isSampleNarrative: true,
    // Intentionally empty coverImage to verify SmartImage -> MediaPlaceholder across grids & detail
    coverImage: "",
    overview:
      "Internal studio look-development study translating script pages into lens-accurate animatics before set construction.",
    brief:
      "Demonstrate how directorial framing, focal-length selection, and lighting mood can be validated days before principal photography.",
    concept:
      "Pair traditional shot-listing discipline with rapid AI concept frames and 3D camera blocking.",
    approach:
      "Generated lighting mood boards, blocked virtual 35mm and 65mm anamorphic camera moves, and packaged a shot-by-shot production bible for on-set department heads.",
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
        caption: "Concept visualization mood plate",
        aspectRatio: "4/3",
      },
      {
        id: "previs-g2",
        type: "image",
        url: "",
        caption: "Comparison live-action plate (coming soon)",
        aspectRatio: "2.39/1",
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
      "From concept to script to storyboard—we lay the creative and logistical foundation for dependable shoots.",
    description:
      "Great films are won before the camera rolls. Our Mumbai pre-production unit develops treatments, scripts, shot lists, budgets, casting, and location locks so every shoot day runs with calm precision.",
    coverImage: "/assets/pre-production.png",
    deliverables: [
      "Concept & Creative Treatment Development",
      "Scriptwriting, Shot Lists & Storyboarding",
      "Location Scouting & Permitting",
      "Casting, Styling & Production Scheduling",
    ],
    order: 1,
  },
  {
    id: "srv-production",
    slug: "production",
    number: "02",
    title: "Production",
    summary:
      "Cinema-grade camera packages, experienced Mumbai crew, and disciplined direction on set and on location.",
    description:
      "Whether shooting a multi-episode streaming series, a macro tabletop commercial, or an on-location brand anthem, our production crews scale cleanly to the brief's creative and technical demands.",
    coverImage: "/assets/production.png",
    deliverables: [
      "Principal Photography & Cinematography",
      "Multi-Camera & High-Speed Tabletop Setups",
      "Production Design, Lighting & Art Direction",
      "On-Set Direction, DIT & Live Client Village",
    ],
    order: 2,
  },
  {
    id: "srv-post-production",
    slug: "post-production",
    number: "03",
    title: "Post-Production & VFX",
    summary:
      "Editorial rhythm, CGI & VFX compositing, colour grading, and theatrical/broadcast sound finishing.",
    description:
      "Our in-house editorial and VFX artists shape narrative momentum, build seamless visual effects extensions, grade for theatrical/OTT/digital colour spaces, and master final deliverables.",
    coverImage: "/assets/post-production.png",
    deliverables: [
      "Offline & Online Narrative Editing",
      "VFX Compositing, Cleanup & Motion Graphics",
      "Colour Grading & Look Finishing",
      "Sound Design, Foley, Mixing & Multi-Format Mastering",
    ],
    order: 3,
  },
  {
    id: "srv-ai-filmmaking",
    slug: "ai-assisted-filmmaking",
    number: "04",
    title: "AI-Assisted Filmmaking",
    summary:
      "Accelerate concept visualization, storyboarding, and pre-production iteration while preserving human craft.",
    description:
      "We integrate AI tools responsibly into pre-production and look-development—allowing clients and directors to audition visual worlds, lighting schemes, and camera compositions rapidly before committing full set budgets.",
    coverImage: "/assets/ai-film.png",
    deliverables: [
      "AI-Assisted Storyboards & Animatics",
      "Lighting & Set Concept Visualization",
      "Script Breakdown & Shot Exploration",
      "Hybrid Live-Action + Generative VFX Workflows",
    ],
    workflowHighlights: [
      "Compress visual look-dev from weeks to days",
      "Align brand stakeholders on mood before shoot day",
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
    durationBadge: "Gate 01 · Brief Lock",
    description:
      "We unpack your script, brand objective, target platforms, budget parameters, and delivery dates into a clear production roadmap.",
    deliverables: [
      "Scoped Production Brief",
      "Indicative Schedule & Budget Architecture",
      "Creative Direction References",
    ],
    imageUrl: "/assets/whoweare-section.png",
    order: 1,
  },
  {
    id: "step-02",
    number: "02",
    title: "Script, Storyboard & AI Previs",
    subtitle: "Seeing the film before stepping onto the floor",
    durationBadge: "Gate 02 · Visual Blueprint",
    description:
      "Scripts are broken into shot lists, AI-assisted concept frames, casting decks, and confirmed locations so every department shares one visual blueprint.",
    deliverables: [
      "Shooting Script & Director's Treatment",
      "Storyboard / Previs Animatic",
      "Confirmed Cast, Crew & Call Sheets",
    ],
    imageUrl: "/assets/pre-production.png",
    order: 2,
  },
  {
    id: "step-03",
    number: "03",
    title: "Principal Photography",
    subtitle: "Studio-grade execution on set and location",
    durationBadge: "Gate 03 · Production",
    description:
      "Our cinematographers, gaffers, art directors, and line producers capture every scheduled setup with live monitor review and redundant media backup.",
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
    title: "Editorial, VFX & Colour Grade",
    subtitle: "Sculpting pace, atmosphere, and sonic depth",
    durationBadge: "Gate 04 · Post Suite",
    description:
      "Rough cuts progress cleanly through frame-accurate review links into VFX compositing, bespoke colour grading, original score, and sound mixing.",
    deliverables: [
      "Timecoded Client Review Cuts",
      "Final VFX Composites & Motion Titles",
      "Graded Picture & Mastered Audio Mix",
    ],
    imageUrl: "/assets/post-production.png",
    order: 4,
  },
  {
    id: "step-05",
    number: "05",
    title: "Multi-Platform Master Delivery",
    subtitle: "Broadcast, OTT, and social aspect-ratio handoff",
    durationBadge: "Gate 05 · Final Master",
    description:
      "Final QC-verified masters, aspect-ratio cutdowns (16:9, 2.39:1, 9:16, 1:1), clean splits, and archival project bundles are delivered ready for air.",
    deliverables: [
      "Master ProRes / H.264 / OTT Deliverables",
      "Platform-Specific Aspect Cutdowns",
      "Clean Textless Masters & Archival Backup",
    ],
    imageUrl: "",
    order: 5,
  },
];

export const SEED_TEAM_MEMBERS: TeamMember[] = [
  {
    id: "team-founder",
    name: "Gali Muralidhar",
    role: "Founder & Creative Director",
    bio: "With over 15 years in the Indian film industry, Gali Muralidhar has led narrative and commercial productions that pair classical storytelling discipline with modern filmmaking technology.",
    photoUrl: "/assets/galimurli.jpg",
    isFounder: true,
    order: 0,
  },
  {
    id: "team-hari",
    name: "Hari Nagendrababu",
    role: "VFX Artist & Editor",
    bio: "Shapes narrative editorial rhythm, visual effects compositing, and finishing pipelines across series and brand films.",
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
    bio: "Specializes in digital compositing, motion graphics, and post-production finishing.",
    photoUrl: "/assets/shiva.jpg",
    isFounder: false,
    order: 3,
  },
];
