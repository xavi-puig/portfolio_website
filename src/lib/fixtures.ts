// Local fixtures: preview a page from a markdown file without touching Notion.
//
// Only active in `next dev` with PORTFOLIO_FIXTURE=1. Files live in the git-ignored
// `.fixtures/` folder, one per slug (`.fixtures/<slug>.md`), and are never built
// or deployed. A fixture replaces the Notion page with the same slug, or adds one.
//
// Format (a small subset of Notion-flavoured markdown):
//   ---                       front matter: title, description, topics (comma list), order
//   ## Heading                H2 / ### H3
//   **Bold** text, [link](url)
//   - bullet / 1. numbered / > quote
//   ![caption used as alt text](image-url or "placeholder")
import fs from "node:fs";
import path from "node:path";
import type { BlockObjectResponse } from "@notionhq/client/build/src/api-endpoints";
import type { Project } from "./notion";

const DIR = path.join(process.cwd(), ".fixtures");

export function fixturesEnabled(): boolean {
  return process.env.NODE_ENV === "development" && process.env.PORTFOLIO_FIXTURE === "1";
}

export interface Fixture {
  project: Partial<Project> & { slug: string };
  blocks: BlockObjectResponse[];
}

// Neutral 16:9 placeholder for images the fixture doesn't have yet
const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#e4e2dd"/><path d="M0 0L1600 900M1600 0L0 900" stroke="#c9c5bd" stroke-width="4"/></svg>`,
  );

function rich(text: string) {
  const out: object[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  const push = (t: string, bold = false, href: string | null = null) => {
    if (!t) return;
    out.push({
      type: "text",
      plain_text: t,
      href,
      text: { content: t, link: href ? { url: href } : null },
      annotations: { bold, italic: false, strikethrough: false, underline: false, code: false, color: "default" },
    });
  };
  while ((m = re.exec(text))) {
    push(text.slice(last, m.index));
    if (m[1] !== undefined) push(m[1], true);
    else push(m[2], false, m[3]);
    last = re.lastIndex;
  }
  push(text.slice(last));
  return out;
}

function toBlocks(md: string, slug: string): BlockObjectResponse[] {
  let n = 0;
  const block = (type: string, payload: object) =>
    ({ object: "block", id: `${slug}-${++n}`, type, has_children: false, [type]: payload }) as unknown as BlockObjectResponse;
  const blocks: BlockObjectResponse[] = [];
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    let m: RegExpMatchArray | null;
    if (!line) continue;
    if ((m = line.match(/^###\s+(.*)/))) blocks.push(block("heading_3", { rich_text: rich(m[1]) }));
    else if ((m = line.match(/^##\s+(.*)/))) blocks.push(block("heading_2", { rich_text: rich(m[1]) }));
    else if ((m = line.match(/^[-*]\s+(.*)/))) blocks.push(block("bulleted_list_item", { rich_text: rich(m[1]) }));
    else if ((m = line.match(/^\d+\.\s+(.*)/))) blocks.push(block("numbered_list_item", { rich_text: rich(m[1]) }));
    else if ((m = line.match(/^>\s+(.*)/))) blocks.push(block("quote", { rich_text: rich(m[1]) }));
    else if ((m = line.match(/^!\[([^\]]*)\]\(([^)]*)\)/))) {
      const url = !m[2] || m[2] === "placeholder" ? PLACEHOLDER : m[2];
      blocks.push(block("image", { type: "external", external: { url }, caption: rich(m[1]) }));
    } else blocks.push(block("paragraph", { rich_text: rich(line) }));
  }
  return blocks;
}

function parse(file: string): Fixture | null {
  const slug = path.basename(file, ".md");
  const text = fs.readFileSync(file, "utf8");
  const fm = text.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta: Record<string, string> = {};
  for (const line of fm?.[1].split("\n") ?? []) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const project: Fixture["project"] = { slug };
  if (meta.title) project.title = meta.title;
  if (meta.description) project.description = meta.description;
  if (meta.topics) project.topics = meta.topics.split(",").map((t) => t.trim()).filter(Boolean);
  if (meta.order) project.order = Number(meta.order);
  return { project, blocks: toBlocks(fm ? text.slice(fm[0].length) : text, slug) };
}

export function loadFixtures(): Fixture[] {
  if (!fixturesEnabled() || !fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parse(path.join(DIR, f)))
    .filter((f): f is Fixture => f !== null);
}

export function fixtureProject(f: Fixture, base?: Project): Project {
  return {
    id: base?.id ?? `fixture-${f.project.slug}`,
    title: f.project.title ?? base?.title ?? f.project.slug,
    description: f.project.description ?? base?.description ?? "",
    coverUrl: base?.coverUrl ?? null,
    icon: base?.icon ?? null,
    order: f.project.order ?? base?.order ?? 99,
    published: true,
    topics: f.project.topics ?? base?.topics ?? [],
    pick: base?.pick ?? false,
    slug: f.project.slug,
  };
}
