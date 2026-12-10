# Wings Studios India — Rebuild Progress Tracker

**Active Branch:** `rebuild` *(never push directly to `main`)*  
**Last Updated:** 2026-12-10  

---

## Milestone Log

### [x] All Public Pages, Content Types, Seed Data Layer & Responsive Chrome — *Completed 2026-12-10*
- **Domain Content Types (`src/types/content.ts`):** Defined strict TypeScript interfaces for `SiteSettings`, `SiteContent` (key/value page copy), `Project`, `Category`, `Service`, `TeamMember`, `ProcessStep`, `Showreel`, `Enquiry`, `StudioStat`, and `StudioPillar`.
- **Single-Folder Data Layer (`src/lib/content/`):** Implemented async data-access functions (`getSiteSettings`, `getSiteContent`, `getShowreel`, `getCategories`, `getProjects`, `getFeaturedProjects`, `getProjectBySlug`, `getServices`, `getProcessSteps`, `getTeamMembers`, `getStudioStats`, `getStudioPillars`, `submitEnquiry`) backed by `src/lib/content/seed.ts`. Incorporated all existing repo assets (`favicon.ico`, `logowings.png`, `logowings.jpg`, `background_video.mp4`, `whoweare-section.png`, the 5 original project visuals `lankasur.jpg` & `1.png`–`4.png`, the 4 service stills, founder & team portraits, and studio positioning) paired with clearly tagged sample case-study narratives and intentional empty placeholder slots (`""` → `SmartImage` / `MediaPlaceholder`). Verified zero direct `seed.ts` imports anywhere outside `src/lib/content/`.
- **9 Public Routes (`react-router-dom`):**
  - `/` (`HomePage`): Static cinematic anamorphic-gradient hero (3D world deferred to next phase), positioning statement + KPI stats, interactive showreel block + cinema modal, featured work grid, 4-unit services snapshot, 5-gate process strip, Mumbai studio intro + core pillars, and enquiry CTA.
  - `/work` (`WorkPage`): URL-synced category filter bar (`?category=`) with real **loading** skeleton grid, **empty** filter slate (`Feature Films` → 1-click reset or private reel enquiry), and **error** recovery slate (`Try Again`).
  - `/work/:slug` (`ProjectDetailPage`): Master video/cover frame, overview & callsheet metadata, brief, concept, approach, deliverables, gallery/video breakdown, crew credits, and previous/next navigation (plus missing-slug recovery).
  - `/services` (`ServicesPage`), `/about` (`AboutPage`), `/process` (`ProcessPage`), `/contact` (`ContactPage` with validation, busy state, inline confirmation + toast, and `?service=` / `?project=` prefill), `/privacy` (`PrivacyPage`), and `*` (`NotFoundPage` 404 recovery).
- **Accessible Chrome, Empty-Section Hiding & Zero Dead Links:** Built `SiteHeader` (skip link, active route underline, focus-trapped mobile drawer closing on `Escape` and restoring trigger focus) and `SiteFooter` (auto-hiding empty social channels, zero `#` dead links across all 10 routes).
- **Responsive & Build Verification:** Verified in Playwright across **`375px`**, **`768px`**, and **`1440px`** viewports (`0` console errors, `0` console warnings, `0` horizontal overflow, `0` dead links), and passed `npm run typecheck` + `npm run build`.

### [x] Design System, Tokens, Resilient Media & Dev `/design` Workbench — *Completed 2026-12-10*
- **Design Tokens (`src/styles/tokens.css`):** Authored CSS custom properties for colours, spacing, radii, shadows, z-index, and motion durations/easings, wired into Tailwind CSS v4 via `@theme inline`.
- **Self-Hosted Fonts:** Installed `@fontsource-variable/space-grotesk` and `@fontsource-variable/inter` with `font-display: swap`.
- **UI Primitives (`src/components/ui`):** Built `Button` (primary, ghost, magnetic), `Container`, `Section`, `Heading`, `Tag`, `Card`, `Input`, `Textarea`, `Select`, `Modal`, `Toast`, `Skeleton`, `Badge`, `MediaPlaceholder`, and `SmartImage`, plus dev-only `/design` route and `SplashCursor` layout removal.

### [x] Architecture & Content Blueprint (`docs/BLUEPRINT.md`) — *Completed 2026-12-10*
- Authored [docs/BLUEPRINT.md](docs/BLUEPRINT.md) covering the 10-route sitemap, 15-table Supabase schema mapping, ASCII wireframes, 3D Hero storyboard, motion spec, asset slot inventory, and 10-screen `/admin` field spec.

---

## Upcoming Phases

- [ ] **Interactive 3D Floating Film-Production World Hero** — Build the R3F optical world stage (4 scroll beats, damped spline camera, fine-pointer parallax clamps, mobile simplification, and reduced-motion static fallback) replacing the temporary static gradient hero on `/`.
- [ ] **Supabase Database Schema, RLS, Storage & Live Data Swap** — Provision PostgreSQL tables, `studio-media` Storage bucket, and swap `src/lib/content/index.ts` from `seed.ts` to live Supabase queries.
- [ ] **Hidden `/admin` CMS Workspace & Inquiry Inbox**
