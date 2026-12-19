// Eight soft two-tone gradients that rotate across projects by position, so the
// homepage reads as one publication rather than a colour-coded dashboard.
// `icon` is the fallback emoji when a project has no Notion page icon.
const TONES = [
  { name: "terracotta", from: "#E9B49B", to: "#D78E72", icon: "🧾" },
  { name: "ochre", from: "#EBD59D", to: "#D8B96E", icon: "📊" },
  { name: "olive", from: "#C2C5A7", to: "#A4AA85", icon: "🌍" },
  { name: "eucalyptus", from: "#B4D4C7", to: "#82A99B", icon: "💡" },
  { name: "denim", from: "#B1C3DA", to: "#819BB9", icon: "⚡" },
  { name: "plum", from: "#D0B9CE", to: "#AA91A7", icon: "✨" },
  { name: "brick", from: "#E2AAA2", to: "#C77E79", icon: "💍" },
  { name: "stone", from: "#D5D0C5", to: "#B7B0A3", icon: "📁" },
] as const;

export type Tone = (typeof TONES)[number];

/** The tone for a project at `index` in the published, ordered list. */
export function getTone(index: number): Tone {
  return TONES[((index % TONES.length) + TONES.length) % TONES.length];
}

/** Inline vars consumed by the `.tone-cover` class (see globals.css). */
export function toneStyle(tone: Tone): React.CSSProperties {
  return { "--tone-from": tone.from, "--tone-to": tone.to } as React.CSSProperties;
}

/** The project's Notion page icon, falling back to its tone's emoji. */
export function getProjectIcon(project: { icon: string | null }, tone: Tone): string {
  return project.icon ?? tone.icon;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
