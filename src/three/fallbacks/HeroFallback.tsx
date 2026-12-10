import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";
import { SmartImage } from "@/components/ui";

/* ==========================================================================
   HERO FALLBACK — static cinematic frame of the Anamorphic Optical Bench.
   Used when WebGL is unavailable, on scene error / context loss, under
   prefers-reduced-motion or Save-Data, and as the poster while the lazy
   3D chunk downloads. Pure SVG/CSS: zero network cost, zero three.js.
   Colours resolve from design tokens via CSS (not SVG attributes, which
   cannot read custom properties). An optional CMS still layers on top.
   ========================================================================== */

interface HeroFallbackProps {
  /** Optional art-directed still (e.g. a render of Beat 1). */
  imageUrl?: string;
  className?: string;
}

const GOLD_300 = "var(--palette-gold-300)";
const GOLD_400 = "var(--palette-gold-400)";
const GOLD_500 = "var(--palette-gold-500)";
const COOL = "var(--info)";
const RING = "var(--palette-surface-3)";

function stop(color: string, opacity: number): CSSProperties {
  return { stopColor: color, stopOpacity: opacity };
}

const IRIS_POINTS = Array.from({ length: 11 }, (_, i) => {
  const angle = (i / 11) * Math.PI * 2 - Math.PI / 2;
  return `${(Math.cos(angle) * 46).toFixed(1)},${(Math.sin(angle) * 46).toFixed(1)}`;
}).join(" ");

const THREADS = [
  "M-760,-250 C-520,-210 -300,-60 -150,-12 S 60,8 380,-140",
  "M-780,120 C-540,90 -310,40 -150,8 S 70,-4 380,140",
  "M-720,-40 C-500,-30 -320,-14 -150,0 S 80,2 380,-40",
  "M-700,300 C-480,220 -300,70 -150,20 S 60,-6 380,40",
  "M-740,-330 C-500,-260 -320,-90 -150,-24 S 70,10 380,100",
];

const ELEMENTS = [
  { x: -150, rx: 70, ry: 118, o: 0.35 },
  { x: -82, rx: 64, ry: 98, o: 0.45 },
  { x: -10, rx: 74, ry: 128, o: 0.55 },
  { x: 52, rx: 78, ry: 138, o: 0.65 },
  { x: 120, rx: 86, ry: 156, o: 0.9 },
];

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
          <radialGradient id="hero-fb-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" style={stop(GOLD_300, 0.5)} />
            <stop offset="30%" style={stop(GOLD_500, 0.14)} />
            <stop offset="100%" style={stop(GOLD_500, 0)} />
          </radialGradient>
          <linearGradient id="hero-fb-beam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={stop(GOLD_300, 0.3)} />
            <stop offset="100%" style={stop(GOLD_500, 0)} />
          </linearGradient>
          <linearGradient id="hero-fb-thread" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={stop(COOL, 0)} />
            <stop offset="45%" style={stop(COOL, 0.45)} />
            <stop offset="60%" style={stop(GOLD_300, 0.7)} />
            <stop offset="100%" style={stop(GOLD_500, 0.1)} />
          </linearGradient>
          <radialGradient id="hero-fb-glass" cx="40%" cy="35%" r="70%">
            <stop offset="0%" style={stop("var(--palette-ink-100)", 0.1)} />
            <stop offset="70%" style={stop(COOL, 0.04)} />
            <stop offset="100%" style={stop("var(--palette-ink-100)", 0.12)} />
          </radialGradient>
        </defs>

        {/* Mobile: lens centred high above the copy · Desktop: right third. */}
        <g className="[transform:translate(800px,280px)] md:[transform:translate(1090px,420px)]">
          <ellipse rx="560" ry="300" fill="url(#hero-fb-glow)" />
          <path d="M120,-70 L760,-260 L760,260 L120,70 Z" fill="url(#hero-fb-beam)" />

          {THREADS.map((d) => (
            <path key={d} d={d} fill="none" stroke="url(#hero-fb-thread)" strokeWidth="1.2" />
          ))}

          {ELEMENTS.map((element) => (
            <g key={element.x} transform={`translate(${element.x},0)`}>
              <ellipse
                rx={element.rx * 0.36}
                ry={element.ry + 8}
                fill="none"
                strokeWidth="6"
                style={{ stroke: RING }}
              />
              <ellipse
                rx={element.rx * 0.32}
                ry={element.ry}
                fill="url(#hero-fb-glass)"
                strokeWidth="1.4"
                style={{ stroke: GOLD_500, strokeOpacity: element.o * 0.6 }}
              />
            </g>
          ))}

          {/* 11-blade iris seen through the front glass */}
          <g transform="translate(-40,0) scale(0.34,1)">
            <polygon
              points={IRIS_POINTS}
              fill="none"
              strokeWidth="2.4"
              style={{ stroke: GOLD_400, strokeOpacity: 0.5 }}
            />
          </g>

          {/* Anamorphic flare at the front element */}
          <ellipse cx="128" rx="150" ry="20" style={{ fill: GOLD_300, fillOpacity: 0.16 }} />
          <circle cx="128" r="7" style={{ fill: GOLD_300, fillOpacity: 0.85 }} />

          {/* Floating 2.39:1 cinema gate, seen edge-on */}
          <rect
            x="300"
            y="-150"
            width="60"
            height="300"
            fill="none"
            strokeWidth="1.2"
            transform="skewY(-8)"
            style={{ stroke: GOLD_500, strokeOpacity: 0.4 }}
          />
        </g>

        {/* Widescreen letterbox rules */}
        <line x1="0" y1="96" x2="1600" y2="96" style={{ stroke: GOLD_500, strokeOpacity: 0.08 }} />
        <line x1="0" y1="804" x2="1600" y2="804" style={{ stroke: GOLD_500, strokeOpacity: 0.08 }} />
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

      {/* .film-grain-subtle forces position: relative, so it fills via size-full as the last child. */}
      <div className="film-grain-subtle pointer-events-none size-full" />
    </div>
  );
}
