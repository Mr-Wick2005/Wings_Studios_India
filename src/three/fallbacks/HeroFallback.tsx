import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";
import { SmartImage } from "@/components/ui";

/* ==========================================================================
   HERO FALLBACK — Architectural Three-Quarter Cinema Camera Illustration
   Renders instantaneously (0 KB network overhead) while the lazy 3D chunk
   warms up, and serves as the permanent high-craft visual under
   prefers-reduced-motion, Save-Data, or non-WebGL browsers.
   ========================================================================== */

interface HeroFallbackProps {
  imageUrl?: string;
  className?: string;
}

const COPPER = "var(--palette-copper-500)";
const COPPER_LIGHT = "var(--palette-copper-300)";
const BLUE = "var(--palette-cinema-blue-300)";
const IVORY = "var(--palette-ink-100)";
const STEEL = "var(--palette-ink-400)";
const BODY = "var(--palette-surface-2)";
const BARREL = "var(--palette-surface-1)";
const DEEP = "var(--palette-obsidian-deep)";
const SURFACE = "var(--palette-surface-2)";
const SURFACE_HIGH = "var(--palette-surface-3)";

function stop(color: string, opacity: number): CSSProperties {
  return { stopColor: color, stopOpacity: opacity };
}

export function HeroFallback({ imageUrl, className }: HeroFallbackProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("absolute inset-0 isolate overflow-hidden bg-obsidian", className)}
    >
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <radialGradient id="wsi-cam-stage" cx="68%" cy="48%" r="48%">
            <stop offset="0%" style={stop(BLUE, 0.16)} />
            <stop offset="45%" style={stop(COPPER, 0.06)} />
            <stop offset="100%" style={stop(DEEP, 0)} />
          </radialGradient>
          <linearGradient id="wsi-cam-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={stop(SURFACE_HIGH, 0.96)} />
            <stop offset="100%" style={stop(SURFACE, 0.98)} />
          </linearGradient>
          <linearGradient id="wsi-cam-glass" x1="0.2" y1="0.1" x2="0.85" y2="0.9">
            <stop offset="0%" style={stop(IVORY, 0.28)} />
            <stop offset="38%" style={stop(BLUE, 0.34)} />
            <stop offset="100%" style={stop(DEEP, 0.92)} />
          </linearGradient>
        </defs>

        <rect width="1600" height="900" fill="url(#wsi-cam-stage)" />

        {/* Architectural Cinema Camera Technical Silhouette (Desktop right, Mobile upper-center) */}
        <g className="[transform:translate(800px,290px)_scale(0.72)] md:[transform:translate(1070px,455px)_scale(1.02)]">
          {/* 15mm Twin Support Rods */}
          <line x1="-310" y1="145" x2="180" y2="175" stroke="rgba(162,165,170,0.45)" strokeWidth="10" strokeLinecap="round" />
          <line x1="-280" y1="162" x2="205" y2="192" stroke="rgba(162,165,170,0.3)" strokeWidth="10" strokeLinecap="round" />

          {/* Rear V-Mount Battery Pack */}
          <rect x="145" y="-105" width="115" height="225" rx="12" style={{ fill: BARREL, stroke: STEEL, strokeOpacity: 0.24 }} strokeWidth="1.5" />

          {/* Main Modular Cinema Camera Body */}
          <rect x="-55" y="-130" width="215" height="260" rx="16" fill="url(#wsi-cam-body)" style={{ stroke: IVORY, strokeOpacity: 0.18 }} strokeWidth="1.6" />

          {/* Side Cooling Louvers */}
          {[-72, -44, -16, 12, 40, 68].map((y) => (
            <line key={y} x1="45" y1={y} x2="132" y2={y} style={{ stroke: STEEL, strokeOpacity: 0.28 }} strokeWidth="3" />
          ))}

          {/* Operator Side SDI/LEMO Connectors & Copper REC Trigger */}
          <circle cx="-12" cy="-58" r="10" style={{ fill: COPPER }} />
          <circle cx="18" cy="-20" r="7" style={{ fill: STEEL, fillOpacity: 0.7 }} />
          <circle cx="18" cy="10" r="7" style={{ fill: STEEL, fillOpacity: 0.7 }} />
          <circle cx="18" cy="40" r="7" style={{ fill: STEEL, fillOpacity: 0.7 }} />

          {/* Top Cheeseplate Handle */}
          <path
            d="M-35,-130 L-35,-195 L125,-195 L125,-130 M-10,-195 L-10,-130 M95,-195 L95,-130"
            fill="none"
            style={{ stroke: STEEL, strokeOpacity: 0.42 }}
            strokeWidth="18"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* 5" On-Camera Director's Monitor */}
          <g transform="translate(-55,-248) rotate(-8)">
            <rect x="-55" y="-42" width="120" height="74" rx="6" style={{ fill: BODY, stroke: IVORY, strokeOpacity: 0.26 }} strokeWidth="1.5" />
            <rect x="-47" y="-34" width="104" height="58" rx="3" style={{ fill: SURFACE, stroke: BLUE, strokeOpacity: 0.35 }} strokeWidth="1" />
          </g>

          {/* PL Mount Stainless Flange & Copper Witness Collar */}
          <rect x="-92" y="-92" width="38" height="184" rx="4" style={{ fill: SURFACE_HIGH, stroke: STEEL, strokeOpacity: 0.45 }} strokeWidth="1.5" />
          <line x1="-92" y1="-88" x2="-92" y2="88" style={{ stroke: COPPER, strokeOpacity: 0.8 }} strokeWidth="3" />

          {/* Prominent Cylindrical Master Prime Lens Barrel + 0.8-MOD Focus & Zoom Gear Rings */}
          <rect x="-320" y="-102" width="228" height="204" rx="8" style={{ fill: DEEP, stroke: IVORY, strokeOpacity: 0.2 }} strokeWidth="1.5" />

          {/* Zoom Gear Teeth Band */}
          <rect x="-155" y="-108" width="34" height="216" rx="2" style={{ fill: SURFACE, stroke: STEEL, strokeOpacity: 0.5 }} strokeWidth="1.2" />
          {/* Copper Optical Index Ring */}
          <line x1="-195" y1="-102" x2="-195" y2="102" style={{ stroke: COPPER_LIGHT, strokeOpacity: 0.85 }} strokeWidth="3" />
          {/* Focus Gear Teeth Band */}
          <rect x="-258" y="-112" width="44" height="224" rx="2" style={{ fill: SURFACE, stroke: STEEL, strokeOpacity: 0.55 }} strokeWidth="1.2" />

          {/* Front Ø114mm Cinema Hood & Multi-Coated Curved Objective Glass */}
          <ellipse cx="-325" cy="0" rx="56" ry="114" style={{ fill: DEEP, stroke: IVORY, strokeOpacity: 0.28 }} strokeWidth="2" />
          <ellipse cx="-328" cy="0" rx="44" ry="96" fill="url(#wsi-cam-glass)" style={{ stroke: COPPER, strokeOpacity: 0.55 }} strokeWidth="1.5" />
          {/* Specular optical highlight arc */}
          <path d="M-344,-62 A34,76 0 0,0 -344,58" fill="none" style={{ stroke: IVORY, strokeOpacity: 0.45 }} strokeWidth="3" strokeLinecap="round" />
        </g>

        {/* Subtle 2.39:1 Frame Guide Hairlines */}
        <line x1="0" y1="84" x2="1600" y2="84" style={{ stroke: IVORY, strokeOpacity: 0.05 }} />
        <line x1="0" y1="816" x2="1600" y2="816" style={{ stroke: IVORY, strokeOpacity: 0.05 }} />
      </svg>

      {imageUrl ? (
        <SmartImage
          src={imageUrl}
          alt=""
          fit="cover"
          priority
          wrapperClassName="absolute inset-0 size-full"
          className="size-full object-cover"
        />
      ) : null}

      <div className="film-grain-subtle pointer-events-none size-full" />
    </div>
  );
}
