// Three-colour cover illustrations, one per article, keyed by slug.
// Colour 1 is the cover's tone (the background, and "knockouts" via K);
// colour 2 is the ink (currentColor); colour 3 is a paper accent (A).
// All three are set per tone in globals.css (.illo-cover).
// The viewBox is 400×240; keep the subject inside x 60–340, y 45–195 so it
// survives the wide lead crop and the small thumbnail crop.
import type { CSSProperties, ReactNode } from "react";

const K = "var(--illo-bg)"; // knockout: the background colour drawn over ink
const A = "var(--illo-accent)"; // accent: the third colour
const line = { fill: "none", stroke: "currentColor", strokeWidth: 7, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const label = { fill: K, fontWeight: 800, textAnchor: "middle", fontFamily: "inherit" } as const;

const ILLUSTRATIONS: Record<string, ReactNode> = {
  // A guided start: a dotted route from the start flag, two checked visits, a kettlebell
  "first-month-activation": (
    <>
      <circle cx={315} cy={100} r={50} fill={A} />
      <path d="M75 185 Q120 185 160 155 T240 118 T285 98" {...line} strokeDasharray="1 16" strokeWidth={8} />
      <path d="M75 190 V125" {...line} />
      <path d="M75 125 L112 137 L75 149 Z" fill={A} stroke="currentColor" strokeWidth={5} strokeLinejoin="round" />
      {[[160, 155], [240, 118]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={17} fill="currentColor" />
          <path d={`M${x - 8} ${y} l6 6 l11 -12`} {...line} stroke={K} strokeWidth={5} />
        </g>
      ))}
      <path d="M299 82 C299 54 331 54 331 82" {...line} strokeWidth={9} />
      <circle cx={315} cy={100} r={26} fill="currentColor" />
    </>
  ),

  // Free trials that don't trick people: an honest "free" tag and a reminder bell
  "subscription-free-trials": (
    <>
      <path d="M80 75 H195 L235 120 L195 165 H80 Z" fill="currentColor" />
      <circle cx={210} cy={120} r={9} fill={K} />
      <text x={135} y={132} fontSize={34} {...label} fill={A}>FREE</text>
      <path d="M280 160 C280 128 287 112 300 112 C313 112 320 128 320 160 Z" {...line} fill={A} />
      <path d="M268 160 H332" {...line} />
      <circle cx={300} cy={104} r={5} fill="currentColor" />
      <circle cx={300} cy={172} r={7} fill="currentColor" />
      <path d="M336 116 q9 12 0 26 M346 106 q16 22 0 46" {...line} strokeWidth={5} />
    </>
  ),

  // The agent draws the line, you see the face: one continuous scribble
  "scrawlface-toy-app": (
    <>
      <circle cx={212} cy={134} r={58} fill={A} />
      <path
        d="M70 182 C100 182 126 166 140 132 C140 84 168 62 200 62 C236 62 262 88 262 125 C262 164 236 188 200 188
           C166 188 144 168 141 138 C150 118 166 106 178 106 C188 106 188 120 178 120 C168 120 168 106 178 106
           C195 98 210 98 222 106 C232 106 232 120 222 120 C212 120 212 106 222 106 C212 122 200 134 196 146
           C194 154 203 156 209 151 C200 160 186 160 175 154 C190 174 214 174 230 156"
        {...line}
        strokeWidth={6}
      />
      <path d="M230 156 L300 104" {...line} strokeWidth={6} strokeDasharray="0.1 14" />
      <path d="M300 104 l18 -30 l12 9 l-21 28 Z" fill="currentColor" />
    </>
  ),

  // One grocery product, many brands: the same jar, three labels
  "salt-design-system": (
    <>
      {[82, 164, 246].map((x, i) => (
        <g key={x}>
          <rect x={x + 10} y={70} width={52} height={18} rx={4} fill="currentColor" />
          <rect x={x} y={92} width={72} height={100} rx={14} fill={i === 0 ? "currentColor" : i === 2 ? A : K} {...(i ? { stroke: "currentColor", strokeWidth: 6 } : {})} />
          {i === 0 && <rect x={x + 12} y={124} width={48} height={36} rx={4} fill={A} />}
          {i === 1 && <rect x={x + 12} y={124} width={48} height={36} rx={4} fill="currentColor" />}
          {i === 2 && <path d={`M${x + 14} 126 H${x + 58} M${x + 14} 142 H${x + 58} M${x + 14} 158 H${x + 58}`} {...line} strokeWidth={6} />}
        </g>
      ))}
    </>
  ),

  // The grammar of luxury: a hanger, a draped silk, a glint
  "grammar-of-luxury": (
    <>
      <circle cx={246} cy={104} r={56} fill={A} />
      <path d="M200 66 C200 50 214 48 215 58 C216 64 206 64 200 66 L112 110 H288 Z" {...line} strokeWidth={6} />
      <path
        d="M122 110 H278 C284 150 262 188 242 192 C228 172 214 184 200 196 C186 184 172 172 158 192 C138 188 116 150 122 110 Z"
        fill="currentColor"
      />
      <path d="M178 122 C176 150 170 170 166 186 M222 122 C226 150 232 168 238 184" {...line} stroke={A} strokeWidth={4} />
      <path d="M312 52 Q314 68 330 70 Q314 72 312 88 Q310 72 294 70 Q310 68 312 52 Z" fill="currentColor" />
    </>
  ),

  // Digital receipts as a feature: a receipt rising out of a phone
  "save-receipts": (
    <>
      <rect x={158} y={92} width={84} height={112} rx={14} fill="currentColor" />
      <rect x={168} y={104} width={64} height={84} rx={5} fill={K} />
      <path
        d="M176 150 V62 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 V150 Z"
        fill={A}
        stroke="currentColor"
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path d="M186 80 H214 M186 94 H207 M186 108 H214" {...line} strokeWidth={5} />
      <path d="M186 130 H214" {...line} strokeWidth={8} />
      <circle cx={292} cy={88} r={21} fill="currentColor" />
      <path d="M282 88 l7 7 l13 -14" {...line} stroke={K} strokeWidth={5} />
    </>
  ),

  // An AI as CTO: a robot in a tie
  "AI-CTO": (
    <>
      <path d="M200 54 V72" {...line} />
      <circle cx={200} cy={48} r={8} fill="currentColor" />
      <rect x={128} y={98} width={14} height={30} rx={4} fill="currentColor" />
      <rect x={258} y={98} width={14} height={30} rx={4} fill="currentColor" />
      <rect x={140} y={70} width={120} height={86} rx={22} fill="currentColor" />
      <circle cx={175} cy={108} r={11} fill={A} />
      <circle cx={225} cy={108} r={11} fill={A} />
      <rect x={180} y={132} width={40} height={7} rx={3.5} fill={A} />
      <path d="M170 166 L190 170 L196 184 M230 166 L210 170 L204 184" {...line} strokeWidth={6} />
      <path d="M191 168 H209 L205 180 H195 Z M195 180 L187 212 L200 224 L213 212 L205 180 Z" fill={A} stroke="currentColor" strokeWidth={4} strokeLinejoin="round" />
    </>
  ),

  // From manual A/B tests to agentic experimentation: A/B tiles feeding a loop
  "agentic-loops": (
    <>
      <rect x={70} y={78} width={48} height={48} rx={9} fill="currentColor" />
      <text x={94} y={112} fontSize={28} {...label}>A</text>
      <rect x={72} y={140} width={44} height={44} rx={8} fill={A} stroke="currentColor" strokeWidth={6} />
      <text x={94} y={172} fontSize={28} {...label} fill="currentColor">B</text>
      <path d="M128 132 H176 M166 122 L180 132 L166 142" {...line} strokeWidth={6} />
      <circle cx={250} cy={128} r={40} fill={A} />
      <path d="M276 83 A52 52 0 1 1 224 83" {...line} />
      <path d="M212 70 L240 80 L216 100 Z" fill="currentColor" />
      {[[302, 128], [250, 180], [198, 128]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={10} fill="currentColor" />
      ))}
      <path d="M250 112 Q252 126 266 128 Q252 130 250 144 Q248 130 234 128 Q248 126 250 112 Z" fill="currentColor" />
    </>
  ),

  // Optimising a trading bot: candlesticks
  "trading-bot": (
    <>
      <path d="M70 196 H330" {...line} strokeWidth={5} />
      {[
        [100, 140, 170, 128, 182, true],
        [140, 120, 150, 108, 160, false],
        [180, 132, 156, 120, 168, true],
        [220, 100, 130, 88, 140, false],
        [260, 110, 128, 98, 138, true],
        [300, 66, 98, 54, 110, false],
      ].map(([x, top, bottom, high, low, solid]) => (
        <g key={x as number}>
          <path d={`M${x} ${high} V${low}`} {...line} strokeWidth={5} />
          <rect
            x={(x as number) - 11}
            y={top as number}
            width={22}
            height={(bottom as number) - (top as number)}
            rx={3}
            fill={solid ? "currentColor" : A}
            stroke="currentColor"
            strokeWidth={5}
          />
        </g>
      ))}
    </>
  ),

  // Redesigning onboarding for activation: numbered steps up to a flag
  "cms-onboarding": (
    <>
      <path d="M80 196 V160 H150 V125 H215 V90 H280 V196 Z" fill="currentColor" />
      <text x={115} y={188} fontSize={24} {...label} fill={A}>1</text>
      <text x={182} y={153} fontSize={24} {...label} fill={A}>2</text>
      <text x={247} y={118} fontSize={24} {...label} fill={A}>3</text>
      <path d="M300 196 V60" {...line} />
      <path d="M300 60 L336 72 L300 84 Z" fill={A} stroke="currentColor" strokeWidth={5} strokeLinejoin="round" />
      <path d="M70 196 H340" {...line} strokeWidth={5} />
    </>
  ),
};

export function hasIllustration(slug: string): boolean {
  return slug in ILLUSTRATIONS;
}

// Lo-fi riso treatment, applied to every illustration:
// - a misregistered copy in the accent colour, offset and half transparent
// - see-through ink that blends with what's under it (multiply; screen in dark mode)
// - slightly wobbly edges (displacement) and paper grain (noise)
export function Illustration({ slug }: { slug: string }) {
  const art = ILLUSTRATIONS[slug];
  if (!art) return null;
  const id = `illo-${slug}`;
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <filter id={`${id}-rough`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={3} />
          <feDisplacementMap in="SourceGraphic" scale={4} />
        </filter>
        <filter id={`${id}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <g filter={`url(#${id}-rough)`}>
        <g
          transform="translate(6 5)"
          opacity={0.55}
          style={{ color: "var(--illo-accent)", "--illo-bg": "transparent" } as CSSProperties}
        >
          {art}
        </g>
        <g opacity={0.9} className="illo-blend">
          {art}
        </g>
      </g>
      <rect width="400" height="240" filter={`url(#${id}-grain)`} opacity={0.14} className="illo-blend" />
    </svg>
  );
}
