// Case-study template: detection and parsing.
//
// A Notion page uses the case-study template when it has an H2 called "In short".
// Everything else (essays, old-format pages) keeps the classic layout.
// The page's own words are never changed here: blocks are only regrouped.
//
// Conventions (see docs/case-study-format.md):
//   H2 "In short"        → paragraphs starting with a bold label: Problem, My role,
//                          Key decisions, Result (or What I'd test for concepts)
//                          (or Result / What I'd test as its own H2)
//   H2 "Impact"          → bullets starting with a bold figure become large stats (max 3);
//                          everything else is the "how it was measured" note
//   H2 "What I learned"  → bullets
//   H2 "About this case" → small notes
//   any other H2         → a story section (heading, paragraph, visual)
//
// Kept free of framework imports so `node --test` can run it directly.

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Block = { id: string; type: string; [key: string]: any };
export type RichText = { plain_text: string; annotations?: { bold?: boolean }; [key: string]: any };
export type Section = { label: string; blocks: Block[] };

export interface InShortItem {
  label: string; // as written, without the colon
  blocks: Block[]; // the text after the label, plus any following blocks
}

export interface CaseStudy {
  intro: Block[]; // blocks before the first H2, if any
  // Each block keeps its Notion heading ("In short", "Impact"…) to show as written
  inShort: { label: string; items: InShortItem[]; other: Block[] } | null;
  result: { kind: "result" | "test"; label: string; blocks: Block[] } | null;
  sections: Section[];
  impact: { label: string; stats: { figure: string; label: string }[]; note: Block[] } | null;
  learned: { label: string; blocks: Block[] } | null;
  about: { label: string; blocks: Block[] } | null;
}

const MAX_STATS = 3;

/** Lower-case, straight quotes, no trailing colon or spaces. */
export function normalizeLabel(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[:.]+$/, "")
    .trim()
    .toLowerCase();
}

const HEADINGS = {
  inShort: ["in short"],
  impact: ["impact"],
  learned: ["what i learned", "what i learnt"],
  about: ["about this case", "about this case study"],
};
const RESULT_LABELS = ["result", "results"];
const TEST_LABELS = ["what i'd test", "what i would test"];

export function isCaseStudy(sections: Section[]): boolean {
  return sections.some((s) => HEADINGS.inShort.includes(normalizeLabel(s.label)));
}

export function plainText(rich: RichText[] = []): string {
  return rich.map((r) => r.plain_text).join("");
}

function richOf(block: Block): RichText[] | null {
  const payload = block[block.type];
  return payload && Array.isArray(payload.rich_text) ? payload.rich_text : null;
}

function withRich(block: Block, rich: RichText[]): Block {
  return { ...block, [block.type]: { ...block[block.type], rich_text: rich } };
}

/** Drop a leading ":" / "–" / spaces from the first run of a rich-text list. */
function trimLeading(rich: RichText[]): RichText[] {
  const out = [...rich];
  while (out.length) {
    const text = out[0].plain_text.replace(/^[\s:\u2013\u2014-]+/, "");
    if (text) {
      out[0] = setText(out[0], text);
      break;
    }
    out.shift();
  }
  return out;
}

function setText(item: RichText, text: string): RichText {
  return { ...item, plain_text: text, ...(item.text ? { text: { ...item.text, content: text } } : {}) };
}

/**
 * If a block starts with a bold label ("**Problem:** …"), split it into the label
 * and the remaining rich text. The colon may sit inside or just after the bold run.
 */
export function splitLabel(block: Block): { label: string; rest: RichText[] } | null {
  const rich = richOf(block);
  if (!rich?.length || !rich[0].annotations?.bold) return null;
  const boldText = rich[0].plain_text;
  const after = rich.slice(1);
  const colonInside = /:\s*$/.test(boldText);
  const colonAfter = !colonInside && /^\s*:/.test(after[0]?.plain_text ?? "");
  if (!colonInside && !colonAfter) return null;
  const label = boldText.replace(/:\s*$/, "").trim();
  if (!label) return null;
  return { label, rest: trimLeading(after) };
}

function parseInShort(blocks: Block[]) {
  const items: InShortItem[] = [];
  const other: Block[] = [];
  for (const block of blocks) {
    const labelled = block.type === "paragraph" ? splitLabel(block) : null;
    if (labelled) {
      const first = labelled.rest.length ? [withRich(block, labelled.rest)] : [];
      items.push({ label: labelled.label, blocks: first });
    } else if (items.length) {
      items[items.length - 1].blocks.push(block);
    } else {
      other.push(block);
    }
  }
  return { items, other };
}

/** "**34%** free-to-paid conversion" → { figure: "34%", label: "free-to-paid conversion" } */
export function parseStat(block: Block): { figure: string; label: string } | null {
  if (block.type !== "bulleted_list_item" && block.type !== "paragraph") return null;
  const rich = richOf(block);
  if (!rich?.length || !rich[0].annotations?.bold) return null;
  const figure = rich[0].plain_text.replace(/:\s*$/, "").trim();
  if (!/\d/.test(figure)) return null;
  const label = plainText(trimLeading(rich.slice(1))).trim();
  return { figure, label };
}

function parseImpact(blocks: Block[]) {
  const stats: { figure: string; label: string }[] = [];
  const note: Block[] = [];
  for (const block of blocks) {
    const stat = stats.length < MAX_STATS ? parseStat(block) : null;
    if (stat) stats.push(stat);
    else note.push(block);
  }
  return { stats, note };
}

export function parseCaseStudy(intro: Block[], sections: Section[]): CaseStudy {
  const study: CaseStudy = { intro, inShort: null, result: null, sections: [], impact: null, learned: null, about: null };

  for (const section of sections) {
    const key = normalizeLabel(section.label);
    if (HEADINGS.inShort.includes(key)) {
      const { items, other } = parseInShort(section.blocks);
      const resultIndex = items.findIndex((i) => [...RESULT_LABELS, ...TEST_LABELS].includes(normalizeLabel(i.label)));
      if (resultIndex !== -1) {
        const [item] = items.splice(resultIndex, 1);
        const kind = TEST_LABELS.includes(normalizeLabel(item.label)) ? "test" : "result";
        if (item.blocks.length) study.result = { kind, label: item.label, blocks: item.blocks };
      }
      const kept = items.filter((i) => i.blocks.length);
      if (kept.length || other.length) study.inShort = { label: section.label, items: kept, other };
    } else if ([...RESULT_LABELS, ...TEST_LABELS].includes(key)) {
      // Also accepted: Result / What I'd test as its own H2
      if (section.blocks.length && !study.result) {
        study.result = { kind: TEST_LABELS.includes(key) ? "test" : "result", label: section.label, blocks: section.blocks };
      }
    } else if (HEADINGS.impact.includes(key)) {
      const impact = parseImpact(section.blocks);
      if (impact.stats.length || impact.note.length) study.impact = { label: section.label, ...impact };
    } else if (HEADINGS.learned.includes(key)) {
      if (section.blocks.length) study.learned = { label: section.label, blocks: section.blocks };
    } else if (HEADINGS.about.includes(key)) {
      if (section.blocks.length) study.about = { label: section.label, blocks: section.blocks };
    } else if (section.blocks.length) {
      study.sections.push(section);
    }
  }
  return study;
}
