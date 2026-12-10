# Wings Studios India — Rebuild Progress Tracker

**Active Branch:** `rebuild` *(never push directly to `main`)*  
**Last Updated:** 2026-12-11  

---

## Milestone Log

### [x] 3D Hero Asset Production, Meshopt/WebP Compression, Typed `gltfjsx` Components & Licences — *Completed 2026-12-11*
- **Blender MCP Connection Verified (Blender 5.3.1):** Installed/updated add-on via `uvx mcp-for-blender install-addon`, verified live handshake (`protocol_version: 19`), created & screenshotted `WSI_MCP_Test_Cube`, and enabled Poly Haven (CC0).
- **Hero Assets Produced & Compressed (`public/models/`, `public/hdri/`):**
  - `public/models/anamorphic-optical-bench.glb` — **124.1 KB** (down from 475.2 KB; **35,760 tris**; 15 individually addressable optical elements & 11-blade iris diaphragm for Beats 1–4)
  - `public/models/vintage-cinema-camera.glb` — **405.5 KB** (down from 962.0 KB; **17,747 tris**; Poly Haven CC0 `vintage_video_camera`, 1024px WebP PBR)
  - `public/models/film-projector-8mm.glb` — **508.3 KB** (down from 1,160.0 KB; **21,999 tris**; Poly Haven CC0 `filmstrip_projector_8mm`, cord removed, 1024px WebP PBR)
  - `public/hdri/studio_small_06_1k.hdr` — **1,655.8 KB** (Poly Haven CC0 `studio_small_06`, 1024×512 high-contrast studio IBL)
  - **Totals:** **75,506 triangles** (well under `< 50k` per hero / `< 150k` scene budget) and **2.631 MB combined** across all 3 GLBs + HDRI (strictly under the `< 3 MB` target; GLBs alone are **1.02 MB**).
- **Typed R3F Components (`src/three/objects/`):** Generated via `gltfjsx --types` (`AnamorphicOpticalBench.tsx`, `VintageCinemaCamera.tsx`, `FilmProjector8mm.tsx`) with React-18-compatible `three`, `@react-three/fiber@^8.17.10`, and `@react-three/drei@^9.120.4`.
- **Source Archival & Docs:** Saved master Blender file in gitignored `assets-src/wings-studios-hero-assets.blend`, updated `.gitignore` (`assets-src/`, `*.blend`, `*.blend1`, `.agents/mcp_config.json`), and authored `docs/ASSET_LICENSES.md` and `docs/ASSET_PIPELINE.md`.
- **Decisions Needed From You Before Hero Scene Assembly:**
  1. **Sketchfab / AI 3D Generators:** In Blender MCP, Sketchfab, Hyper3D Rodin, Tripo, and Hunyuan3D are currently **off** (no API keys configured). Decide whether to proceed with the current 100% CC0 Poly Haven + parametric **Anamorphic Optical Bench** asset set (`2.631 MB` total), or add a Sketchfab / Hyper3D key if you want to generate a different custom cinema rig/light model.
  2. **HDRI Budget (`1.62 MB`):** `studio_small_06_1k.hdr` fits comfortably within the `< 3 MB` total (`2.631 MB`). If you want an even lighter mobile payload (`< 1.3 MB` total), we can optionally replace the `.hdr` with `<Environment>` `<Lightformer>` studio softboxes in R3F on mobile.

### [x] Production Brief Contact Flow, Serverless `netlify/functions/contact.ts`, Anti-Spam & Resend Notifications — *Completed 2026-12-11*
- Built `/contact` intake form (name, work email, company/brand, dynamic categories project type, optional budget range, timeline, brief, `/privacy` consent checkbox), `netlify/functions/contact.ts` (Zod, honeypot, time check, per-IP rate limit, service-role insert, Resend email with visitor `replyTo`), `docs/CONTACT_TEST.md`, and removed all legacy EmailJS code.

### [x] Hidden `/admin` CMS Workspace, WebP Media Uploader, Draft Preview & Enquiries Inbox — *Completed 2026-12-11*
- Lazy-loaded `/admin/*` (`AdminApp-*.js`), Supabase Auth + `is_admin()` guard, lockout, inactivity timeout, `noindex`, 10 CRUD/reorder screens, client-side WebP `site-media` uploads, `?preview=1` draft preview, and JSON/CSV exports.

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

- [ ] **Interactive 3D Floating Film-Production World Hero** — Assemble the R3F optical world stage on `/` using `src/three/objects/*` + procedural volumetric light beams, neural spline paths, GPU particles, 4 scroll beats, pointer parallax clamps, mobile simplification, and reduced-motion static fallback.
- [ ] **SEO, JSON-LD, Accessibility & Lighthouse Production Polish** — Final structured metadata, OpenGraph audit, and Core Web Vitals verification.
