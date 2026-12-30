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

// Noise for the trading-bot line: fixed so server and client render the same
const NOISE = [0, -18, 12, -25, 8, 20, -14, 6, -30, 15, -8, 22, -20, 10, -12, 28, -16, 4, -22, 12, 0];

// Each cover is a metaphor for the article's idea, not a picture of its subject.
const ILLUSTRATIONS: Record<string, ReactNode> = {
  // A guided start: a maze with the route already drawn. A schedule, not a search box.
  "first-month-activation": (
    <>
      <path
        d="M130 170 V50 H270 M270 70 V190 H130 M160 190 V150 M200 170 V120 M130 120 H200 M240 80 V160 M240 160 H270 M150 50 V100"
        {...line}
        stroke={A}
        strokeWidth={6}
      />
      <path d="M112 180 H140 V140 H180 V180 H220 V100 H180 V60 H280" {...line} strokeWidth={6} />
      <circle cx={112} cy={180} r={7} fill="currentColor" />
      <circle cx={292} cy={60} r={9} fill="currentColor" />
    </>
  ),

  // Free trials that don't trick people: a see-through gift box. You can see what's inside.
  "subscription-free-trials": (
    <>
      <rect x={145} y={102} width={110} height={88} rx={6} {...line} fill={A} fillOpacity={0.6} strokeWidth={5} />
      <path d="M200 108 Q206 128 226 130 Q206 132 200 152 Q194 132 174 130 Q194 128 200 108 Z" fill="currentColor" />
      <path d="M200 84 V190" {...line} strokeWidth={4} opacity={0.45} />
      <rect x={137} y={82} width={126} height={22} rx={5} {...line} fill={A} fillOpacity={0.6} strokeWidth={5} />
      <path d="M200 82 C178 52 160 72 200 82 C240 72 222 52 200 82" {...line} strokeWidth={5} />
    </>
  ),

  // The agent draws the line, you see the face: a random scribble that two dots turn into a face
  "scrawlface-toy-app": (
    <>
      <circle cx={214} cy={140} r={58} fill={A} />
      <path
        d="M90 160 C120 90 170 80 190 120 C205 150 160 170 165 130 C170 90 250 70 270 110 C285 140 240 170 220 150
           C200 130 260 120 300 150 C320 165 300 190 270 185 C240 180 180 200 150 180 C120 162 130 140 160 150"
        {...line}
        strokeWidth={5}
      />
      <circle cx={204} cy={126} r={8} fill="currentColor" />
      <circle cx={242} cy={124} r={8} fill="currentColor" />
    </>
  ),

  // One grocery product, many brands: one shape printed in three skins, off register
  "salt-design-system": (
    <>
      <rect x={125} y={58} width={90} height={110} rx={18} fill="currentColor" />
      <circle cx={170} cy={98} r={15} fill={K} />
      <rect x={155} y={74} width={90} height={110} rx={18} fill={A} fillOpacity={0.85} />
      <circle cx={200} cy={114} r={15} fill="currentColor" />
      <rect x={185} y={90} width={90} height={110} rx={18} {...line} strokeWidth={5} />
      <circle cx={230} cy={130} r={15} {...line} strokeWidth={5} />
    </>
  ),

  // The grammar of luxury: a vast empty field and one small precious mark
  "grammar-of-luxury": (
    <>
      <circle cx={292} cy={146} r={26} fill={A} />
      <path d="M90 172 H330" {...line} strokeWidth={3} />
      <path d="M292 130 L306 146 L292 162 L278 146 Z" fill="currentColor" />
    </>
  ),

  // Digital receipts: a paper receipt breaking up into pixels as it rises
  "save-receipts": (
    <>
      <path d="M160 215 V128 H240 V215" {...line} fill={A} strokeWidth={5} />
      <path d="M174 146 H226 M174 162 H214 M174 178 H226" {...line} strokeWidth={5} />
      <path d="M174 196 H226" {...line} strokeWidth={8} />
      {[
        [160, 110, 0], [176, 110, 0], [208, 110, 0], [224, 110, 0],
        [168, 92, 0], [192, 92, 1], [216, 92, 0],
        [160, 74, 1], [200, 74, 0], [232, 74, 0],
        [184, 56, 0], [220, 56, 1],
        [204, 38, 0],
      ].map(([x, y, ink]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={14} height={14} rx={2} fill={ink ? "currentColor" : A} stroke="currentColor" strokeWidth={3} />
      ))}
    </>
  ),

  // An AI as CTO: human and machine; the decisions live in the overlap
  "AI-CTO": (
    <>
      <circle cx={170} cy={120} r={62} fill={A} />
      <circle cx={230} cy={120} r={62} {...line} strokeWidth={6} />
      <path d="M200 65.7 A62 62 0 0 1 200 174.3 A62 62 0 0 1 200 65.7 Z" fill="currentColor" />
    </>
  ),

  // From manual A/B tests to agentic experimentation: one fork that keeps branching
  "agentic-loops": (
    <>
      <path d="M70 120 H130 M130 120 L180 80 M130 120 L180 160" {...line} />
      <path d="M180 80 L240 60 M180 80 L240 100 M180 160 L240 140 M180 160 L240 180" {...line} strokeWidth={5} />
      <path
        d="M240 60 L300 50 M240 60 L300 70 M240 100 L300 90 M240 100 L300 110 M240 140 L300 130 M240 140 L300 150 M240 180 L300 170 M240 180 L300 190"
        {...line}
        strokeWidth={3.5}
      />
      <circle cx={180} cy={80} r={14} fill="currentColor" />
      <text x={180} y={85.5} fontSize={15} {...label}>A</text>
      <circle cx={180} cy={160} r={14} fill="currentColor" />
      <text x={180} y={165.5} fontSize={15} {...label}>B</text>
      {[50, 70, 90, 110, 130, 150, 170, 190].map((y) => (
        <circle key={y} cx={306} cy={y} r={6} fill={A} stroke="currentColor" strokeWidth={3} />
      ))}
    </>
  ),

  // Optimising a trading bot: a noisy line with one calm trend through it. Signal over noise.
  "trading-bot": (
    <>
      <path d="M70 172 C150 160 250 105 330 78" {...line} stroke={A} strokeWidth={14} />
      <path
        d={NOISE.map((n, i) => `${i ? "L" : "M"}${70 + i * 13} ${Math.round(170 - 0.35 * i * 13 + n)}`).join(" ")}
        {...line}
        strokeWidth={3.5}
      />
      <circle cx={330} cy={78} r={8} fill="currentColor" />
    </>
  ),

  // Fewer ad sizes, a bigger ad business: odd-sized pieces in a loose pile become
  // standard blocks stacked into a tall wall. Standardise, then grow.
  "retail-media-platform": (
    <>
      {/* the jumble: odd sizes, odd angles */}
      <g fill={A} stroke="currentColor" strokeWidth={4} strokeLinejoin="round">
        <rect x={70} y={166} width={54} height={16} transform="rotate(4 97 174)" />
        <rect x={80} y={124} width={44} height={30} transform="rotate(-14 102 139)" />
        <rect x={124} y={146} width={24} height={40} transform="rotate(10 136 166)" />
        <rect x={100} y={94} width={30} height={20} transform="rotate(-8 115 104)" />
        <rect x={138} y={112} width={16} height={16} transform="rotate(24 146 120)" />
      </g>
      <path d="M172 140 H192 M186 133 L193 140 L186 147" {...line} strokeWidth={4} />
      {/* the wall: two standard blocks, stacked high, one more on its way */}
      <g fill="currentColor" stroke={K} strokeWidth={4}>
        {[0, 1, 2, 3].map((row) =>
          (row % 2 ? [[210, 30], [240, 60], [300, 30]] : [[210, 60], [270, 60]]).map(([x, w]) => (
            <rect key={`${row}-${x}`} x={x} y={168 - row * 22} width={w} height={22} />
          )),
        )}
        <rect x={210} y={80} width={60} height={22} />
      </g>
      <rect x={272} y={50} width={58} height={22} fill={A} stroke="currentColor" strokeWidth={4} transform="rotate(-6 301 61)" />
      <path d="M200 192 H340" {...line} strokeWidth={5} />
    </>
  ),

  // Redesigning onboarding for activation: a staircase smoothed into one ramp. Less friction.
  "cms-onboarding": (
    <>
      <path d="M80 190 L320 70 V190 Z" fill={A} />
      <path d="M80 190 V160 H140 V130 H200 V100 H260 V70 H320" {...line} strokeWidth={4} strokeDasharray="2 10" />
      <path d="M80 190 L320 70" {...line} strokeWidth={5} />
      <path d="M108 140 H124 M100 154 H118" {...line} strokeWidth={4} />
      <circle cx={143} cy={142} r={15} fill="currentColor" />
    </>
  ),
};

// A new version of a page (slug ending in -v2, -v3…) keeps its illustration
function artFor(slug: string) {
  return ILLUSTRATIONS[slug] ?? ILLUSTRATIONS[slug.replace(/-v\d+$/, "")];
}

export function hasIllustration(slug: string): boolean {
  return Boolean(artFor(slug));
}

// Lo-fi riso treatment, applied to every illustration:
// - a misregistered copy in the accent colour, offset and half transparent
// - see-through ink that blends with what's under it (multiply; normal in dark mode)
// - slightly wobbly edges (displacement) and paper grain (noise)
// The misprint copy is its own <svg> layer so scroll motion (globals.css) can move it
// with a cheap compositor transform, without re-running the filters.
// fit "cover" fills and crops the frame (the default). fit "contain" zooms to the
// subject's safe area and shows it whole, for tall frames like mobile list rows.
export function Illustration({ slug, fit = "cover" }: { slug: string; fit?: "cover" | "contain" }) {
  const art = artFor(slug);
  if (!art) return null;
  const contain = fit === "contain";
  const id = contain ? `illo-${slug}-fit` : `illo-${slug}`;
  const viewBox = contain ? "40 30 320 180" : "0 0 400 240";
  const aspect = contain ? "xMidYMid meet" : "xMidYMid slice";
  const svg = "absolute inset-0 h-full w-full overflow-visible";
  const rough = (name: string) => (
    <filter id={name} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={3} />
      <feDisplacementMap in="SourceGraphic" scale={4} />
    </filter>
  );
  return (
    <div className="absolute inset-0">
      {/* isolate: the ink blends with the misprint only; grain then blends over the paper */}
      <div className="absolute inset-0 isolate">
        <svg viewBox={viewBox} preserveAspectRatio={aspect} className={`${svg} illo-misprint`}>
          <defs>{rough(`${id}-rough-a`)}</defs>
          <g filter={`url(#${id}-rough-a)`}>
            <g
              transform="translate(6 5)"
              opacity={0.55}
              style={{ color: "var(--illo-accent)", "--illo-bg": "transparent" } as CSSProperties}
            >
              {art}
            </g>
          </g>
        </svg>
        <svg viewBox={viewBox} preserveAspectRatio={aspect} className={`${svg} illo-blend`}>
          <defs>{rough(`${id}-rough`)}</defs>
          <g filter={`url(#${id}-rough)`} opacity={0.9}>
            {art}
          </g>
        </svg>
      </div>
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className={`${svg} illo-blend`}>
        <defs>
          <filter id={`${id}-grain`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width="400" height="240" filter={`url(#${id}-grain)`} opacity={0.14} />
      </svg>
    </div>
  );
}
