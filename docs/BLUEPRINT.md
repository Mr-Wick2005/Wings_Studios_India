# Wings Studios India — Master Site & Architecture Blueprint

**Project:** Wings Studios India (`wingsstudiosindia.net`)  
**Branch:** `rebuild`  
**Design Tokens:** Obsidian `#0B0B0B` · Elevated Surface `#121212` / `#1A1A1A` · Cinematic Gold `#C9A24D` · Alabaster `#F5F5F5` · Muted Slate `#999999`  
**Typography:** `Space Grotesk` (Display / Editorial Headlines) + `Inter` (Body / UI Controls / Timecodes)  
**Backend & CMS:** Supabase PostgreSQL + Supabase Auth + Supabase Storage (`dygjlbvhcoruqntrnvtb`)  

---

## Reference Database Schema Overview

Every public page section and `/admin` control in this blueprint maps deterministically to the following normalized Supabase PostgreSQL tables (with Row-Level Security enforcing public `SELECT` on published rows and authenticated admin CRUD):

| Table | Responsibility | Key Primary / Lookup Columns |
| :--- | :--- | :--- |
| `site_settings` | Singleton row (`id = 1`) storing brand identity, contact details, social links, global SEO, and studio story copy. | `studio_name`, `tagline`, `email`, `phone`, `whatsapp`, `address_*`, `social_*`, `about_*`, `vision_*` |
| `hero_config` | Singleton row (`id = 1`) controlling the interactive 3D Hero stage, 4 scroll-beat captions, CTAs, and fallback assets. | `active_concept`, `beat_1..4_*`, `primary_cta_*`, `secondary_cta_*`, `showreel_video_url`, `fallback_image_url` |
| `projects` | Portfolio case studies (Series, Commercials/Ads, Feature Films, Music Videos, AI Productions). | `id`, `slug` (unique), `status`, `is_featured`, `sort_order`, `title`, `category`, `client_name`, `year` |
| `project_media` | Child gallery items (stills, BTS photos, breakdown clips, before/after VFX plates) belonging to a project. | `id`, `project_id` (FK), `media_type`, `url`, `poster_url`, `aspect_ratio`, `grid_span`, `caption`, `sort_order` |
| `project_credits` | Crew & department credits belonging to a project (Director, DOP, VFX Lead, Colorist, Agency, etc.). | `id`, `project_id` (FK), `role`, `person_or_company`, `url`, `sort_order` |
| `services` | End-to-end studio capabilities (Pre-Production, Production, Post-Production, AI-Assisted Filmmaking). | `id`, `slug` (unique), `service_number`, `title`, `summary`, `description`, `features` (`text[]`), `cover_media_url` |
| `process_steps` | Ordered production pipeline stages from brief to final DCP/master delivery. | `id`, `step_number`, `title`, `subtitle`, `duration_badge`, `description`, `deliverables` (`text[]`), `media_url` |
| `pillars` | Core studio principles (*Clear Storytelling*, *Technical Precision*, *Dependable Delivery*). | `id`, `icon_key`, `title`, `description`, `sort_order` |
| `stats` | Animated studio KPI counters (*50+ Projects*, *30+ Team Members*, *2020 Established*). | `id`, `numeric_value`, `prefix`, `suffix`, `label`, `sort_order` |
| `team_members` | Founder spotlight (`is_founder = true`) and core creative/technical leadership cards. | `id`, `name`, `role`, `bio`, `photo_url`, `is_founder`, `linkedin_url`, `imdb_url`, `is_active`, `sort_order` |
| `client_logos` | Partner, brand, agency, and streaming-platform logos for monochrome gold-hover marquees. | `id`, `name`, `logo_url`, `website_url`, `is_active`, `sort_order` |
| `testimonials` | Client & agency producer endorsements optionally linked to a specific `project_id`. | `id`, `quote`, `author_name`, `author_role`, `company`, `project_id` (nullable FK), `is_featured`, `sort_order` |
| `inquiries` | Inbound project briefs & contact submissions captured directly into Supabase (with email webhook notification). | `id`, `name`, `email`, `phone`, `company`, `project_type`, `budget_range`, `timeline`, `message`, `status` |
| `legal_pages` | Markdown/rich-text legal documents keyed by `slug` (`privacy`, `terms`). | `id`, `slug`, `title`, `effective_date`, `content_markdown`, `updated_at` |
| `media_assets` | Central registry of uploaded Supabase Storage files with dimensions, byte size, alt text, and usage tracking. | `id`, `storage_path`, `public_url`, `mime_type`, `width`, `height`, `size_bytes`, `alt_text` |

---

## 1. Sitemap & Route Architecture

```text
wingsstudiosindia.net
├── /                     Home (Interactive 3D World Hero + Curated Studio Showcase)
├── /work                 Work Index (Filterable Portfolio Archive & Showreel Trigger)
│   └── /work/:slug       Project Detail (Full Cinematic Case Study, Credits & Stills)
├── /services             Services (End-to-End Production & AI Filmmaking Capabilities)
├── /about                About (Studio Story, Core Pillars, Founder, Team & Partners)
├── /process              Process (5-Stage Production Pipeline & AI Acceleration Workflow)
├── /contact              Contact (Project Brief Intake Form, Direct Studio Coordinates)
├── /privacy              Privacy Policy (DPDP Act / GDPR Compliant Data & Cookie Notice)
├── /*                    404 Not Found (Out-of-Frame Slate Recovery Screen)
│
└── /admin                [HIDDEN — noindex, nofollow, unlinked in public UI, Auth-gated]
    ├── /admin/login      Supabase Auth Gate (Email + Password / Magic OTP)
    ├── /admin            Dashboard Overview & Unread Inquiries Snapshot
    ├── /admin/settings   Global Brand, Contact, Socials & Default SEO
    ├── /admin/home       3D Hero Director, Beat Copy & Featured Curation
    ├── /admin/projects   Work Catalogue & Case Study Editor (+ Media & Credits)
    ├── /admin/services   Services & AI Workflow Capabilities Editor
    ├── /admin/process    Process Pipeline Steps Editor
    ├── /admin/about      Studio Story, Stats, Pillars & Team Members Manager
    ├── /admin/clients    Client Logos & Testimonials Manager
    ├── /admin/inquiries  Inbound Briefs & Contact Inbox
    └── /admin/legal      Privacy / Legal Markdown Editor & Media Library
```

| Route | Page Name | Shell Layout | SEO Indexing | Primary Conversion Goal |
| :--- | :--- | :--- | :--- | :--- |
| `/` | Home | Public Chrome (Sticky Glass Navbar + Footer) | `index, follow` | Watch Showreel / Explore Featured Work / Start a Brief |
| `/work` | Work | Public Chrome | `index, follow` | Filter by format & click through to `/work/:slug` |
| `/work/:slug` | Project Detail | Public Chrome + Sticky Next-Project Bar | `index, follow` | Watch full piece, inspect craft, launch similar project brief |
| `/services` | Services | Public Chrome | `index, follow` | Match client need to capability & jump to scoped `/contact?service=` |
| `/about` | About | Public Chrome | `index, follow` | Establish studio trust, Mumbai pedigree, leadership & scale |
| `/process` | Process | Public Chrome | `index, follow` | De-risk production timelines, budget clarity & AI-assisted speed |
| `/contact` | Contact | Public Chrome (Distraction-trimmed footer) | `index, follow` | Submit qualified production brief (`inquiries` row + notification) |
| `/privacy` | Privacy | Public Chrome (Editorial narrow measure) | `index, follow` | Transparent legal & data-handling compliance |
| `*` | 404 | Public Chrome (Minimal dark stage) | `noindex` | Recover lost visitor back to `/` or `/work` in one click |
| `/admin/*` | Admin Panel | Authenticated Sidebar Workspace Shell | `noindex, nofollow` | Self-service editing of 100% of site copy, media, ordering & briefs |

---

## 2. Page-by-Page Breakdown & Database Field Mapping

### 2.1 Home (`/`)
**Purpose:** Establish immediate world-class cinematic authority through a scroll-driven 3D optical world, surface Wings Studios India's strongest productions within two scrolls, communicate our traditional-plus-AI production edge, and funnel producers/brands toward `/work` or `/contact`.

| Order | Section | Experience Summary | Database Fields Feeding Section |
| :---: | :--- | :--- | :--- |
| 1 | **3D Interactive World Hero (4-Beat Pinned Stage)** | Full-viewport R3F optical world scrubbed across 4 beats with overlaid headline beats, primary CTA, and showreel modal trigger (static/mobile graceful fallback). | `hero_config.active_concept`, `hero_config.eyebrow`, `hero_config.beat_1_headline`, `hero_config.beat_1_subcopy`, `hero_config.beat_2_caption`, `hero_config.beat_3_caption`, `hero_config.beat_4_caption`, `hero_config.primary_cta_label`, `hero_config.primary_cta_url`, `hero_config.secondary_cta_label`, `hero_config.showreel_video_url`, `hero_config.showreel_poster_url`, `hero_config.fallback_image_url` |
| 2 | **Client & Platform Marquee** | Infinite pause-on-hover monochrome logo strip of brands, agencies, and OTT platforms. | `client_logos.name`, `client_logos.logo_url`, `client_logos.website_url`, `client_logos.sort_order` (filtered by `is_active = true`) |
| 3 | **Showreel & Studio Manifesto Strip** | Editorial statement + embedded `2.39:1` interactive reel preview card + 3 animated KPI counters. | `site_settings.about_eyebrow`, `site_settings.about_headline`, `site_settings.about_summary`, `hero_config.showreel_video_url`, `hero_config.showreel_poster_url`, `stats.numeric_value`, `stats.prefix`, `stats.suffix`, `stats.label` |
| 4 | **Featured Work Asymmetric Bento** | Curated 4–5 flagship projects in an asymmetric `16:9` + `4:5` bento grid with hover video-loop previews and category tags. | `projects.slug`, `projects.title`, `projects.category`, `projects.client_name`, `projects.year`, `projects.thumbnail_landscape_url`, `projects.thumbnail_portrait_url`, `projects.preview_loop_url`, `projects.short_logline` (`WHERE status = 'published' AND is_featured = true ORDER BY featured_order ASC`) |
| 5 | **Capabilities Snapshot (4 Interactive Slates)** | Interactive accordion/tilt cards for Pre-Production, Production, Post-Production, and AI-Assisted Filmmaking linking to `/services`. | `services.service_number`, `services.slug`, `services.title`, `services.summary`, `services.features`, `services.cover_media_url` (`WHERE is_active = true ORDER BY sort_order ASC`) |
| 6 | **AI-Assisted Filmmaking Edge** | Split editorial feature contrasting concept-to-set speed with human directorial craft (no cliché robot art). | `site_settings.ai_section_eyebrow`, `site_settings.ai_section_headline`, `site_settings.ai_section_body`, `site_settings.ai_section_media_url`, `site_settings.ai_highlights_json` |
| 7 | **Core Principles (3 Pillars)** | Three precision-bordered cards highlighting *Clear Storytelling*, *Technical Precision*, and *Dependable Delivery*. | `pillars.icon_key`, `pillars.title`, `pillars.description`, `pillars.sort_order` |
| 8 | **Producer Endorsement / Vision Quote** | High-contrast pull-quote / testimonial carousel with gold optical rule dividers. | `site_settings.vision_quote`, `site_settings.vision_subtext`, `testimonials.quote`, `testimonials.author_name`, `testimonials.author_role`, `testimonials.company` (`WHERE is_featured = true`) |
| 9 | **Closing Callboard CTA Banner** | Full-bleed dark-gold rimmed conversion block inviting scripts, decks, and commercial briefs. | `site_settings.cta_banner_eyebrow`, `site_settings.cta_banner_headline`, `site_settings.cta_banner_button_label`, `site_settings.email`, `site_settings.phone` |

---

### 2.2 Work (`/work`)
**Purpose:** Let creative directors, brand managers, and agency producers rapidly filter and evaluate Wings Studios India's body of work across Commercials/Ads, Series, Films, Music Videos, and AI-Assisted Productions without friction.

| Order | Section | Experience Summary | Database Fields Feeding Section |
| :---: | :--- | :--- | :--- |
| 1 | **Archive Header & Showreel Pill** | Large `Space Grotesk` display title, total published work count badge, and instant "Play Studio Reel" modal button. | `site_settings.work_page_eyebrow`, `site_settings.work_page_headline`, `site_settings.work_page_subcopy`, `hero_config.showreel_video_url`, `COUNT(projects.id)` |
| 2 | **Sticky Category & Format Filter Bar** | Shared-layout (`layoutId`) filter pills (`All`, `Series`, `Commercials / Ads`, `Films`, `Music Videos`, `AI Previs & VFX`) + view toggle (Editorial Grid vs Index List). | Distinct `projects.category` values (`WHERE status = 'published'`) |
| 3 | **Portfolio Showcase Grid** | Responsive 2-column editorial grid (with full-width featured hero card every 5th item); pointer hover crossfades poster still into muted `720p` preview loop with runtime & year timecode badge. | `projects.slug`, `projects.title`, `projects.category`, `projects.client_name`, `projects.year`, `projects.duration_label`, `projects.thumbnail_landscape_url`, `projects.preview_loop_url`, `projects.short_logline`, `projects.sort_order` |
| 4 | **Project Brief Prompt Strip** | Compact conversion footer: *"Have a script or campaign deck in development?"* → `/contact`. | `site_settings.cta_banner_headline`, `site_settings.cta_banner_button_label` |

---

### 2.3 Project Detail (`/work/:slug`)
**Purpose:** Present an authoritative director's case study—letting the film/commercial breathe first in a distraction-free cinema player, followed by production metadata, creative narrative, behind-the-scenes visual proof, and full department credits.

| Order | Section | Experience Summary | Database Fields Feeding Section |
| :---: | :--- | :--- | :--- |
| 1 | **Cinema Stage Player & Title Slate** | Full-bleed widescreen video player (`16:9` or `2.39:1` letterbox-aware) with custom gold scrubber/play overlay, breadcrumb (`Work / Category`), project title, and logline. | `projects.title`, `projects.category`, `projects.short_logline`, `projects.video_url`, `projects.video_provider`, `projects.hero_poster_url`, `projects.aspect_ratio` |
| 2 | **Production Metadata Callsheet Strip** | 4–5 structured metadata columns: Client, Year, Format/Runtime, Deliverables, Tech/Workflow tags. | `projects.client_name`, `projects.year`, `projects.duration_label`, `projects.deliverables_summary`, `projects.workflow_tags` (`text[]`) |
| 3 | **Case Study Narrative (Brief → Craft → Outcome)** | Two-column editorial narrative detailing the creative challenge, directorial/technical execution, and impact. | `projects.challenge_body`, `projects.approach_body`, `projects.outcome_body` |
| 4 | **Frames, Stills & BTS Breakdown Gallery** | Modular bento/masonry gallery supporting high-res colour-graded frames, BTS set photography, and short VFX breakdown loops with lightbox zoom. | `project_media.media_type`, `project_media.url`, `project_media.poster_url`, `project_media.aspect_ratio`, `project_media.grid_span`, `project_media.caption`, `project_media.sort_order` |
| 5 | **Client Testimonial Callout** *(Conditional)* | Rendered automatically when a featured testimonial is linked to `project.id`. | `testimonials.quote`, `testimonials.author_name`, `testimonials.author_role`, `testimonials.company` (`WHERE project_id = projects.id`) |
| 6 | **Credits Roll** | Clean two-column typographic credits table (Director, Producer, DOP, Editor, VFX Artists, Sound). | `project_credits.role`, `project_credits.person_or_company`, `project_credits.url`, `project_credits.sort_order` |
| 7 | **Next / Related Project Curtain** | Full-width hover-preview card advancing sequentially to the next published project + "Commission Similar Work" button (`/contact?project=:slug`). | Next row's `projects.slug`, `projects.title`, `projects.category`, `projects.thumbnail_landscape_url` |

---

### 2.4 Services (`/services`)
**Purpose:** Articulate Wings Studios India's end-to-end production stack so clients understand they can hire the studio for full turnkey execution or specialized units (e.g., AI Previs or Post/VFX).

| Order | Section | Experience Summary | Database Fields Feeding Section |
| :---: | :--- | :--- | :--- |
| 1 | **Capabilities Hero** | Editorial headline framing integrated Mumbai film craft + modern pipeline speed, with quick anchor jumps (`01`–`04`). | `site_settings.services_page_eyebrow`, `site_settings.services_page_headline`, `site_settings.services_page_subcopy` |
| 2 | **Deep-Dive Service Chapters (`01`–`04`)** | Alternating sticky-media chapters for Pre-Production, Production, Post-Production, and AI-Assisted Filmmaking with deliverables checklists and linked sample projects. | `services.service_number`, `services.slug`, `services.title`, `services.summary`, `services.description`, `services.features` (`text[]`), `services.cover_media_url`, `services.cta_label`, plus related `projects.slug` / `projects.title` |
| 3 | **AI-Assisted Filmmaking Architecture Matrix** | Concrete comparison showing how AI Storyboarding, Previs, and Shot Planning compress pre-production cycles while live-action cinematography & human grading preserve soul. | `site_settings.ai_section_headline`, `site_settings.ai_section_body`, `site_settings.ai_highlights_json`, `site_settings.ai_section_media_url` |
| 4 | **Engagement Models & Scoped CTA** | Three clear ways to work together (*Turnkey Film/Campaign*, *Production Partner / Line Production*, *Post & VFX Unit*) linking to `/contact?service=<slug>`. | `site_settings.engagement_models_json`, `site_settings.cta_banner_button_label` |

---

### 2.5 About (`/about`)
**Purpose:** Humanize the studio—showcasing Mumbai roots, founder Gali Muralidhar's 15+ years of industry leadership, the VFX/creative team, studio philosophy, and measurable track record.

| Order | Section | Experience Summary | Database Fields Feeding Section |
| :---: | :--- | :--- | :--- |
| 1 | **Studio Manifesto & Atmosphere Frame** | Editorial opener + widescreen studio/on-set hero still + studio origin narrative. | `site_settings.about_eyebrow`, `site_settings.about_headline`, `site_settings.about_summary`, `site_settings.about_story_markdown`, `site_settings.about_hero_image_url` |
| 2 | **By-The-Numbers KPI Bar** | Animated tabular-numeral counters (*50+ Projects*, *30+ Team Members*, *2020 Established*, etc.). | `stats.numeric_value`, `stats.prefix`, `stats.suffix`, `stats.label`, `stats.sort_order` |
| 3 | **Core Principles (Pillars)** | Three architectural cards (*Clear Storytelling*, *Technical Precision*, *Dependable Delivery*). | `pillars.icon_key`, `pillars.title`, `pillars.description`, `pillars.sort_order` |
| 4 | **Vision Statement Stage** | High-contrast typographic quote block with subtle reactive geometric backdrop. | `site_settings.vision_eyebrow`, `site_settings.vision_quote`, `site_settings.vision_subtext` |
| 5 | **Founder Spotlight** | Asymmetric `4:5` portrait + biography of founder Gali Muralidhar (grayscale-to-colour optical reveal on hover). | `team_members.name`, `team_members.role`, `team_members.bio`, `team_members.photo_url`, `team_members.linkedin_url`, `team_members.imdb_url` (`WHERE is_founder = true AND is_active = true`) |
| 6 | **Creative & Technical Leadership Grid** | `4:5` portrait cards for core team members (VFX, Editing, Business Development, Direction). | `team_members.name`, `team_members.role`, `team_members.bio`, `team_members.photo_url`, `team_members.sort_order` (`WHERE is_founder = false AND is_active = true`) |
| 7 | **Brands & Partners Wall + Contact CTA** | Grid of partner logos + link to `/contact`. | `client_logos.name`, `client_logos.logo_url`, `client_logos.website_url` |

---

### 2.6 Process (`/process`)
**Purpose:** Give executive producers and first-time brand clients total confidence in how Wings Studios India takes an idea from initial brief to final colour-graded master on time and on budget.

| Order | Section | Experience Summary | Database Fields Feeding Section |
| :---: | :--- | :--- | :--- |
| 1 | **Pipeline Overview Hero** | Editorial introduction explaining our 5-gate studio discipline and transparent milestone sign-offs. | `site_settings.process_page_eyebrow`, `site_settings.process_page_headline`, `site_settings.process_page_subcopy` |
| 2 | **Interactive 5-Stage Timecode Timeline** | Scroll-scrubbed vertical/pinned filmstrip stepping through `01 Discovery & Brief`, `02 Script & AI Previs`, `03 Principal Photography`, `04 Edit, VFX & Grade`, `05 Master Delivery` with concrete client deliverables per gate. | `process_steps.step_number`, `process_steps.title`, `process_steps.subtitle`, `process_steps.duration_badge`, `process_steps.description`, `process_steps.deliverables` (`text[]`), `process_steps.media_url`, `process_steps.sort_order` |
| 3 | **Quality & Delivery Guarantees** | Three concrete operational commitments ( milestone review links, colour/audio broadcast specs, archive retention) + "Book a Discovery Call" CTA. | `pillars.title`, `pillars.description`, `site_settings.cta_banner_headline`, `site_settings.cta_banner_button_label` |

---

### 2.7 Contact (`/contact`)
**Purpose:** Convert high-intent visitors with a low-friction, structured production brief form while offering immediate direct channels (email, phone, Mumbai studio address) for urgent agency calls.

| Order | Section | Experience Summary | Database Fields Feeding Section |
| :---: | :--- | :--- | :--- |
| 1 | **Contact Header & Availability Badge** | Warm editorial invitation (*"Let's Create Together"*) + current production booking status pill (e.g., *"Booking Q1/Q2 Productions — Mumbai & Worldwide"*). | `site_settings.contact_eyebrow`, `site_settings.contact_headline`, `site_settings.contact_subcopy`, `site_settings.availability_badge` |
| 2 | **Structured Production Brief Form** | Accessible `FieldGroup` form with service/project-type chips, optional budget & timeline selectors, message textarea, honeypot/rate-limit protection, and persisted database write (`INSERT INTO inquiries`) + email webhook. | Writes to: `inquiries.name`, `inquiries.email`, `inquiries.phone`, `inquiries.company`, `inquiries.project_type`, `inquiries.budget_range`, `inquiries.timeline`, `inquiries.message`, `inquiries.source_url` |
| 3 | **Direct Studio Coordinates & Socials** | Direct clickable email (`info@wingsstudiosindia.net`), phone, WhatsApp quick-link, Andheri East Mumbai studio address + dark-styled map link, and social channels. | Reads from: `site_settings.email`, `site_settings.phone`, `site_settings.whatsapp`, `site_settings.address_lines`, `site_settings.google_maps_url`, `site_settings.social_instagram`, `site_settings.social_youtube`, `site_settings.social_linkedin`, `site_settings.social_facebook`, `site_settings.social_x` |

---

### 2.8 Privacy (`/privacy`)
**Purpose:** Satisfy legal, corporate procurement, and ad-platform compliance requirements regarding inquiry form PII, analytics cookies, and embedded video players.

| Order | Section | Experience Summary | Database Fields Feeding Section |
| :---: | :--- | :--- | :--- |
| 1 | **Document Header & Effective Date** | Clean typographic title, last-updated timestamp, and table-of-contents anchors. | `legal_pages.title`, `legal_pages.effective_date`, `legal_pages.updated_at` (`WHERE slug = 'privacy'`) |
| 2 | **Legal Prose Body** | Readable `68ch` max-measure Markdown content covering data collected (`inquiries`), third-party processors (Supabase, video CDN), retention, and contact officer email. | `legal_pages.content_markdown`, `site_settings.email`, `site_settings.address_lines` |

---

### 2.9 404 Not Found (`*`)
**Purpose:** Turn a broken URL into an on-brand cinematic beat ("Scene Missing / Frame Out of Range") that routes visitors straight back to Featured Work or Home.

| Order | Section | Experience Summary | Database Fields Feeding Section |
| :---: | :--- | :--- | :--- |
| 1 | **Out-of-Frame Slate** | Monospace timecode `ERR // 00:04:04:00`, bold headline (*"This Scene Was Left in the Edit Suite"*), primary CTA (`Return to Home`), secondary CTA (`Browse Selected Work`), plus 2 latest featured project cards. | Static copy + optional top 2 rows from `projects.slug`, `projects.title`, `projects.thumbnail_landscape_url` (`WHERE is_featured = true`) |

---

### 2.10 Hidden Admin Panel (`/admin`)
**Purpose:** Empower the Wings Studios India team to update every headline, upload new projects/reels, reorder team members, tweak 3D hero beat text, and triage client inquiries without touching code or redeploying.

| Order | Section | Experience Summary | Database Fields Feeding Section |
| :---: | :--- | :--- | :--- |
| 1 | **Auth Gate (`/admin/login`)** | Minimal dark login card backed by Supabase Auth (session JWT verified against admin user allowlist / RLS policy). | `auth.users` |
| 2 | **Workspace Shell & 10 Management Screens** | Persistent left sidebar navigation, unsaved-changes guard, live preview links, Supabase Storage drag-and-drop uploader, and CRUD forms across all tables. | Reads & writes all 15 public tables detailed in **Section 7 (Admin Panel Spec)**. |

---

## 3. Mobile & Desktop Wireframes (Text / ASCII)

### 3.1 Home (`/`)

#### Desktop (`1440px` — 12-Column Grid)
```text
+------------------------------------------------------------------------------+
| [LOGO] WINGS STUDIOS          Work  Services  About  Process  [Start a Brief]|
+------------------------------------------------------------------------------+
|                                                                              |
|   [ FULL-VIEWPORT INTERACTIVE 3D OPTICAL WORLD — PINNED 4-BEAT STAGE ]       |
|                                                                              |
|   MUMBAI  //  FILM & DIGITAL PRODUCTION                      ( 3D Anamorphic |
|   STORIES ENGINEERED                                           Glass Lens,   |
|   FOR THE BIG FRAME.                                           Light Beams & |
|   End-to-end cinema, commercial & AI-accelerated craft.        Neural Paths )|
|                                                                              |
|   [ > Watch 2026 Showreel ]   [ Explore Selected Work -> ]                   |
|                                                                              |
|   BEAT 01 ----o------------ 02 ------------ 03 ------------ 04   SCROLL v    |
+------------------------------------------------------------------------------+
| TRUSTED BY   [ BRAND 1 ]   [ BRAND 2 ]   [ BRAND 3 ]   [ BRAND 4 ]   [ ... ] |
+------------------------------------------------------------------------------+
| WHO WE ARE                                  +------------------------------+ |
| A Fully Integrated Film Studio              |  2.39:1 SHOWREEL PREVIEW     | |
| Mumbai-born production house blending       |         [ ( > ) ]            | |
| directorial craft with modern pipelines.    +------------------------------+ |
| | 50+ Projects   | 30+ Crew   | Est. 2020                                    |
+------------------------------------------------------------------------------+
| SELECTED WORK                                            [ View All Work -> ]|
| +-----------------------------------------+ +------------------------------+ |
| | FEATURED 01 (16:9 Wide Bento)           | | FEATURED 02 (4:5 Tall Slate) | |
| | [ Hover Muted Video Loop ]              | |                              | |
| | LANKASUR  //  Series  //  2025          | | BEANIES COFFEE // Ads        | |
| +-----------------------------------------+ |                              | |
| +--------------------+ +------------------+ |                              | |
| | FEATURED 03 (16:9) | | FEATURED 04      | +------------------------------+ |
| | FLEXY // Ads       | | MUSSC // Ads     |                                  |
| +--------------------+ +------------------+                                  |
+------------------------------------------------------------------------------+
| END-TO-END PRODUCTION                                                        |
| +----------------+ +----------------+ +----------------+ +-----------------+ |
| | 01 Pre-Prod    | | 02 Production  | | 03 Post & VFX  | | 04 AI Filmmaking| |
| | Script & Board | | Set & Camera   | | Grade & Sound  | | Previs & Speed  | |
| +----------------+ +----------------+ +----------------+ +-----------------+ |
+------------------------------------------------------------------------------+
| +----------------------------------+  THE FUTURE OF PRODUCTION               |
| | 4:3 OPTICAL / PREVIS BREAKDOWN   |  AI-Assisted Filmmaking                 |
| | VISUAL SLATE                     |  * AI Storyboarding                     |
| |                                  |  * Concept Previsualization             |
| +----------------------------------+  * Accelerated Turnaround               |
+------------------------------------------------------------------------------+
| OUR CORE PRINCIPLES                                                          |
| [ 01 Clear Storytelling ]  [ 02 Technical Precision ] [ 03 Dependable Deliv ]|
+------------------------------------------------------------------------------+
|        "To build a future-ready creative studio blending cinematic           |
|                     tradition with emerging technology."                     |
+------------------------------------------------------------------------------+
| READY TO ROLL?   Let's bring your script or campaign to life.  [Contact Us->]|
+------------------------------------------------------------------------------+
| [LOGO] WINGS STUDIOS INDIA    © 2026    Instagram YouTube LinkedIn   Privacy |
+------------------------------------------------------------------------------+
```

#### Mobile (`390px` — 4-Column Stack)
```text
+------------------------------------+
| [LOGO] WINGS           [Menu ===]  |
+------------------------------------+
|                                    |
|   [ SIMPLIFIED 3D / POSTER STAGE ] |
|        ( Glass Lens + Beam )       |
|                                    |
|  MUMBAI // FILM PRODUCTION         |
|  STORIES ENGINEERED                |
|  FOR THE BIG FRAME.                |
|                                    |
|  [   > Watch 2026 Showreel      ]  |
|  [   Explore Selected Work ->   ]  |
|  ---o---- 01 / 04                  |
+------------------------------------+
| [ BRAND 1 ] [ BRAND 2 ] [ BRAND 3 ]|
+------------------------------------+
| WHO WE ARE                         |
| A Fully Integrated Film Studio     |
| +--------------------------------+ |
| | 16:9 SHOWREEL PREVIEW  [ (>) ] | |
| +--------------------------------+ |
| | 50+        | 30+      | 2020     |
| | Projects   | Crew     | Est.     |
+------------------------------------+
| SELECTED WORK                      |
| +--------------------------------+ |
| | 16:9 CARD: LANKASUR (Series)   | |
| +--------------------------------+ |
| +--------------------------------+ |
| | 16:9 CARD: BEANIES COFFEE      | |
| +--------------------------------+ |
| +--------------------------------+ |
| | 16:9 CARD: FLEXY (Ads)         | |
| +--------------------------------+ |
| [       View All Work ->         ] |
+------------------------------------+
| SERVICES (Accordion / Stack)       |
| [ 01 Pre-Production            v ] |
| [ 02 Production                v ] |
| [ 03 Post-Production & VFX     v ] |
| [ 04 AI-Assisted Filmmaking    v ] |
+------------------------------------+
| AI-ASSISTED FILMMAKING             |
| [ 4:3 Breakdown Visual ]           |
| * AI Storyboarding                 |
| * Concept Previsualization         |
| * Smart Workflows                  |
+------------------------------------+
| CORE PRINCIPLES                    |
| [ Clear Storytelling             ] |
| [ Technical Precision            ] |
| [ Dependable Delivery            ] |
+------------------------------------+
| "To build a future-ready creative  |
|  studio..."                        |
+------------------------------------+
| READY TO ROLL?                     |
| [     Start a Project Brief ->   ] |
+------------------------------------+
| [LOGO] WINGS STUDIOS               |
| Social Icons  |  Privacy  | © 2026 |
+------------------------------------+
```

---

### 3.2 Work (`/work`)

#### Desktop (`1440px`)
```text
+------------------------------------------------------------------------------+
| [LOGO] WINGS STUDIOS          [Work] Services  About  Process [Start a Brief]|
+------------------------------------------------------------------------------+
| OUR WORK                                                                     |
| Selected Productions (18)                          [ (>) Play Studio Reel ]  |
+------------------------------------------------------------------------------+
| STICKY FILTER:  (• All )  ( Series )  ( Ads )  ( Films )  ( Music )  ( AI )  |
+------------------------------------------------------------------------------+
| +-----------------------------------+  +-----------------------------------+ |
| | 16:9 THUMB / HOVER LOOP           |  | 16:9 THUMB / HOVER LOOP           | |
| |                                   |  |                                   | |
| | [01:30]                           |  | [00:45]                           | |
| +-----------------------------------+  +-----------------------------------+ |
| LANKASUR                  Series·2025  BEANIES COFFEE               Ads·2025 |
| Mythological thriller series           High-craft tabletop commercial        |
|                                                                              |
| +--------------------------------------------------------------------------+ |
| | 2.39:1 FEATURED SPOTLIGHT CARD (Full-Span Editorial Highlight)           | |
| | FLEXY — National Brand Film                              [ Watch Case ->]| |
| +--------------------------------------------------------------------------+ |
|                                                                              |
| +-----------------------------------+  +-----------------------------------+ |
| | 16:9 THUMB / HOVER LOOP           |  | 16:9 THUMB / HOVER LOOP           | |
| +-----------------------------------+  +-----------------------------------+ |
| MUSSC                        Ads·2024  CAPUF-EMBEDDED               Ads·2024 |
+------------------------------------------------------------------------------+
| Have a script or campaign brief?                     [ Commission a Film -> ]|
+------------------------------------------------------------------------------+
```

#### Mobile (`390px`)
```text
+------------------------------------+
| [LOGO] WINGS           [Menu ===]  |
+------------------------------------+
| OUR WORK                           |
| Selected Productions (18)          |
| [     (>) Play Studio Reel       ] |
+------------------------------------+
| [(•All)] [Series] [Ads] [Films] -> |  <-- Horizontal swipe pills
+------------------------------------+
| +--------------------------------+ |
| | 16:9 POSTER          [01:30]   | |
| +--------------------------------+ |
| LANKASUR               Series·2025 |
| Mythological thriller series       |
|                                    |
| +--------------------------------+ |
| | 16:9 POSTER          [00:45]   | |
| +--------------------------------+ |
| BEANIES COFFEE            Ads·2025 |
| High-craft tabletop commercial     |
|                                    |
| +--------------------------------+ |
| | 16:9 POSTER          [01:00]   | |
| +--------------------------------+ |
| FLEXY                     Ads·2024 |
+------------------------------------+
| Have a campaign brief?             |
| [     Commission a Film ->       ] |
+------------------------------------+
```

---

### 3.3 Project Detail (`/work/:slug`)

#### Desktop (`1440px`)
```text
+------------------------------------------------------------------------------+
| [LOGO] WINGS STUDIOS          Work  Services  About  Process  [Start a Brief]|
+------------------------------------------------------------------------------+
| <- Back to Work   //   SERIES                                                |
| LANKASUR                                                                     |
| A dark mythological thriller blending live-action scale with VFX worldbuild. |
| +--------------------------------------------------------------------------+ |
| |                                                                          | |
| |                   16:9 / 2.39:1 MASTER CINEMA PLAYER                     | |
| |                              [ ( > PLAY ) ]                              | |
| |                                                                          | |
| | [||] 00:18 / 02:14  ====================================o--------- [FS]  | |
| +--------------------------------------------------------------------------+ |
| | CLIENT          | YEAR      | FORMAT & RUNTIME | WORKFLOW                | |
| | OTT Original    | 2025      | Series · 8 Eps   | Anamorphic · VFX · AI   | |
+------------------------------------------------------------------------------+
| THE BRIEF & CHALLENGE                  DIRECTORIAL & TECHNICAL EXECUTION     |
| Two-paragraph overview of narrative    How previsualization, set lighting,   |
| scope, visual language, and schedule   and compositing pipelines delivered   |
| constraints.                           feature-grade frames on schedule.     |
+------------------------------------------------------------------------------+
| FRAMES & BEHIND THE SCENES                                                   |
| +-----------------------------------------------+ +------------------------+ |
| | 16:9 GRADED MASTER STILL 01                   | | 4:5 ON-SET BTS STILL   | |
| +-----------------------------------------------+ |                        | |
| +-----------------------+ +---------------------+ |                        | |
| | 16:9 VFX WIRE / COMP  | | 16:9 GRADED STILL 02| +------------------------+ |
| +-----------------------+ +---------------------+                            |
+------------------------------------------------------------------------------+
| CREDITS                                                                      |
| Director ............ Gali Muralidhar   VFX & Edit ...... Hari Nagendrababu  |
| Production House .... Wings Studios     VFX & Edit ...... Shiva              |
+------------------------------------------------------------------------------+
| NEXT PROJECT ->   BEANIES COFFEE (Ads)             [ Start Similar Brief -> ]|
+------------------------------------------------------------------------------+
```

#### Mobile (`390px`)
```text
+------------------------------------+
| <- Work                [Menu ===]  |
+------------------------------------+
| SERIES                             |
| LANKASUR                           |
| Dark mythological thriller...      |
| +--------------------------------+ |
| |  16:9 MASTER VIDEO PLAYER      | |
| |           [ ( > ) ]            | |
| +--------------------------------+ |
| CLIENT: OTT Original   YEAR: 2025  |
| FORMAT: Series         TECH: VFX   |
+------------------------------------+
| THE CHALLENGE                      |
| Narrative scope & visual goals...  |
|                                    |
| EXECUTION & OUTCOME                |
| Previs, lighting & VFX pipeline... |
+------------------------------------+
| FRAMES & BEHIND THE SCENES         |
| +--------------------------------+ |
| | 16:9 GRADED STILL 01           | |
| +--------------------------------+ |
| +---------------+ +--------------+ |
| | 4:5 BTS 01    | | 4:5 BTS 02   | |
| +---------------+ +--------------+ |
| +--------------------------------+ |
| | 16:9 VFX BREAKDOWN LOOP        | |
| +--------------------------------+ |
+------------------------------------+
| CREDITS                            |
| Director         Gali Muralidhar   |
| VFX & Edit       Hari Nagendrababu |
| VFX & Edit       Shiva             |
+------------------------------------+
| NEXT PROJECT                       |
| [   BEANIES COFFEE (Ads) ->      ] |
| [   Start Similar Brief ->       ] |
+------------------------------------+
```

---

### 3.4 Contact (`/contact`)

#### Desktop (`1440px`)
```text
+------------------------------------------------------------------------------+
| [LOGO] WINGS STUDIOS          Work  Services  About  Process  [Contact]      |
+------------------------------------------------------------------------------+
| GET IN TOUCH                                  [• Booking Q1/Q2 Productions ] |
| Let's Create Together                                                        |
+------------------------------------------------------------------------------+
| +-----------------------------------------+  STUDIO COORDINATES              |
| | YOUR NAME *        WORK EMAIL *         |                                  |
| | [________________] [__________________] |  EMAIL                           |
| |                                         |  info@wingsstudiosindia.net      |
| | PHONE / WHATSAPP   COMPANY / AGENCY     |                                  |
| | [________________] [__________________] |  PHONE / WHATSAPP                |
| |                                         |  +91 99678 92939                 |
| | WHAT ARE WE PRODUCING? *                |                                  |
| | (• Commercial/Ad) ( Series/Film )       |  MUMBAI STUDIO                   |
| | ( Post & VFX )    ( AI Previs )         |  201, 2nd Floor, ACME Plaza No 2 |
| |                                         |  Opp. Sangam Cinema,             |
| | INDICATIVE BUDGET     TARGET TIMELINE   |  Andheri Kurla Rd, Andheri East  |
| | [ Select Range  v ]   [ Select Window v]|  Mumbai, Maharashtra             |
| |                                         |  [ Open in Google Maps -> ]      |
| | PROJECT BRIEF / SCRIPT LINK *           |  ------------------------------- |
| | [                                     ] |  FOLLOW US                       |
| | [                                     ] |  [IG]  [YT]  [IN]  [FB]  [X]     |
| |                                         |                                  |
| | [      SEND PRODUCTION BRIEF ->       ] |  RESPONSE SLA                    |
| | Protected by privacy policy.            |  Producer reply within 24 hours. |
| +-----------------------------------------+                                  |
+------------------------------------------------------------------------------+
```

#### Mobile (`390px`)
```text
+------------------------------------+
| [LOGO] WINGS           [Menu ===]  |
+------------------------------------+
| [• Booking Q1/Q2 Productions ]     |
| GET IN TOUCH                       |
| Let's Create Together              |
+------------------------------------+
| QUICK ACTIONS                      |
| [ Call Studio ]  [ Email Direct ]  |
+------------------------------------+
| YOUR NAME *                        |
| [________________________________] |
| WORK EMAIL *                       |
| [________________________________] |
| PHONE / WHATSAPP                   |
| [________________________________] |
| PROJECT TYPE *                     |
| [(•Commercial)] [Film/Series]      |
| [Post & VFX]    [AI Previs]        |
| BUDGET RANGE                       |
| [ Select Indicative Range      v ] |
| PROJECT BRIEF / DECK LINK *        |
| [                                ] |
| [                                ] |
| [    SEND PRODUCTION BRIEF ->    ] |
+------------------------------------+
| MUMBAI STUDIO                      |
| 201, 2nd Floor, ACME Plaza No 2    |
| Opp. Sangam Cinema, Andheri East   |
| [ Open in Google Maps -> ]         |
|                                    |
| info@wingsstudiosindia.net         |
| [IG]   [YT]   [IN]   [FB]   [X]    |
+------------------------------------+
```

---

## 4. Hero Storyboard — Full Interactive 3D Floating Film-Production World

**Creative Guardrails:**  
- **Zero literal robots, zero glowing brains, zero stock sci-fi HUD clichés, zero generic stock AI renders.**  
- The 3D world treats **cinema optics and intelligent previsualization as physical light architecture**: precision crown/flint optical glass, brushed black-anodized metal aperture rings with subtle `#C9A24D` gold chamfer reflections, collimated volumetric light cones, silver-halide dust particle streams, and luminous neural spline filaments representing narrative pathways focusing into a `2.39:1` cinema gate.

### 4.1 Two Original 3D World Concepts

#### Concept A (Recommended): *"The Anamorphic Optical Bench"* — Deconstructed Floating Cinema Prime & Neural Light Gate
- **Visual World:** Suspended in a deep `#0B0B0B` obsidian void sits an exploded, architectural **multi-element anamorphic cinema lens** along the Z-axis (`5` precision glass elements: concave meniscus, cylindrical anamorphic squeeze element, 11-blade matte-black iris diaphragm with `#C9A24D` gold witness marks, biconvex focusing doublet, and a floating `2.39:1` glass frame gate).
- **Materiality & Lighting:**
  - **Glass Lens Elements:** `@react-three/drei` `<MeshTransmissionMaterial>` (`ior: 1.52`, `thickness: 0.45`, `chromaticAberration: 0.035`, `anisotropy: 0.3`, `roughness: 0.06`) catching dual rim area-lights (`#C9A24D` warm tungsten key at `[4, 3, -2]` + cool `6500K` slate fill `#8FA8C8` at `[-4, -2, 2]`).
  - **Light Beams:** Soft additive-blended Fresnel volumetric cone shader (`coneShaderMaterial`) projecting through the optical axis without expensive raymarched fog.
  - **Neural Line Paths:** `24` smooth 3D Catmull-Rom spline curves entering behind the rear glass element as dispersed organic light threads (raw ideas/scripts) that refract *through* the cylindrical glass elements and exit the front element as tightly aligned, phase-synchronized golden scanlines forming a floating `2.39:1` widescreen frame plane.
  - **Particle Streams:** `3,500` GPU-instanced bokeh/silver-halide motes (`<Points>` / `InstancedMesh` with custom vertex velocity along optical flow vectors) drifting gently through the light cone and brightening only where they intersect the beam volume.

#### Concept B: *"The Prism Diaphragm Sanctuary"* — Orbital Gimbal Rings & Refracted Story Monoliths
- **Visual World:** A monumental central **optical dispersion prism** hovers inside three counter-rotating matte-obsidian gimbal rings engraved with cinema focal-distance ticks (`0.8m · 1.2m · 2.5m · ∞`) and subtle gold edge highlights.
- **Materiality & Lighting:**
  - A single coherent white-gold light shaft enters the central glass prism from above-left and splits into **four collimated golden/amber volumetric light beams** corresponding to the four pillars of Wings Studios (*Pre-Production, Production, Post/VFX, AI Previs*).
  - **Neural Line Paths & Particle Streams:** Luminous spline filaments spiral along toroidal orbits between the gimbal rings, carrying pulsing light packets (GPU shader `uTime` phase pulse along UV) that converge onto **floating frosted-glass `2.39:1` frame monoliths** orbiting in deep space.

---

### 4.2 Camera Path & 4-Beat Scroll Choreography

The Hero occupies a `320vh` scroll track (`100vh` sticky WebGL + HTML overlay stage scrubbed via GSAP `ScrollTrigger` writing normalized progress `p ∈ [0, 1]` into a shared mutable R3F ref `heroScrollState.current.progress` — zero React state re-renders during scroll).

Camera interpolation uses a damped `THREE.CatmullRomCurve3` for position and a second `CatmullRomCurve3` for `lookAt` target, smoothed every frame with `maath/easing.damp3(camera.position, targetPos, 0.18, delta)`.

| Beat | Scroll Range | Camera Position `(x, y, z)` → LookAt `(tx, ty, tz)` & FOV | 3D Scene Action | HTML Typography & UI Beat |
| :--- | :---: | :--- | :--- | :--- |
| **Beat 1: Ignition (Aperture Awaken)** | `0.00 – 0.25` | `pos: (0.0, 0.15, 6.2)` → `lookAt: (-0.8, 0.0, 0.0)` · `FOV: 36°` (off-center composition leaving clean negative space on left for hero headline) | Front glass element sits in dramatic macro rim-light; iris blades breathe subtly at `f/2.8`; faint gold dust particles drift across dark glass bevel. | Main `h1` (*"Stories Engineered for the Big Frame"*), Mumbai eyebrow, `[Watch Showreel]` & `[Explore Work]` CTAs at 100% opacity. |
| **Beat 2: Refraction (Narrative Threads Enter)** | `0.25 – 0.50` | `pos: (2.8, 0.9, 4.4)` → `lookAt: (0.0, 0.0, -0.8)` · `FOV: 38°` (quarter-orbit revealing exploded axial depth of the 5 glass elements) | Lens elements separate axially along the optical bench; `24` neural spline paths ignite at the rear element and pulse forward through the glass surfaces with subtle chromatic dispersion. | Hero `h1` fades/lifts (`0.22 → 0.30`); Beat 2 caption fades in at bottom-left: *"01 // Concept & AI Previsualization — Raw ideas refracted into shot-accurate visual blueprints."* |
| **Beat 3: Convergence (Focal Lock & Volumetric Beam)** | `0.50 – 0.75` | `pos: (-1.9, -0.35, 3.6)` → `lookAt: (0.0, 0.0, 0.4)` · `FOV: 34°` (low-angle heroic cinema sweep across the barrel & light cone) | All 5 glass elements slide smoothly into precision optical lock; the 11-blade iris opens wide (`f/1.4`); the golden volumetric light beam ignites through the core, accelerating the particle stream into coherent laminar flow. | Beat 2 caption crossfades to Beat 3 caption: *"02 // Principal Photography & VFX Craft — Studio-grade discipline across every frame."* |
| **Beat 4: Projection (Through the Cinema Gate)** | `0.75 – 1.00` | `pos: (0.0, 0.0, 1.1)` → `lookAt: (0.0, 0.0, -2.5)` · `FOV: 44°` (axial push straight through the glowing `2.39:1` front frame gate) | Neural splines lock into the `2.39:1` golden frame perimeter; camera glides smoothly through the glass frame gate as subtle bloom warm-flares (`intensity: 0.4 → 0.9 → 0.0`) and canvas opacity crossfades seamlessly into Section 2 below. | Beat 4 caption: *"03 // From Mumbai to Screens Worldwide."* fades out at `p = 0.92` as Client Marquee & Showreel Strip rise into view. |

**Offscreen Lifecycle Rule:** Once `ScrollTrigger` passes `p = 1.0` (`onLeave`), the R3F `<Canvas>` switches `frameloop="never"` to drop GPU utilization to `0%` for the rest of the page, resuming `frameloop="always"` immediately on `onEnterBack`.

---

### 4.3 Pointer Parallax Limits

Pointer parallax adds tactile optical depth **on top of** the scroll-spline camera anchor without ever fighting scroll progress or inducing motion sickness:

- **Input Source:** Normalized pointer coordinates `nx, ny ∈ [-1, 1]` on fine pointers only (`window.matchMedia('(pointer: fine)').matches`). Disabled automatically on touch (`pointer: coarse`).
- **Hard Clamps:**
  - Camera XY positional offset: **`Δx ∈ [-0.18, +0.18]`** world units, **`Δy ∈ [-0.11, +0.11]`** world units.
  - Lens assembly counter-tilt: **`yaw ∈ [-3.5°, +3.5°]`**, **`pitch ∈ [-2.0°, +2.0°]`**, **`roll = 0°` (locked)**.
  - Key rim-light subtle shift: **`Δlx ∈ [-0.35, +0.35]`** so glass specular highlights glide organically across the bevel as the cursor moves.
- **Damping & Idle Return:** Smoothed via `maath/easing.damp2` (`smoothTime = 0.25s`, `maxSpeed = 2.0`). On `pointerleave` from window, target resets smoothly to `(0, 0)`.

---

### 4.4 Mobile & Low-Power GPU Simplification (`< 768px` or Tier ≤ 1 GPU)

To guarantee `60 FPS` and cool battery behavior on mid-range Android and iOS devices:

1. **Shorter Scroll Runway:** Scroll track compresses from `320vh` to `180vh` (2 clean visual beats instead of 4 long beats so mobile users reach Featured Work quickly).
2. **Resolution & Shader Downgrade:**
   - Canvas `dpr` clamped to `[1, 1.5]` (vs `[1, 2]` on desktop) with `powerPreference: "high-performance"` and `antialias: false` when `dpr >= 1.5`.
   - Multi-pass `<MeshTransmissionMaterial>` FBO refraction is replaced automatically with a **single-pass physical glass material** (`meshPhysicalMaterial` using prefiltered low-res studio HDRI `envMapIntensity: 1.4` + Fresnel gold rim shader) — eliminating secondary scene render passes.
   - `<EffectComposer>` postprocessing (`Bloom` / `ChromaticAberration`) is disabled on mobile; glow is achieved via zero-cost additive billboard sprites on the beam core.
3. **Geometry & Particle Budget Reduction:**
   - Lens glass cylinder segments drop `64 → 32`.
   - GPU particles drop `3,500 → 500`.
   - Neural spline tubes drop `24 → 8` (`Line2` / thin instanced curves).
4. **Adaptive Runtime Governor:** `@react-three/drei` `<PerformanceMonitor onDecline={() => downgradeTier()} />` automatically drops DPR to `1.0` or swaps to the static fallback if frame time exceeds `28ms` (`< 35 FPS`) over a 1.5-second window.

---

### 4.5 Static Fallback (`prefers-reduced-motion`, WebGL Disabled, `Save-Data`, or Context Loss)

When **any** of the following triggers is true:
- `window.matchMedia('(prefers-reduced-motion: reduce)').matches`
- `navigator.connection?.saveData === true`
- WebGL2 context creation fails or fires `webglcontextlost`

**Fallback Behaviour:**
1. The R3F chunk (`HeroCanvas3D.tsx`) is **not even imported** (`React.lazy` is gated behind the capability check, saving ~260 KB gzipped Three.js payload for reduced-motion / Save-Data visitors).
2. In its exact layout slot renders **`IMG-HERO-FALLBACK`** — an art-directed `2560×1440` (`16:9` desktop) / `1080×1920` (`9:16` mobile) AVIF/WebP high-contrast still **rendered directly from Beat 1/3 of the exact same Blender/3D optical bench scene**, paired with a subtle CSS radial gold vignette (`radial-gradient(circle at 68% 45%, rgba(201,162,77,0.14), transparent 60%)`) and `.film-grain` texture.
3. The Hero section collapses from `320vh` pinned height to a standard `100svh` unpinned hero section with instant, accessible headline and CTA buttons.

---

## 5. Motion Specification

### 5.1 Duration & Easing Tokens

Defined once as shared TypeScript constants (`src/lib/motion-tokens.ts`) and CSS custom properties (`src/index.css`) so every component across the site moves with unified studio weight:

| Token Name | Duration | CSS / Bezier / Spring Value | Intended Usage |
| :--- | :---: | :--- | :--- |
| `--dur-micro` | `180ms` | `cubic-bezier(0.2, 0, 0, 1)` | Button hover tint, border glow, icon nudge, filter pill hover |
| `--dur-ui` | `360ms` | `cubic-bezier(0.22, 1, 0.36, 1)` | Mobile drawer, dropdown, modal scrim, tab/filter pill `layoutId` |
| `--dur-reveal` | `780ms` | `cubic-bezier(0.22, 1, 0.36, 1)` (`quint-like out`) | Section fade-up reveals, card entrance, divider rule draw (`scaleX`) |
| `--dur-editorial` | `1050ms` | `cubic-bezier(0.16, 1, 0.3, 1)` (`expo.out`) | Hero `SplitText` line mask reveal, Cinema Player curtain open |
| `SPRING_MAGNET` | Physics | `{ stiffness: 240, damping: 22, mass: 0.6 }` | Magnetic primary CTA button pull (`max 10px` displacement) |
| `SPRING_TILT` | Physics | `{ stiffness: 180, damping: 24, mass: 0.9 }` | 3D project/service card hover perspective tilt (`max ±4°`) |
| **Stagger Cadence** | — | `35ms` per word · `75ms` per card (capped at `450ms` max total delay) | Prevents sluggish multi-row waits on tall grids |

---

### 5.2 Strict Division of Responsibilities: GSAP vs Motion

> **Golden Rule:** **Never attach both GSAP and Motion to the same DOM element.** If an element needs scroll-scrubbing *and* hover physics, GSAP owns the outer scroll wrapper `<div>` while Motion owns the inner interactive child.

| Capability | Owner Library | Concrete Implementation Pattern |
| :--- | :--- | :--- |
| **Pinned & Scroll-Scrubbed Timelines** | **GSAP (`ScrollTrigger` + `useGSAP`)** | 3D Hero 4-beat `320vh` scrub (`scrub: 0.6`), `/process` 5-stage timecode progression line, parallax image frame windows (`yPercent: -8 → +8`). Always scoped to container ref via `useGSAP(() => {}, { scope })` for automatic cleanup on route unmount. |
| **Editorial Masked Headline Reveals** | **GSAP (`SplitText`)** | Hero `h1` and major section `h2` display headings split by `lines, words` with `mask: "lines"` (native accessible GSAP 3.13+ `SplitText` ARIA preservation), sliding `yPercent: 105 → 0` over `0.9s` `expo.out` once `document.fonts.ready` resolves. |
| **WebGL / Uniform Timeline Sync** | **GSAP** | Tweening plain JS proxy refs (`heroScrollState.current`) read inside R3F `useFrame` — zero React re-renders. |
| **Component Mount / Unmount & Modals** | **Motion (`AnimatePresence`)** | Showreel lightbox modal, mobile navigation overlay, `/work` empty-filter state transitions, form toast/alert banners. |
| **Shared-Element Layout Transitions** | **Motion (`layout`, `layoutId`)** | Active gold pill indicator sliding smoothly across `/work` category filter tabs; reflowing filtered portfolio cards (`layout="position"`). |
| **Pointer Micro-Interactions & Springs** | **Motion (`whileHover`, `whileTap`, `useSpring`)** | Magnetic CTA buttons, card hover scale/tilt, service accordion height disclosure, button press feedback (`scale: 0.98`). |
| **Smooth Scroll Wrapper** | **`lenis` *(Decision Deferred)*** | Kept dormant / behind a single root toggle flag until confirmed; all `ScrollTrigger` code uses standard `window` scroller so turning Lenis on or off requires zero component rewrites. |

---

### 5.3 Reduced-Motion Behaviour (`prefers-reduced-motion: reduce`)

Accessibility is first-class and enforced centrally via `<MotionConfig reducedMotion="user">` + `gsap.matchMedia()`:

1. **3D Hero Stage:** Unpins completely (`100svh`), bypasses WebGL download, and displays the art-directed static keyframe (`IMG-HERO-FALLBACK`) with crisp static text.
2. **GSAP Timelines & `SplitText`:** Wrapped inside `mm.add("(prefers-reduced-motion: no-preference)", () => { ... })`. Under `reduce`, headlines render immediately unsplit in full DOM order with a simple `200ms` opacity fade (or instant visibility above the fold).
3. **Scroll Traps & Marquees:** All pinned scroll sections (`/process` timeline, Hero) revert to natural vertical scrolling. Infinite client logo marquees stop auto-scrolling and wrap into a clean static multi-column flex/grid wall.
4. **Hover & Parallax:** All `x`, `y`, `rotateX`, `rotateY`, and `scale` transforms disable; interactive states communicate strictly via border contrast (`border-[#C9A24D]/80`), background tint, and underline transitions (`150ms`).
5. **Background / Hover Video Loops:** Autoplay muted background and hover loops remain paused on their high-res poster frame (`poster_url`) unless the user explicitly clicks a visible **Play** control.

---

## 6. Complete Image & Video Asset Slot Inventory

Use this master production shot-list to prepare final studio photography, graded stills, and compressed reels.  
**Delivery Targets:**  
- **Images:** Upload high-res PNG/JPEG/WebP to `/admin` (served as **AVIF/WebP** ≤ `250 KB` for cards, ≤ `450 KB` for full-bleed heroes).  
- **Videos:** Dual-encode or MP4 (`H.264 High Profile`, `CRF 22`, `-movflags +faststart`, muted for loops ≤ `3.5 MB`; master showreel/case studies streamed via Vimeo Pro / Cloudflare Stream / Bunny Stream HLS or optimized MP4).

| Slot ID | Page & Section | Asset Type | Required Aspect Ratio | Recommended Pixel Size | Max Weight Target | Content / Art Direction & Current Repo Status |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| `IMG-GLOBAL-01` | Global Navbar & Footer — Studio Wordmark/Emblem | SVG or PNG (alpha) | Free (`~3:1` or `1:1`) | Vector SVG (or `600×200` PNG) | `40 KB` | Clean transparent gold/white Wings emblem. *(Current `public/assets/logowings.png` is `632 KB` — needs SVG/WebP trim).* |
| `IMG-GLOBAL-02` | Global SEO — Default OpenGraph / Social Share Card | Image (JPG/WebP) | `1.91:1` | `1200×630` | `180 KB` | Branded dark-obsidian & gold Wings Studios showreel title card. *(Missing — needs creation).* |
| `IMG-GLOBAL-03` | Browser Icons — Favicon & Apple Touch Icon | ICO / PNG / SVG | `1:1` | `32×32`, `180×180`, `512×512` | `30 KB` | `public/assets/favicon.ico` present; add `180×180` `apple-touch-icon.png`. |
| `IMG-HERO-01` | Home — 3D Hero Static Fallback (Desktop) | Image (AVIF/WebP) | `16:9` | `2560×1440` | `400 KB` | Pre-rendered Beat 3 frame from the exact 3D Anamorphic Optical Bench scene. *(Generated from Blender/R3F).* |
| `IMG-HERO-02` | Home — 3D Hero Static Fallback (Mobile Portrait) | Image (AVIF/WebP) | `9:16` | `1080×1920` | `280 KB` | Vertical crop/render of the 3D optical lens leaving clean upper/lower text safe zones. |
| `VID-HERO-01` | Home & Work — Master Studio Showreel (Modal Player) | Video (HLS / MP4) | `16:9` or `2.39:1` | `1920×1080` (or `3840×1608`) | Streamed (or `25 MB` MP4) | 60–90s flagship Wings Studios India director's showreel with mastered audio. |
| `VID-HERO-02` | Home — Showreel Manifesto Strip Muted Loop | Video (MP4/WebM muted) | `2.39:1` (or `16:9`) | `1600×670` (or `1280×720`) | `3.0 MB` | 8–12s fast-cut silent sizzle loop. *(Can cut from current `background_video.mp4` `1.08 MB`).* |
| `IMG-HERO-03` | Home — Showreel Poster Still | Image (AVIF/WebP) | `2.39:1` (or `16:9`) | `1920×804` (or `1920×1080`) | `220 KB` | Heroic graded frame shown before video decode / under `prefers-reduced-motion`. |
| `IMG-CLIENT-01..N` | Home & About — Client / Agency / OTT Partner Logos (×6–16) | SVG (preferred) or PNG | `~3:1` bounding box | Vector SVG (or `400×140` PNG) | `25 KB` each | White/monochrome transparent logos (styled to `#999999` idle → `#C9A24D` hover). *(Missing — prepare 6–12 logos).* |
| `IMG-PROJ-LAND` | Home Bento & `/work` Grid — Project Landscape Thumbnail (per project) | Image (AVIF/WebP) | `16:9` | `1920×1080` | `240 KB` | Key graded frame without burned-in text. *(Current `lankasur.jpg`, `1.png`–`4.png` are `0.65–2.44 MB` PNGs — convert to `16:9` WebP).* |
| `IMG-PROJ-PORT` | Home Asymmetric Bento — Tall Featured Project Poster (per featured project) | Image (AVIF/WebP) | `4:5` | `1200×1500` | `220 KB` | Editorial vertical key-art crop for tall bento slot & mobile hero cards. |
| `VID-PROJ-LOOP` | Home Bento & `/work` Grid — Hover Micro-Preview Loop (per project, optional) | Video (MP4/WebM muted) | `16:9` | `1280×720` | `2.5 MB` | 5–7s seamless silent clip highlighting motion/grade on card hover. |
| `VID-PROJ-MAIN` | `/work/:slug` — Full Case Study Master Video (per project) | Video (Vimeo/Stream/MP4) | `16:9` or `2.39:1` | `1920×1080`+ | Streamed | Full commercial, trailer, or episode excerpt with sound. |
| `IMG-PROJ-HERO` | `/work/:slug` — Cinema Player Poster Still (per project) | Image (AVIF/WebP) | Matches video (`16:9` / `2.39:1`) | `2400×1350` (or `2400×1004`) | `350 KB` | High-resolution graded still backing the master cinema player. |
| `IMG-PROJ-GAL-W` | `/work/:slug` — Case Study Gallery Wide Stills (×3–6 per project) | Image (AVIF/WebP) | `16:9` | `1920×1080` | `250 KB` each | Final colour-graded frames, lighting setups, or VFX before/after plates. |
| `IMG-PROJ-GAL-T` | `/work/:slug` — Case Study Gallery BTS Vertical Stills (×1–3 per project) | Image (AVIF/WebP) | `4:5` | `1200×1500` | `220 KB` each | Behind-the-scenes camera crew, director on monitor, clapperboard, or set build. |
| `IMG-SERV-01..04` | Home & `/services` — 4 Service Chapter Visuals (`Pre`, `Prod`, `Post`, `AI`) | Image (AVIF/WebP) or Loop | `16:9` (Chapters) / `4:3` (Cards) | `1600×900` / `1600×1200` | `250 KB` | Real studio craft photography (storyboards, cinema rig on set, DaVinci grading suite, optical previs). *(Replace heavy `1.3–2.1 MB` `pre-production.png` etc. with optimized WebP).* |
| `IMG-AI-01` | Home & `/services` — AI-Assisted Filmmaking Editorial Breakdown | Image (AVIF/WebP) | `4:3` | `1600×1200` | `260 KB` | Diptych/layered frame comparing storyboard wireframe → final graded live-action shot *(replaces external Unsplash placeholder URL currently in `App.tsx`)*. |
| `IMG-ABOUT-01` | `/about` — Mumbai Studio / On-Set Hero Atmosphere Frame | Image (AVIF/WebP) | `21:9` (or `16:9`) | `2400×1028` (or `2400×1350`) | `360 KB` | Wide cinematic photograph of Wings Studios crew on set or Andheri East suite. *(Can upgrade `whoweare-section.png` `1.42 MB`).* |
| `IMG-TEAM-00` | `/about` — Founder Portrait (Gali Muralidhar) | Image (AVIF/WebP) | `4:5` | `1200×1500` | `200 KB` | Editorial portrait with dramatic key light. *(Current `galimurli.jpg` is `75 KB` — verify high-res `1200×1500` master).* |
| `IMG-TEAM-01..N` | `/about` — Core Team Member Portraits (×3–12) | Image (AVIF/WebP) | `4:5` | `960×1200` | `160 KB` each | Consistent dark-backdrop or set portraits (`hari.jpg`, `team-member1.jpg`, `shiva.jpg` — note `shiva.jpg` is `16 KB` low-res and needs a higher-resolution `960×1200` retake). |
| `IMG-PROC-01..05` | `/process` — 5 Pipeline Stage Visuals (`01`–`05`) | Image (AVIF/WebP) | `16:9` | `1600×900` | `220 KB` each | Authentic artefacts per stage: script breakdown, previs board, camera slate, node graph/color wheels, DCP master delivery. |

---

## 7. Hidden Admin Panel Specification (`/admin`)

### 7.1 Architecture, Security & Editorial Guardrails
- **Route Isolation & Code Splitting:** `/admin/*` is lazy-loaded as a separate Vite chunk so public visitors download **zero bytes** of admin UI code. `<meta name="robots" content="noindex, nofollow" />` is injected on all `/admin` views, and `/admin` is omitted from public navigation and `sitemap.xml`.
- **Authentication & Authorization:** Supabase Auth (`signInWithPassword` + optional Magic Link OTP) restricted via a Postgres `admin_users` allowlist table checked inside every table's **Row-Level Security (`RLS`)** write policy (`USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()))`).
- **Media Upload Pipeline:** Built-in Supabase Storage uploader (`bucket: studio-media`) that automatically validates aspect ratio warnings, generates clean slugged paths (`projects/lankasur/hero.webp`), records dimensions in `media_assets`, and requires `alt_text` for accessibility.
- **Draft vs Published Safety:** Projects, Services, Team Members, and Testimonials support `draft` / `published` status so editors can prepare upcoming releases privately before toggling live.

---

### 7.2 Complete Editable Field Inventory (Grouped by Admin Screen)

#### Screen 1: Dashboard (`/admin`)
Read-only operational command center + 1-click shortcuts:
- **Counters:** Published Projects count, Draft Projects count, New Unread Inquiries count (`status = 'new'`), Active Team Members count, Storage usage summary.
- **Recent Inquiries Feed:** Latest 5 submissions from `inquiries` with 1-click status jump to Screen 9.
- **Quick Actions:** `[+ New Project]`, `[Update Showreel]`, `[Edit Hero Copy]`, `[Open Live Site ↗]`.

---

#### Screen 2: Global Brand, Contact & SEO (`/admin/settings` → `site_settings`)

| Field Label | Control Type | Validation / Notes | Target Column |
| :--- | :--- | :--- | :--- |
| Studio Name | Text Input | Required, max `80` chars (`Wings Studios India`) | `site_settings.studio_name` |
| Brand Tagline | Text Input | Max `140` chars (`A Fully Integrated Film & Digital Production House`) | `site_settings.tagline` |
| Header / Footer Logo | Media Picker (`SVG/PNG`) | `IMG-GLOBAL-01` | `site_settings.logo_url` |
| Availability Status Pill | Text Input + Active Switch | e.g. `Booking Q1/Q2 Productions — Mumbai & Worldwide` | `site_settings.availability_badge`, `site_settings.show_availability` |
| Primary Contact Email | Email Input | Required (`info@wingsstudiosindia.net`) | `site_settings.email` |
| Inquiry Notification Email(s) | Tag / Email List | Comma-separated recipients for brief alerts | `site_settings.notification_emails` |
| Primary Phone Number | Tel Input | E.164 / display string (`+91 ...`) | `site_settings.phone` |
| WhatsApp Direct Number | Tel Input | Optional (`https://wa.me/...` generator) | `site_settings.whatsapp` |
| Studio Street Address | Textarea (`4 rows`) | `201, 2nd Floor, ACME Plaza No 2, Opp. Sangam Cinema, Andheri Kurla Rd, Andheri East, Mumbai` | `site_settings.address_lines` |
| Google Maps URL | URL Input | Verified `https://maps.google.com/...` link | `site_settings.google_maps_url` |
| Social Links (`Instagram`, `YouTube`, `LinkedIn`, `Facebook`, `X`, `Vimeo`) | 6 × URL Inputs | Empty URL automatically hides that icon in public Footer/Contact | `site_settings.social_instagram` .. `social_vimeo` |
| Closing CTA Banner Eyebrow, Headline & Button Label | 3 × Text Inputs | Feeds global bottom conversion banner across Home/Work/Services/Process | `site_settings.cta_banner_eyebrow`, `cta_banner_headline`, `cta_banner_button_label` |
| Footer Copyright Text | Text Input | e.g. `© 2026 Wings Studios India. All rights reserved.` | `site_settings.copyright_text` |
| Default SEO Title Template & Meta Description | Text + Textarea (`160` chars) | Fallback `<title>` and `<meta name="description">` | `site_settings.seo_title`, `site_settings.seo_description` |
| Default OpenGraph Share Image | Media Picker (`1200×630`) | `IMG-GLOBAL-02` | `site_settings.og_image_url` |

---

#### Screen 3: Home & 3D Hero Director (`/admin/home` → `hero_config` + Featured Curation)

| Field Label | Control Type | Validation / Notes | Target Column |
| :--- | :--- | :--- | :--- |
| Active 3D World Concept | Radio Card Group | `Concept A: Anamorphic Optical Bench` · `Concept B: Prism Diaphragm` · `Static / Video Mode Only` | `hero_config.active_concept` |
| Hero Eyebrow | Text Input | Uppercase mono/tracked label (`MUMBAI // FILM & DIGITAL PRODUCTION`) | `hero_config.eyebrow` |
| Beat 1 Main Headline (`h1`) | Textarea (`2 rows`) | Required, supports manual line-break (`Stories Engineered for the Big Frame.`) | `hero_config.beat_1_headline` |
| Beat 1 Supporting Subcopy | Textarea (`3 rows`) | Max `200` chars | `hero_config.beat_1_subcopy` |
| Beat 2 Scroll Caption (`25–50%`) | Textarea (`2 rows`) | Optical refraction beat copy | `hero_config.beat_2_caption` |
| Beat 3 Scroll Caption (`50–75%`) | Textarea (`2 rows`) | Focal lock / production craft beat copy | `hero_config.beat_3_caption` |
| Beat 4 Scroll Caption (`75–100%`) | Textarea (`2 rows`) | Cinema gate projection transition copy | `hero_config.beat_4_caption` |
| Primary CTA Label & Mode | Text + Select (`Open Showreel Modal` vs `Route Link`) | e.g. `Watch Showreel` | `hero_config.primary_cta_label`, `hero_config.primary_cta_mode` |
| Secondary CTA Label & Target Route | Text + Route Select | e.g. `Explore Selected Work` → `/work` | `hero_config.secondary_cta_label`, `hero_config.secondary_cta_url` |
| Master Studio Showreel URL | URL / Video Picker | Vimeo / Cloudflare Stream / MP4 URL (`VID-HERO-01`) | `hero_config.showreel_video_url` |
| Showreel Muted Sizzle Loop & Poster | Video + Image Picker | `VID-HERO-02` (`≤ 3 MB`) & `IMG-HERO-03` | `hero_config.showreel_loop_url`, `hero_config.showreel_poster_url` |
| 3D Static Fallback Images (Desktop `16:9` & Mobile `9:16`) | 2 × Image Pickers | `IMG-HERO-01` & `IMG-HERO-02` (required for reduced-motion) | `hero_config.fallback_image_url`, `hero_config.fallback_mobile_url` |
| Featured Home Projects Selector | Drag-and-Drop Multi-Select (`max 5`) | Picks & orders published `projects` for Home Asymmetric Bento | `projects.is_featured`, `projects.featured_order` |
| Show Client Logo Marquee on Home | Switch Toggle | Hides marquee cleanly until ≥ 4 logos are active | `hero_config.show_client_marquee` |

---

#### Screen 4: Work / Projects Catalogue & Case Study Editor (`/admin/projects` → `projects`, `project_media`, `project_credits`)

- **List View:** Filterable by `status` (`All`, `Published`, `Draft`) and `category`, drag-handle for `sort_order`, featured star toggle, 1-click duplicate/archive.
- **Detail Editor Tabs:**

| Tab | Field Label | Control Type | Validation / Notes | Target Column |
| :--- | :--- | :--- | :--- | :--- |
| **Overview** | Project Title | Text Input | Required (`Lankasur`, `Beanies Coffee`, etc.) | `projects.title` |
| **Overview** | URL Slug | Slug Input (auto-generated, editable) | Unique, lowercase kebab-case (`/work/:slug`) | `projects.slug` |
| **Overview** | Publish Status & Featured Toggle | Segmented (`Draft` / `Published`) + Switch | Drafts hidden from public RLS | `projects.status`, `projects.is_featured` |
| **Overview** | Category / Format | Select / Creatable Combobox | `Series`, `Ads`, `Films`, `Music Videos`, `AI Previs & VFX` | `projects.category` |
| **Overview** | Client / Network & Release Year | Text + Number (`2015–2030`) | e.g. `Beanies Coffee`, `2025` | `projects.client_name`, `projects.year` |
| **Overview** | Runtime / Format Badge & Aspect Ratio | Text + Select (`16:9`, `2.39:1`, `4:3`, `9:16`) | e.g. `8 Episodes` or `00:45 TVC` | `projects.duration_label`, `projects.aspect_ratio` |
| **Overview** | Short Logline | Textarea (`2 rows`, max `180` chars) | Shown on `/work` hover & `/work/:slug` header | `projects.short_logline` |
| **Overview** | Deliverables & Workflow Tags | Tag Chips Input | e.g. `Anamorphic`, `3D VFX`, `AI Storyboard`, `DaVinci Grade` | `projects.deliverables_summary`, `projects.workflow_tags` |
| **Video & Posters** | Landscape Card Thumbnail (`16:9`) | Image Picker (`1920×1080`) | Required (`IMG-PROJ-LAND`) | `projects.thumbnail_landscape_url` |
| **Video & Posters** | Vertical Bento Poster (`4:5`) | Image Picker (`1200×1500`) | Recommended for featured tall slot (`IMG-PROJ-PORT`) | `projects.thumbnail_portrait_url` |
| **Video & Posters** | Card Hover Muted Loop | Video Picker (`≤ 2.5 MB` MP4/WebM) | Optional silent loop (`VID-PROJ-LOOP`) | `projects.preview_loop_url` |
| **Video & Posters** | Master Case Study Video & Provider | Select (`Direct/HLS`, `Vimeo`, `YouTube`) + URL | Main `/work/:slug` player source (`VID-PROJ-MAIN`) | `projects.video_provider`, `projects.video_url` |
| **Video & Posters** | Master Cinema Player Poster | Image Picker (`2400px` wide) | `IMG-PROJ-HERO` | `projects.hero_poster_url` |
| **Narrative** | The Brief & Challenge | Rich Markdown / Textarea | Left/top narrative chapter | `projects.challenge_body` |
| **Narrative** | Directorial & Technical Execution | Rich Markdown / Textarea | Middle craft chapter | `projects.approach_body` |
| **Narrative** | Outcome & Impact | Rich Markdown / Textarea | Optional results / festival / campaign notes | `projects.outcome_body` |
| **Gallery (`project_media`)** | Stills & BTS Gallery Repeater | Sortable Card Repeater | Per item: `media_type` (`image`/`video`), `url`, `poster_url`, `aspect_ratio` (`16:9`/`4:5`/`2.39:1`), `grid_span` (`half`/`full`/`tall`), `caption`, `alt_text` | `project_media.*` |
| **Credits (`project_credits`)** | Crew & Department Credits Repeater | Sortable Row Repeater | Per row: `role` (e.g. `Director`, `VFX & Editor`), `person_or_company`, optional `url` | `project_credits.*` |
| **SEO** | Custom SEO Title, Meta Description & OG Image | Text + Textarea + Image Picker | Defaults automatically to `title`, `short_logline`, `thumbnail_landscape_url` | `projects.seo_title`, `projects.seo_description`, `projects.og_image_url` |

---

#### Screen 5: Services & AI Capabilities (`/admin/services` → `services` + AI Block)

| Field Label | Control Type | Validation / Notes | Target Column |
| :--- | :--- | :--- | :--- |
| Page Header (`Eyebrow`, `Headline`, `Subcopy`) | 3 × Text Inputs | Top of `/services` | `site_settings.services_page_*` |
| Service Items Repeater (`01`–`04`+) | Sortable Accordion List | Drag-reorder updates `service_number` (`01`, `02`...) & `sort_order` | `services.sort_order`, `services.service_number` |
| ↳ Service Title & Slug | 2 × Text Inputs | Required (`Pre-Production`, `Production`, `Post-Production`, `AI-Assisted Filmmaking`) | `services.title`, `services.slug` |
| ↳ Home Card Summary & Full Chapter Description | Textarea (`2 rows`) + Markdown (`6 rows`) | Short summary for Home; full prose for `/services` | `services.summary`, `services.description` |
| ↳ Key Capabilities / Deliverables List | Sortable Bullet List (`text[]`) | e.g. `Concept Development`, `Scriptwriting & Storyboarding` | `services.features` |
| ↳ Cover Visual (`16:9` / `4:3` Image or Loop) | Media Picker | `IMG-SERV-01..04` | `services.cover_media_url` |
| ↳ Scoped CTA Button Label & Active Toggle | Text + Switch | Links to `/contact?service=<slug>` | `services.cta_label`, `services.is_active` |
| AI-Assisted Filmmaking Feature (`Eyebrow`, `Headline`, `Body`, `Visual`, `3 Highlight Cards`) | Text + Textarea + Media Picker + 3-Item Repeater | Feeds Home Section 6 & `/services` Section 3 (`IMG-AI-01`) | `site_settings.ai_section_*`, `site_settings.ai_highlights_json` |
| Engagement Models (`3 Cards`) | 3-Item Structured Editor | Title, summary, ideal-for bullet list | `site_settings.engagement_models_json` |

---

#### Screen 6: Process Pipeline (`/admin/process` → `process_steps`)

| Field Label | Control Type | Validation / Notes | Target Column |
| :--- | :--- | :--- | :--- |
| Process Page Header (`Eyebrow`, `Headline`, `Subcopy`) | 2 × Text + Textarea | Top of `/process` | `site_settings.process_page_*` |
| Pipeline Stages Repeater (`01`..`05`) | Sortable Timeline List | Drag-reorder updates `step_number` | `process_steps.sort_order`, `process_steps.step_number` |
| ↳ Stage Title & Subtitle | 2 × Text Inputs | e.g. `Script & AI Previsualization` | `process_steps.title`, `process_steps.subtitle` |
| ↳ Typical Duration / Gate Badge | Text Input | e.g. `Week 1–2` or `Milestone Sign-Off 02` | `process_steps.duration_badge` |
| ↳ Stage Narrative | Textarea (`4 rows`) | What happens & how client collaborates | `process_steps.description` |
| ↳ Client Deliverables Checklist | Sortable Bullet List (`text[]`) | Concrete outputs client receives at this gate | `process_steps.deliverables` |
| ↳ Stage Visual (`16:9`) | Image Picker | `IMG-PROC-01..05` | `process_steps.media_url` |

---

#### Screen 7: About, Stats, Pillars & Team (`/admin/about` → `site_settings`, `stats`, `pillars`, `team_members`)

| Group | Field Label | Control Type | Target Column |
| :--- | :--- | :--- | :--- |
| **Studio Story** | Eyebrow, Headline, Home Summary, Full `/about` Story Markdown & Hero Atmosphere Photo (`IMG-ABOUT-01`) | Text + Textarea + Markdown + Image Picker | `site_settings.about_eyebrow`, `about_headline`, `about_summary`, `about_story_markdown`, `about_hero_image_url` |
| **Vision Stage** | Vision Eyebrow, Pull-Quote & Supporting Paragraph | Text + Textarea + Textarea | `site_settings.vision_eyebrow`, `vision_quote`, `vision_subtext` |
| **KPI Counters (`stats`)** | Sortable Stat Cards (`numeric_value`, `prefix`, `suffix`, `label`) | Number + Text (`50`, `+`, `Projects`) | `stats.numeric_value`, `stats.prefix`, `stats.suffix`, `stats.label`, `stats.sort_order` |
| **Core Pillars (`pillars`)** | Sortable Principle Cards (`icon_key`, `title`, `description`) | Lucide Icon Select + Text + Textarea | `pillars.icon_key`, `pillars.title`, `pillars.description`, `pillars.sort_order` |
| **Team & Founder (`team_members`)** | Person Name & Role / Department Title | 2 × Text Inputs (`Gali Muralidhar` · `Founder & Director`) | `team_members.name`, `team_members.role` |
| **Team & Founder** | Founder Spotlight Toggle (`is_founder`) | Switch | `team_members.is_founder` |
| **Team & Founder** | Biography / Note | Textarea (`5 rows`) | `team_members.bio` |
| **Team & Founder** | Portrait (`4:5` — `IMG-TEAM-00..N`) | Image Picker (`960×1200`+) | `team_members.photo_url` |
| **Team & Founder** | Optional LinkedIn & IMDb Profile URLs | 2 × URL Inputs | `team_members.linkedin_url`, `team_members.imdb_url` |
| **Team & Founder** | Active Visibility Toggle & Sort Order | Switch + Drag Handle | `team_members.is_active`, `team_members.sort_order` |

---

#### Screen 8: Clients & Testimonials (`/admin/clients` → `client_logos`, `testimonials`)

| Group | Field Label | Control Type | Target Column |
| :--- | :--- | :--- | :--- |
| **Client Logos** | Brand Name, Monochrome Logo (`SVG/PNG`), Optional Website URL, Active Switch, Drag Order | Sortable Grid Cards (`IMG-CLIENT-01..N`) | `client_logos.name`, `logo_url`, `website_url`, `is_active`, `sort_order` |
| **Testimonials** | Endorsement Quote, Author Name, Role/Title, Company, Optional Linked Project (`projects.id`), Featured Switch | Sortable List Cards | `testimonials.quote`, `author_name`, `author_role`, `company`, `project_id`, `is_featured`, `sort_order` |

---

#### Screen 9: Inquiries Inbox (`/admin/inquiries` → `inquiries`)

| Field Group | Fields | Access Mode | Target Column |
| :--- | :--- | :--- | :--- |
| **Submission Payload** | Submitter Name, Email (1-click `mailto:` reply), Phone/WhatsApp, Company/Agency, Project Type, Indicative Budget, Target Timeline, Message/Script Link, Source Page URL, Timestamp | Read-Only (immutable client record) | `inquiries.name`, `email`, `phone`, `company`, `project_type`, `budget_range`, `timeline`, `message`, `source_url`, `created_at` |
| **Producer Triage** | Pipeline Status (`New` · `Contacted` · `In Discussion` · `Archived`) | Select Pill Filter & Inline Update | `inquiries.status` |
| **Producer Triage** | Internal Producer Notes | Textarea (autosaved, private to admins) | `inquiries.internal_notes` |
| **Bulk Utility** | Export Filtered Inquiries to CSV | Action Button | Client-side CSV download |

---

#### Screen 10: Legal Pages & Media Library (`/admin/legal` → `legal_pages`, `media_assets`)

| Sub-Tab | Field Label | Control Type | Target Column |
| :--- | :--- | :--- | :--- |
| **Legal Documents** | Document Selector (`Privacy Policy` `/privacy` · optional `Terms`) | Tabs | `legal_pages.slug` |
| **Legal Documents** | Page Title & Effective Date | Text + Date Picker | `legal_pages.title`, `legal_pages.effective_date` |
| **Legal Documents** | Document Body (Markdown with Live Preview) | Split Markdown Editor | `legal_pages.content_markdown` |
| **Media Library** | Uploaded Assets Grid, Search, Dimensions/Size Inspector, Editable `alt_text`, Copy URL & Unused-File Cleanup | Storage Browser | `media_assets.alt_text`, `media_assets.public_url`, `storage.objects` |
