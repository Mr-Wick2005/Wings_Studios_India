# Wings Studios India — Rebuild Progress Tracker

**Active Branch:** `rebuild` *(never push directly to `main`)*  
**Last Updated:** 2026-12-11  

---

## Milestone Log

### [x] Production Brief Contact Flow, Serverless `netlify/functions/contact.ts`, Anti-Spam & Resend Notifications — *Completed 2026-12-11*
- **Contact Form (`src/pages/ContactPage.tsx`, `src/components/ui/checkbox.tsx`, `src/lib/contactSchema.ts`, `src/lib/contactClient.ts`):**
  - Built accessible production brief intake form with **Name**, **Work Email**, **Company / Brand**, **Project Type** (populated dynamically from live Supabase `categories`), **Budget Range (optional)**, **Timeline**, **Production Brief** (`6000`-char counter), and **Privacy Policy consent checkbox** linked to `/privacy`.
  - Implemented distinct loading (`Sending Brief...` + disabled controls + `AbortController` timeout), error (inline Zod field errors + `role="alert"` banner with direct studio email fallback preserving user input), and success (`role="status"` reference ID confirmation + reset) states with zero secret keys in client code.
- **Serverless Function (`netlify/functions/contact.ts`, `netlify.toml`, `tsconfig.functions.json`):**
  - Validated payloads with shared Zod contract (`contactSubmissionSchema`).
  - Added hidden off-screen **honeypot** trap (silently drops automated bot posts with zero DB/email side effects), **minimum human fill-time check** (`2.5s`), and **per-IP sliding-window rate limiter** (`5` requests / `15` minutes with `Retry-After` `429`).
  - Persisted validated briefs into `public.enquiries` using server-only `SUPABASE_SERVICE_ROLE_KEY`.
  - Wired studio notification emails via **Resend** (`RESEND_API_KEY`) to `CONTACT_TO_EMAIL` with `replyTo` set to the visitor's work email and HTML-escaped callsheet formatting.
- **Verification Runbook & EmailJS Removal (`docs/CONTACT_TEST.md`):**
  - Authored `docs/CONTACT_TEST.md` covering local `netlify dev` setup, anti-spam testing, Supabase verification, and 3-layer Resend delivery + `Reply-To` verification.
  - Verified the full contact flow in Playwright + live Supabase, then removed legacy `src/components/Contact.tsx`, removed `emailjs` from `src/lib/content/index.ts`, and uninstalled `@emailjs/browser`.

### [x] Hidden `/admin` CMS Workspace, WebP Media Uploader, Draft Preview & Enquiries Inbox — *Completed 2026-12-11*
- **Zero-Byte Public Bundle Impact (`src/App.tsx`, `src/admin/AdminApp.tsx`):** Lazy-loaded `/admin/*` outside `<PublicLayout />` (`build/assets/AdminApp-*.js` emitted as a dedicated lazy chunk so `zod`, `@dnd-kit/*`, and all admin screens add zero bytes to the public visitor bundle).
- **Hardened Single-Admin Auth Gate (`src/admin/AdminAuthContext.tsx`, `src/admin/screens/AdminLoginPage.tsx`):**
  - Email + password login only (Supabase Auth; no sign-up, no social login).
  - Enforced `public.is_admin()` RPC verification (immediately signs out any non-admin session and renders zero admin UI while unverified).
  - Added 5-attempt / 5-minute lockout with live countdown banner, 30-minute inactivity session timeout, Sign Out button, and automatic `<meta name="robots" content="noindex, nofollow" />`.
- **10 Complete Admin Screens (`src/admin/screens/*`, `src/admin/components/*`):**
  - **Dashboard (`/admin`):** Live project totals, published vs. draft counts, new unread enquiries count, quick-action cards, and recent briefs feed.
  - **CRUD + Draft/Published Toggle + `@dnd-kit` Drag-to-Reorder + Delete Confirm:** Projects, Categories, Services, Process Steps, Team Members, and Showreel.
  - **Site Content (`/admin/content`):** Grouped editor for hero headline/subheadline/tagline/CTAs, positioning, about narrative, page headers, CTA copy, footer copyright text, and interactive editors for `studio.stats` and `studio.pillars`.
  - **Site Settings (`/admin/settings`):** Contact email, phone, Mumbai office address, Google Maps link, social profiles, global SEO defaults, logo, brand card, favicon, and default OG share image.
  - **Enquiries Inbox (`/admin/enquiries`):** Status filter tabs, full brief reader, 1-click Mark Handled / Reopen toggle, workflow status selector, private internal producer notes, delete confirmation, and 1-click **Export CSV**.
- **Client-Side WebP Compression & `site-media` Storage (`src/admin/lib/imageUpload.ts`, `src/admin/components/ImageUploadField.tsx`):** Compresses uploads in-browser via `<canvas>` to WebP (`max 2000px`, `<= 5 MB`), uploads to `site-media`, enforces alt text via Zod schemas (`src/admin/lib/schemas.ts`), previews via `<SmartImage />`, and supports replace/remove.
- **Admin-Only Draft Preview & JSON Backup (`src/lib/content/index.ts`, `src/components/layout/PublicLayout.tsx`, `src/admin/lib/adminApi.ts`):** Added `?preview=1` draft visibility gated strictly by `public.is_admin()` with an active preview banner, plus 1-click **Export JSON Backup**.

### [x] Supabase Backend Schema, RLS, Storage, Seed SQL & Live Data Layer — *Completed 2026-12-10*
- Created `.env.example`, `supabase/migrations/001_init.sql` (11 tables, `is_admin()`, full RLS, `site-media` bucket), `supabase/seed.sql`, `docs/SUPABASE_SETUP.md`, and Supabase-first `src/lib/content/` data layer with seed fallback.

### [x] All Public Pages, Content Types, Seed Data Layer & Responsive Chrome — *Completed 2026-12-10*
- Built `src/types/content.ts`, `src/lib/content/seed.ts`, and all 9 public routes (`/`, `/work`, `/work/:slug`, `/services`, `/about`, `/process`, `/contact`, `/privacy`, `*` 404).

### [x] Design System, Tokens, Resilient Media & Dev `/design` Workbench — *Completed 2026-12-10*
- Authored `src/styles/tokens.css` wired into Tailwind CSS v4, self-hosted `Space Grotesk` & `Inter` (`font-display: swap`), 15 UI/media primitives (`SmartImage`, `MediaPlaceholder`, magnetic `Button`, etc.), and dev-only `/design` workbench.

### [x] Architecture & Content Blueprint (`docs/BLUEPRINT.md`) — *Completed 2026-12-10*
- Authored [docs/BLUEPRINT.md](docs/BLUEPRINT.md) covering the 10-route sitemap, schema mapping, ASCII wireframes, 3D Hero storyboard, motion spec, asset slot inventory, and 10-screen `/admin` field spec.

---

## Upcoming Phases

- [ ] **Interactive 3D Floating Film-Production World Hero** — Build the R3F optical world stage on `/` with 4 scroll beats, pointer parallax clamps, mobile simplification, and reduced-motion static fallback.
- [ ] **SEO, JSON-LD, Accessibility & Lighthouse Production Polish** — Final structured metadata, OpenGraph audit, and Core Web Vitals verification.
