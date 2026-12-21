// Generative background pattern for project covers, seeded by the project slug.
function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

function rng(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Round coordinates so server and browser maths (Math.sin etc.) render identical SVG
const q = (n: number) => Math.round(n * 100) / 100;

/** Deterministic abstract pattern per project, drawn in white over the tone gradient. */
// The pattern type rotates by list position (like the tones), so neighbours never
// repeat; the slug only seeds the details (centre, wave shape, corner).
export function CoverPattern({ seed, index }: { seed: string; index: number }) {
  const r = rng(hash(seed));
  const kind = index % 4;
  const W = 400, H = 200;
  const stroke = { stroke: "white", fill: "none", strokeWidth: 1.25, vectorEffect: "non-scaling-stroke" as const };
  const els: React.ReactNode[] = [];

  if (kind === 0) {
    // Concentric rings from an off-centre point
    const cx = 80 + r() * 240, cy = 40 + r() * 120;
    for (let i = 1; i <= 14; i++) els.push(<circle key={i} cx={q(cx)} cy={q(cy)} r={i * 16} {...stroke} />);
  } else if (kind === 1) {
    // Flowing horizontal waves
    const amp = 10 + r() * 18, freq = 0.01 + r() * 0.02, phase = r() * 6;
    for (let i = 0; i < 16; i++) {
      const y0 = 10 + i * 13;
      let d = `M 0 ${y0}`;
      for (let x = 0; x <= W; x += 8) d += ` L ${x} ${q(y0 + Math.sin(x * freq + phase + i * 0.35) * amp)}`;
      els.push(<path key={i} d={d} {...stroke} />);
    }
  } else if (kind === 2) {
    // Dot grid with a size gradient
    const step = 16;
    const fx = r() * W, fy = r() * H;
    for (let x = step / 2; x < W; x += step)
      for (let y = step / 2; y < H; y += step) {
        const d = Math.hypot(x - fx, y - fy) / 260;
        els.push(<circle key={`${x}-${y}`} cx={x} cy={y} r={q(Math.max(0.6, 3.2 * (1 - d)))} fill="white" />);
      }
  } else {
    // Fan of lines from a corner
    const ox = r() > 0.5 ? 0 : W, oy = r() > 0.5 ? 0 : H;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI;
      els.push(<line key={i} x1={ox} y1={oy} x2={q(ox + Math.cos(a) * 700 * (ox ? -1 : 1))} y2={q(oy + Math.sin(a) * 700 * (oy ? -1 : 1))} {...stroke} />);
    }
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      style={{ opacity: 0.25 }}
      aria-hidden="true"
    >
      {els}
    </svg>
  );
}
