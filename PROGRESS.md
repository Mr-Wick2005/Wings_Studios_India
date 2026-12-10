# Wings Studios India — Rebuild Progress Tracker

**Active Branch:** `rebuild` *(never push directly to `main`)*  
**Last Updated:** 2026-12-10  

---

## Milestone Log

### [x] Architecture & Content Blueprint (`docs/BLUEPRINT.md`) — *Completed 2026-12-10*
- Created [docs/BLUEPRINT.md](docs/BLUEPRINT.md) with zero application code modifications:
  1. **Sitemap & Route Architecture:** Public routes (`/`, `/work`, `/work/:slug`, `/services`, `/about`, `/process`, `/contact`, `/privacy`, `*` 404) + hidden Auth-gated `/admin` workspace (`noindex, nofollow`).
  2. **Database Schema & Section Mapping:** Mapped all 10 routes section-by-section to 15 normalized Supabase PostgreSQL tables (`site_settings`, `hero_config`, `projects`, `project_media`, `project_credits`, `services`, `process_steps`, `pillars`, `stats`, `team_members`, `client_logos`, `testimonials`, `inquiries`, `legal_pages`, `media_assets`).
  3. **Responsive ASCII Wireframes:** Authored desktop (`1440px`) and mobile (`390px`) wireframes for `Home`, `Work`, `Project Detail`, and `Contact`.
  4. **3D Hero World Storyboard:** Designed two original optical film-world concepts (*Concept A: The Anamorphic Optical Bench* & *Concept B: The Prism Diaphragm Sanctuary* — zero literal robots or stock AI clichés), damped spline camera coordinates across 4 scroll beats, fine-pointer parallax clamps, mobile/low-GPU shader simplification, and zero-WebGL static fallback.
  5. **Motion Specification:** Defined duration/easing tokens, strict GSAP (`ScrollTrigger`, `SplitText`) vs Motion (`AnimatePresence`, `layoutId`, pointer springs) separation of duties, and `prefers-reduced-motion` accessibility behavior.
  6. **Image & Video Asset Inventory:** Catalogued every required image, video loop, showreel, poster, portrait, and SEO card with exact aspect ratios, pixel dimensions, and byte budgets.
  7. **Admin Panel Specification:** Documented every editable field across 10 `/admin` screens mapped to target database columns.

---

## Upcoming Phases

- [ ] **Phase 1 — Toolbox, Registries & Guardrails** *(Plan ready; awaiting approval & `context7` MCP tool toggle)*
  - Add `.github/pull_request_template.md`, harden `.gitignore` (`*.blend`, `.agents/mcp_config.json`, `.env*`), initialize `AGENTS.md` with mandatory **REUSE-FIRST** rule.
  - Install React-18-compatible UI (`shadcn/ui` + Magic UI / React Bits / Aceternity registries), Animation (`gsap`, `@gsap/react`, `motion`), 3D (`three`, `@react-three/fiber@^8.18`, `@react-three/drei@^9.122`, `@react-three/postprocessing@^2.19`, `maath`, dev-only `leva` & `r3f-perf`), 3D CLI tools (`@gltf-transform/cli`, `gltfjsx`), and `@fontsource` (`Space Grotesk`, `Inter`).
  - Write `docs/TOOLBOX.md`, pass `typecheck` and `build`.
- [ ] **Phase 2 — Supabase Schema, RLS, Storage & Seed Migration**
  - Provision PostgreSQL tables, `admin_users` RLS policies, `studio-media` Storage bucket, and seed current Wings Studios India projects, services, pillars, and team data.
- [ ] **Phase 3 — Routing Shell, Design Tokens & Shared Chrome**
  - Implement multi-page router (`/`, `/work`, `/work/:slug`, `/services`, `/about`, `/process`, `/contact`, `/privacy`, `404`, `/admin`).
- [ ] **Phase 4 — Interactive 3D Optical World Hero & Core Public Pages**
- [ ] **Phase 5 — Hidden `/admin` CMS Workspace & Inquiry Pipeline**
- [ ] **Phase 6 — Asset Replacement, Lighthouse / Perf Audit & Playwright E2E Verification**
