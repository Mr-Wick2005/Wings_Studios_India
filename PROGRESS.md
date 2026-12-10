# Wings Studios India — Rebuild Progress Tracker

**Active Branch:** `rebuild` *(never push directly to `main`)*  
**Last Updated:** 2026-12-11  

---

## Milestone Log

### [x] Hidden `/admin` CMS Workspace, WebP Media Uploader, Draft Preview & Enquiries Inbox — *Completed 2026-12-11*
- **Zero-Byte Public Bundle Impact (`src/App.tsx`, `src/admin/AdminApp.tsx`):** Lazy-loaded `/admin/*` outside `<PublicLayout />` (`build/assets/AdminApp-*.js` emitted as a dedicated lazy chunk so `zod`, `@dnd-kit/*`, and all admin screens add zero bytes to the public visitor bundle).
- **Hardened Single-Admin Auth Gate (`src/admin/AdminAuthContext.tsx`, `src/admin/screens/AdminLoginPage.tsx`):**
  - Email + password login only (Supabase Auth; no sign-up, no social login).
  - Enforced `public.is_admin()` RPC verification (immediately signs out any non-admin session and renders zero admin UI while unverified).
  - Added 5-attempt / 5-minute lockout with live countdown banner, 30-minute inactivity session timeout, Sign Out button, and automatic `<meta name="robots" content="noindex, nofollow" />`.
- **10 Complete Admin Screens (`src/admin/screens/*`, `src/admin/components/*`):**
  - **Dashboard (`/admin`):** Live project totals, published vs. draft counts, new unread enquiries count, quick-action cards, and recent briefs feed.
  - **CRUD + Draft/Published Toggle + `@dnd-kit` Drag-to-Reorder + Delete Confirm:** Projects (all case-study narratives, category, `is_concept` & `is_featured` toggles, `project_media` gallery manager, credits editor, video URL, SEO fields), Categories, Services, Process Steps, Team Members, and Showreel.
  - **Site Content (`/admin/content`):** Grouped editor for hero headline/subheadline/tagline/CTAs, positioning, about narrative, page headers, CTA copy, footer copyright text, and interactive add/reorder editors for `studio.stats` and `studio.pillars`.
  - **Site Settings (`/admin/settings`):** Contact email, phone, Mumbai office address, Google Maps link, social profiles, global SEO defaults, logo, brand card, favicon, and default OG share image.
  - **Enquiries Inbox (`/admin/enquiries`):** Status filter tabs, full brief reader, 1-click Mark Handled / Reopen toggle, workflow status selector, private internal producer notes, delete confirmation, and 1-click **Export CSV**.
- **Client-Side WebP Compression & `site-media` Storage (`src/admin/lib/imageUpload.ts`, `src/admin/components/ImageUploadField.tsx`):** Compresses uploads in-browser via `<canvas>` to WebP (`max 2000px`, `<= 5 MB`), uploads to `site-media`, enforces alt text via Zod schemas (`src/admin/lib/schemas.ts`), previews via `<SmartImage />`, and supports replace/remove (restoring `<MediaPlaceholder />` automatically).
- **Admin-Only Draft Preview & JSON Backup (`src/lib/content/index.ts`, `src/components/layout/PublicLayout.tsx`, `src/admin/lib/adminApi.ts`):** Added `?preview=1` draft visibility gated strictly by `public.is_admin()` with an active preview banner, plus 1-click **Export JSON Backup** downloading all 10 tables.
- **E2E Playwright Verification:** Verified unauthenticated redirect & `noindex`, attempt counter, login, Zod validation errors, 1.42 MB PNG → 106 KB WebP compression & upload to `site-media`, draft isolation vs. `?preview=1`, live publish to `/work/:slug`, unpublish, delete confirmation, mobile `375px` drawer, and logout.

### [x] Supabase Backend Schema, RLS, Storage, Seed SQL & Live Data Layer — *Completed 2026-12-10*
- **Environment Template (`.env.example`):** Added placeholders-only template for `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, server-only `SUPABASE_SERVICE_ROLE_KEY`, server-only `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `ADMIN_EMAIL`.
- **Initial Migration (`supabase/migrations/001_init.sql`):**
  - Created all 11 tables: `admin_users` (with database-level `singleton_guard` 1-row constraint), `site_settings`, `site_content` (`key text primary key, value jsonb`), `categories`, `projects`, `project_media`, `services`, `team_members`, `process_steps`, `showreel`, and `enquiries`—with `sort_order`, `status` (`draft`/`published`), `created_at`/`updated_at` triggers, and alt-text columns on every image field.
  - Defined `public.is_admin()` (`SECURITY DEFINER SET search_path = ''`) and enabled **Row Level Security on every table**.
  - Configured `site-media` Storage bucket (`public = true`, admin-only writes, image MIME types only, `5 MB` file size limit).
- **Idempotent Database Seed (`supabase/seed.sql`):** Mirrored `src/lib/content/seed.ts` across settings, copy, stats/pillars JSONB, showreel, categories, 6 projects, 12 gallery plates, 4 services, 5 process steps, and 4 team members.
- **Beginner Setup Runbook (`docs/SUPABASE_SETUP.md`):** Documented SQL migration & seed execution, disabling public Auth sign-ups, creating the single admin user, registering its UID in `admin_users`, and configuring `.env.local` without storing passwords in files.
- **Supabase-First Data Layer with Seed Fallback (`src/lib/supabase/client.ts`, `src/lib/content/mappers.ts`, `src/lib/content/index.ts`):** Installed `@supabase/supabase-js` and switched all content readers/writers to query Supabase when configured while automatically falling back to `seed.ts` when `.env.local` keys are absent.

### [x] All Public Pages, Content Types, Seed Data Layer & Responsive Chrome — *Completed 2026-12-10*
- Built `src/types/content.ts`, `src/lib/content/seed.ts`, and all 9 public routes (`/`, `/work`, `/work/:slug`, `/services`, `/about`, `/process`, `/contact`, `/privacy`, `*` 404) with keyboard-accessible mobile drawer, empty-section hiding, zero dead links, and Playwright verification at `375px`, `768px`, and `1440px`.

### [x] Design System, Tokens, Resilient Media & Dev `/design` Workbench — *Completed 2026-12-10*
- Authored `src/styles/tokens.css` wired into Tailwind CSS v4, self-hosted `Space Grotesk` & `Inter` (`font-display: swap`), 15 UI/media primitives (`SmartImage`, `MediaPlaceholder`, magnetic `Button`, etc.), and dev-only `/design` workbench.

### [x] Architecture & Content Blueprint (`docs/BLUEPRINT.md`) — *Completed 2026-12-10*
- Authored [docs/BLUEPRINT.md](docs/BLUEPRINT.md) covering the 10-route sitemap, schema mapping, ASCII wireframes, 3D Hero storyboard, motion spec, asset slot inventory, and 10-screen `/admin` field spec.

---

## Upcoming Phases

- [ ] **Interactive 3D Floating Film-Production World Hero** — Build the R3F optical world stage on `/` with 4 scroll beats, pointer parallax clamps, mobile simplification, and reduced-motion static fallback.
- [ ] **Resend Email Notification Edge Function & Production Polish** — Wire server-side enquiry notification emails, SEO/JSON-LD audit, and Lighthouse performance pass.
