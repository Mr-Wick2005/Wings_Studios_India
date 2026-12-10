# Wings Studios India — Rebuild Progress Tracker

**Active Branch:** `rebuild` *(never push directly to `main`)*  
**Last Updated:** 2026-12-10  

---

## Milestone Log

### [x] Design System, Tokens, Resilient Media & Dev `/design` Workbench — *Completed 2026-12-10*
- **Design Tokens (`src/styles/tokens.css`):** Authored CSS custom properties for obsidian/surface hierarchy, anamorphic gold scale (`#C9A24D`), ink contrast tiers, semantic status colours, spacing & container rhythm, machined optical radii, elevation/glow shadows, deterministic z-index layers, and motion durations/easings (`prefers-reduced-motion` aware), wired directly into Tailwind CSS v4 via `@theme inline` in `src/index.css`.
- **Self-Hosted Typography:** Installed `@fontsource-variable/space-grotesk` and `@fontsource-variable/inter` (WOFF2 variable fonts with `font-display: swap`), removing external Google Fonts requests.
- **Core UI Kit (`src/components/ui`):** Built and exported typed, accessible primitives: `Button` (`primary`, `ghost`, `outline`, `secondary`, `destructive`, `link` + spring-damped `magnetic` prop), `Container`, `Section`, `Heading`, `Tag`, `Card` (including optical corner-tick `framed` variant), `Input`, `Textarea`, `Select`, `Modal` (including widescreen `cinema` mode), `Toast` (`Toaster` + `toast`), `Skeleton`, and `Badge`.
- **Resilient Cinema Media (`MediaPlaceholder` & `SmartImage`):** Built `MediaPlaceholder` (dark vignette, subtle film-grain, optical viewfinder corner ticks, `aspectRatio` prop, `"Image coming soon"` label) and `SmartImage` (renders real image when valid, falls back automatically to `MediaPlaceholder` when empty or on load error). Replaced raw `<img>` / CSS `backgroundImage` across `Media`, `Navbar`, `Footer`, `Team`, and `ImageWithFallback`.
- **Dev-Only `/design` Route:** Added `src/pages/DesignSystemPage.tsx` mounted via `import.meta.env.DEV` lazy import in `src/App.tsx` (dead-code eliminated from production bundle).
- **Layout Cleanup & Verification:** Removed `SplashCursor` usage from `Contact.tsx` and `Footer.tsx` (keeping `src/components/SplashCursor.tsx` intact for future evaluation), created `AGENTS.md`, verified zero console errors/warnings in Playwright across `/design` and `/`, and passed `npm run typecheck` + `npm run build`.

### [x] Architecture & Content Blueprint (`docs/BLUEPRINT.md`) — *Completed 2026-12-10*
- Created [docs/BLUEPRINT.md](docs/BLUEPRINT.md) with zero application code modifications:
  1. **Sitemap & Route Architecture:** Public routes (`/`, `/work`, `/work/:slug`, `/services`, `/about`, `/process`, `/contact`, `/privacy`, `*` 404) + hidden Auth-gated `/admin` workspace (`noindex, nofollow`).
  2. **Database Schema & Section Mapping:** Mapped all 10 routes section-by-section to 15 normalized Supabase PostgreSQL tables.
  3. **Responsive ASCII Wireframes:** Authored desktop (`1440px`) and mobile (`390px`) wireframes for `Home`, `Work`, `Project Detail`, and `Contact`.
  4. **3D Hero World Storyboard:** Designed two original optical film-world concepts (*Concept A: The Anamorphic Optical Bench* & *Concept B: The Prism Diaphragm Sanctuary*), camera coordinates across 4 scroll beats, pointer parallax clamps, mobile shader simplification, and static fallback.
  5. **Motion Specification:** Defined duration/easing tokens, GSAP vs Motion ownership boundaries, and `prefers-reduced-motion` behavior.
  6. **Image & Video Asset Inventory:** Catalogued every required image and video slot with exact aspect ratios, pixel dimensions, and byte budgets.
  7. **Admin Panel Specification:** Documented every editable field across 10 `/admin` screens.

---

## Upcoming Phases

- [ ] **Toolbox Expansion (3D & Registries)** — Install React-18-pinned R3F 3D stack (`three`, `@react-three/fiber@^8.18`, `@react-three/drei@^9.122`, `@react-three/postprocessing@^2.19`, `maath`, dev-only `leva` & `r3f-perf`, `@gltf-transform/cli`, `gltfjsx`), configure `components.json` multi-registries, add `.github/pull_request_template.md`, and author `docs/TOOLBOX.md`.
- [ ] **Supabase Schema, RLS, Storage & Seed Migration** — Provision PostgreSQL tables, `admin_users` RLS policies, `studio-media` Storage bucket, and seed initial studio content.
- [ ] **Multi-Page Routing Shell & Shared Public Chrome** — Build router and shared shell for `/`, `/work`, `/work/:slug`, `/services`, `/about`, `/process`, `/contact`, `/privacy`, `404`, and `/admin`.
- [ ] **Interactive 3D Optical World Hero & Core Public Pages**
- [ ] **Hidden `/admin` CMS Workspace & Inquiry Pipeline**
