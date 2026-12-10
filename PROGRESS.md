# Wings Studios India — Rebuild Progress Tracker

**Active Branch:** `rebuild` *(never push directly to `main`)*  
**Last Updated:** 2026-12-10  

---

## Milestone Log

### [x] Supabase Backend Schema, RLS, Storage, Seed SQL & Live Data Layer — *Completed 2026-12-10*
- **Environment Template (`.env.example`):** Added placeholders-only template for `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, server-only `SUPABASE_SERVICE_ROLE_KEY`, server-only `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `ADMIN_EMAIL`.
- **Initial Migration (`supabase/migrations/001_init.sql`):**
  - Created all 11 tables: `admin_users` (with database-level `singleton_guard` 1-row constraint), `site_settings`, `site_content` (`key text primary key, value jsonb`), `categories`, `projects` (with `summary`, `category_id`, `cover_image_url`/`alt`, `card_image_url`/`alt`, `video_url`, `year`, `client_name`, `is_concept`, `is_featured`, `brief`, `concept`, `approach`, `outcome`, `deliverables`, `credits jsonb`, `seo_title`, `seo_description`, `og_image_url`/`alt`), `project_media`, `services`, `team_members`, `process_steps`, `showreel`, and `enquiries`—with `sort_order`, `status` (`draft`/`published`), `created_at`/`updated_at` triggers, and alt-text columns on every image field.
  - Defined `public.is_admin()` (`SECURITY DEFINER SET search_path = ''`) and enabled **Row Level Security on every table** (public `SELECT` restricted to `status = 'published'` plus `site_settings`/`site_content`; public `INSERT`-only on `enquiries` with zero public read; `is_admin()` required for all writes and enquiry reads).
  - Configured `site-media` Storage bucket (`public = true`, admin-only writes, image MIME types only, `5 MB` file size limit).
- **Idempotent Database Seed (`supabase/seed.sql`):** Mirrored `src/lib/content/seed.ts` across settings, copy, stats/pillars JSONB, showreel, categories, 6 projects, 12 gallery plates, 4 services, 5 process steps, and 4 team members.
- **Beginner Setup Runbook (`docs/SUPABASE_SETUP.md`):** Documented SQL migration & seed execution, disabling public Auth sign-ups, creating the single admin user, registering its UID in `admin_users`, and configuring `.env.local` without storing passwords in files.
- **Supabase-First Data Layer with Seed Fallback (`src/lib/supabase/client.ts`, `src/lib/content/mappers.ts`, `src/lib/content/index.ts`):** Installed `@supabase/supabase-js` and switched all content readers/writers to query Supabase when configured while automatically falling back to `seed.ts` when `.env.local` keys are absent. Verified `npm run typecheck`, `npm run build`, and Playwright zero-error boot.

### [x] All Public Pages, Content Types, Seed Data Layer & Responsive Chrome — *Completed 2026-12-10*
- Built `src/types/content.ts`, `src/lib/content/seed.ts`, and all 9 public routes (`/`, `/work`, `/work/:slug`, `/services`, `/about`, `/process`, `/contact`, `/privacy`, `*` 404) with keyboard-accessible mobile drawer, empty-section hiding, zero dead links, and Playwright verification at `375px`, `768px`, and `1440px`.

### [x] Design System, Tokens, Resilient Media & Dev `/design` Workbench — *Completed 2026-12-10*
- Authored `src/styles/tokens.css` wired into Tailwind CSS v4, self-hosted `Space Grotesk` & `Inter` (`font-display: swap`), 15 UI/media primitives (`SmartImage`, `MediaPlaceholder`, magnetic `Button`, etc.), and dev-only `/design` workbench.

### [x] Architecture & Content Blueprint (`docs/BLUEPRINT.md`) — *Completed 2026-12-10*
- Authored [docs/BLUEPRINT.md](docs/BLUEPRINT.md) covering the 10-route sitemap, schema mapping, ASCII wireframes, 3D Hero storyboard, motion spec, asset slot inventory, and 10-screen `/admin` field spec.

---

## Upcoming Phases

- [ ] **Hidden `/admin` CMS Workspace & Inquiry Inbox** — Build Supabase Auth login gate (`/admin/login`), protected CRUD screens for settings, copy, projects + `site-media` image uploads, services, process, team, showreel, and enquiries inbox, plus Resend email Edge Function.
- [ ] **Interactive 3D Floating Film-Production World Hero** — Build the R3F optical world stage on `/` with 4 scroll beats, pointer parallax clamps, mobile simplification, and reduced-motion static fallback.
