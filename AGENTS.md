# Wings Studios India — Agent Engineering Rules

## 1. Git & Branch Discipline
- Active development happens strictly on branch **`rebuild`** (or feature branches off `rebuild`).
- **Never push directly to `main`.**
- Never commit `.env*` secrets, `.agents/mcp_config.json`, `node_modules/`, `dist/`, `build/`, or raw 3D source files (`*.blend`, `*.blend1`).

## 2. Reuse-First Assembly Rule
- **REUSE-FIRST:** Before writing any UI, animation, or 3D component, search the project toolbox (`src/components/ui`, `docs/TOOLBOX.md`) and component registries via the `shadcn` and `Context7` MCP tools and install/reuse an existing primitive.
- Only write custom code to compose primitives and adapt them to Wings Studios India design tokens. Never hand-write boilerplate that a library or CLI generates.

## 3. Design System & Token Contract
- **Tokens Source of Truth:** All colours, surfaces, spacing, radii, shadows, z-index layers, and motion durations/easings live in `src/styles/tokens.css` and are wired into Tailwind CSS v4 via `@theme inline`.
- **Semantic Utilities Only:** Use semantic classes (`bg-background`, `bg-surface-1`, `text-primary`, `text-ink-secondary`, `border-border`, `font-display`, `font-sans`, `duration-ui`, `ease-cinematic`) rather than raw Tailwind palette colours (`bg-blue-500`, `text-gray-400`).
- **Typography:** Self-hosted `@fontsource-variable/space-grotesk` (`font-display`) and `@fontsource-variable/inter` (`font-sans`) with `font-display: swap`.
- **Images & Fallbacks:** **Always use `<SmartImage />`** (`src/components/ui/smart-image.tsx`) everywhere images appear so missing or broken URLs automatically degrade into `<MediaPlaceholder />` (cinematic dark frame + subtle film-grain). Never render unguarded raw `<img>` tags.

## 4. Motion & Accessibility
- **GSAP vs Motion:** GSAP (`ScrollTrigger`, `SplitText`, `useGSAP`) owns scroll-scrubbed/pinned timelines and masked editorial text reveals; Motion (`motion/react`) owns mount/unmount presence, `layoutId` shared transitions, and interactive spring physics. Never animate the same DOM element with both.
- **Accessibility:** Respect `prefers-reduced-motion: reduce`, maintain WCAG contrast, preserve visible `:focus-visible` rings, and keep all overlays/forms keyboard-navigable.

## 5. Verification Gates
- Every change must pass `npm run typecheck` and `npm run build` with zero errors.
- UI changes must be visually verified with Playwright before completion.
