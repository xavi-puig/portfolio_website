import type { Project } from "./notion";

/**
 * The article to suggest in the "Also by me" note: the one sharing the most
 * topics with `current`. Avoids `skip` (the Next project banner) unless it's the
 * only option; ties go to the closest article after `current` in feed order.
 */
export function pickRelated(current: Project, projects: Project[], skip?: Project | null): Project | null {
  const start = projects.findIndex((p) => p.slug === current.slug);
  const candidates = projects
    .map((p, i) => ({
      p,
      shared: p.topics.filter((t) => current.topics.includes(t)).length,
      distance: (i - start + projects.length) % projects.length, // 1 = right after current
    }))
    .filter(({ p }) => p.slug !== current.slug);
  if (!candidates.length) return null;

  const pool = candidates.length > 1 ? candidates.filter(({ p }) => p.slug !== skip?.slug) : candidates;
  pool.sort((a, b) => b.shared - a.shared || a.distance - b.distance);
  return pool[0].p;
}

/** "How checkout trials…" → "how checkout trials…", keeping acronyms like "AI". */
export function asClause(text: string): string {
  const t = text.trim().replace(/[.\s]+$/, "");
  if (!t) return "";
  return /^[A-Z][A-Z]/.test(t) ? t : t[0].toLowerCase() + t.slice(1);
}
