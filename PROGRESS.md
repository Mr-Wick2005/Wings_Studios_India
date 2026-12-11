# Wings Studios India — Rebuild Progress Tracker

**Active Branch:** `rebuild` *(never push directly to `main`)*  
**Last Updated:** 2026-12-11  

---

## Milestone Log

### [x] Interactive 3D Hero — Anamorphic Optical Bench (R3F, lazy, tiered) — *Completed 2026-12-11*
- **Stack (React 18 line):** `three@0.187` · `@react-three/fiber@8.18` · `@react-three/drei@9.122` · added `@react-three/postprocessing@2.19.1` (`postprocessing@6.39.6`, peer `three <0.188` ✓). Fiber v9 / drei v10 require React 19 — intentionally not used.
- **Files:** `src/three/HeroScene.tsx` (Canvas root, tier config, shader warm-up, perf governor, context-loss handling), `src/three/camera/CameraRig.tsx` (4-beat Catmull-Rom scroll path + clamped/damped pointer parallax, portrait framing), `src/three/objects/*` (procedural `GlassLens` 5 lathe elements + 11-blade iris, `CinemaGate` 2.39:1, `LightBeams` Fresnel cones + anamorphic glow sprite, `ParticleStream` GPU motes, `NeuralNetwork` single-draw-call spline morph, `StudioLights` Lightformer env — no HDRI/GLB download), `src/three/effects/HeroEffects.tsx` (Bloom + Vignette, nested lazy chunk, high tier only), `src/three/fallbacks/HeroFallback.tsx` (token-coloured SVG cinematic frame), `src/features/home/HeroSection.tsx` (instant HTML copy/CTA from `site_content`, capability gate, sticky 320svh/220svh runway). `HomePage.tsx` now renders `<HeroSection />`.
- **Loading:** HTML headline + CTAs render immediately; WebGL probe + tier pick on `requestIdleCallback`; `HeroScene` via `React.lazy`; GSAP/ScrollTrigger dynamically imported (kept out of the main chunk).
- **Chunks (gzip):** `HeroScene` **265.7 KB** · `HeroEffects` **17.1 KB** (high tier only) · GSAP core 27.9 KB + ScrollTrigger 18.2 KB (lazy). Main chunk 262.4 KB — unchanged vs. pre-hero baseline with Supabase enabled.
- **Tiers:** high (DPR≤2, 3.2 MP budget, 3,500 motes, 24 threads, transmission glass + bloom) · medium (DPR≤1.5, 1.4 MP, 1,400 motes, 14 threads, single-pass glass, no post FX) · low (DPR≤1, 0.8 MP, 500 motes, 8 threads). Integrated/mobile GPUs cap at medium. One-way `PerformanceMonitor` (armed after 2.5 s grace) steps down a tier on sustained <35 fps, then falls back to the static frame.
- **Fallbacks/lifecycle:** HeroFallback on reduced motion, Save-Data, no WebGL, chunk/scene error (error boundary), `webglcontextlost`, or perf floor. `frameloop="never"` when hero off-screen (IntersectionObserver) or tab hidden. Explicit disposal of all imperatively created geometries/materials; R3F disposes renderer on route change. Canvas is `pointer-events: none` — never traps scroll; CTAs are never animated.
- **Measured (Intel UHD, ANGLE/D3D11, preview build):** desktop medium tier 59–60 fps beats 1–3, ~50 fps beat 4; 375×812 @3x emulated mobile medium tier 60 fps all beats; zero console errors; both CTAs in view and clickable at load.
- **Simplified vs. storyboard:** MeshTransmissionMaterial → native `MeshPhysicalMaterial` transmission (one shared pass) on high only; HDRI → procedural Lightformers; mobile keeps 4 beats on a shorter 220svh runway; Beat 4 camera stops at z=1.85 (storyboard z=1.1 sits inside the front glass with this geometry); high tier untested on a discrete GPU here.
- **Follow-ups:** live Supabase `site_content` rows contain mojibake (`â€”`, `Â·`) — re-import `supabase/seed.sql` as UTF-8; optional beat-caption keys `home.hero.beat{2,3,4}.{label,body}` and `home.hero.fallbackImage` can be added to `/admin`.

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

- [ ] **SEO, JSON-LD, Accessibility & Lighthouse Production Polish** — Final structured metadata, OpenGraph audit, and Core Web Vitals verification.
