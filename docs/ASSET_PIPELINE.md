# Wings Studios India — 3D Hero Asset Pipeline

This document describes the reproducible pipeline used to source, clean, optimize, compress, and type-generate all 3D hero assets for **Concept A (*"The Anamorphic Optical Bench"*)** defined in `docs/BLUEPRINT.md`.

Procedural effects (volumetric light beams, 24 neural spline paths, and GPU particle streams) are built in React Three Fiber code rather than Blender.

---

## 1. Blender MCP Connection Setup

1. Install **Blender 5.x** (verified with **Blender 5.3.1** on Windows).
2. Install or update the MCP add-on:
   ```powershell
   uvx mcp-for-blender install-addon
   ```
3. Launch Blender with the MCP server enabled (or enable **Interface: MCP for Blender** in `Preferences → Add-ons` and click **Connect to MCP server** in the 3D Viewport `N` sidebar):
   ```powershell
   & "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --python-expr "import bpy, addon_utils; addon_utils.enable('blender_mcp', default_set=True, persistent=True); bpy.ops.blendermcp.start_server()"
   ```
4. In the Blender MCP sidebar panel, toggle on **Poly Haven** (free, CC0, no API key required).
   - *(Optional)* To also use **Sketchfab** (commercial licences only) or AI 3D generators (**Hyper3D Rodin**, **Tripo**, **Hunyuan3D**), add the respective provider API key in the Blender MCP panel before running `search_assets` / `generate_3d`.

---

## 2. Asset Sourcing Order & Poly / Size Budgets

Assets are sourced strictly in this priority order:
1. **Poly Haven (CC0):** HDRI studio lighting (`studio_small_06` at `1k`), PBR textures, and cinema hardware models (`vintage_video_camera`, `filmstrip_projector_8mm`).
2. **Sketchfab:** Only models explicitly licensed for commercial use (CC-BY / CC0), never NC/ND.
3. **AI 3D Generation (Hyper3D Rodin / Tripo / Hunyuan3D)** or **parametric Blender optical assemblies** for bespoke hero objects (such as the deconstructed 5-element anamorphic lens & `2.39:1` cinema gate).

### Hard Budgets
- **Single hero object:** `< 50,000` triangles
- **Total 3D hero scene:** `< 150,000` triangles (current total: **`75,506` triangles**)
- **Texture resolution:** Max `1024×1024` (`2048×2048` max for main focal object only)
- **Combined delivered payload (`public/models/*` + `public/hdri/*`):** **`< 3.0 MB`** (current total: **`~2.63 MB`**)

---

## 3. Blender Cleanup & Raw Export (`assets-src/`)

Master Blender source files live in `assets-src/` (gitignored via `.gitignore` along with `*.blend` and `*.blend1`):
- Master scene file: `assets-src/wings-studios-hero-assets.blend`
- Uncompressed intermediate GLBs: `assets-src/exports/*.raw.glb`

Per-model cleanup checklist in Blender:
1. Remove stray non-hero sub-parts (e.g., power cords/plugs on `filmstrip_projector_8mm`).
2. Join static sub-parts into one mesh (keep axial optical elements separate on `AnamorphicOpticalBench` so R3F can animate Beats 1–4).
3. Center origin to bounding-box center, normalize scale, and **Apply All Transforms** (`Location / Rotation / Scale`).
4. Apply Collapse Decimate modifier whenever a mesh exceeds its triangle target.
5. Verify PBR textures are `<= 1024px` (`<= 2048px` for main object) and export GLB with WebP image encoding (`quality=82`).
6. Export `studio_small_06_1k.hdr` directly to `public/hdri/studio_small_06_1k.hdr`.

---

## 4. Compression with `@gltf-transform/cli` (Meshopt + WebP)

Compress every raw GLB from `assets-src/exports/` into `public/models/`:

```powershell
# Main optical bench — preserve individual axial sub-meshes (--join false) for scroll choreography
npx gltf-transform optimize "assets-src\exports\anamorphic-optical-bench.raw.glb" `
  "public\models\anamorphic-optical-bench.glb" `
  --compress meshopt --texture-compress webp --texture-size 1024 --simplify false --join false

# Supporting cinema props — full optimization + Meshopt + WebP
npx gltf-transform optimize "assets-src\exports\vintage-cinema-camera.raw.glb" `
  "public\models\vintage-cinema-camera.glb" `
  --compress meshopt --texture-compress webp --texture-size 1024 --simplify false

npx gltf-transform optimize "assets-src\exports\film-projector-8mm.raw.glb" `
  "public\models\film-projector-8mm.glb" `
  --compress meshopt --texture-compress webp --texture-size 1024 --simplify false
```

*(Note: When loading Meshopt-compressed GLBs in React Three Fiber, `@react-three/drei`'s `useGLTF` automatically decodes `EXT_meshopt_compression` via `meshopt_decoder`.)*

---

## 5. Typed React Component Generation (`gltfjsx`)

Generate strongly-typed R3F components in `src/three/objects/`:

```powershell
npx gltfjsx "public\models\anamorphic-optical-bench.glb" --types --root public --output "src\three\objects\AnamorphicOpticalBench.tsx"
npx gltfjsx "public\models\vintage-cinema-camera.glb" --types --root public --output "src\three\objects\VintageCinemaCamera.tsx"
npx gltfjsx "public\models\film-projector-8mm.glb" --types --root public --output "src\three\objects\FilmProjector8mm.tsx"
```

After regenerating any asset:
1. Update `docs/ASSET_LICENSES.md` with source URL, author, licence, and date.
2. Verify combined payload size in `public/models/` + `public/hdri/` remains `< 3 MB`.
3. Run `npm run typecheck` and `npm run build` with zero errors.
