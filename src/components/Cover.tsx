// Typographic project covers, after Bradbury Thompson: one overprinted gesture
// set in Fraunces, one mono note, over a generative pattern on the tone gradient.
// Bespoke compositions are keyed by Notion slug; anything else gets an initial.
import type { CSSProperties, ReactNode } from "react";
import type { Project } from "@/lib/notion";
import { getTone, toneStyle } from "@/lib/colors";
import { CoverPattern } from "./CoverPattern";

type Ink = "red" | "yel" | "blu" | "blk";

const fr = (wght: number, soft = 0, italic = false): CSSProperties => ({
  fontFamily: "var(--font-fraunces)",
  fontWeight: wght,
  fontStyle: italic ? "italic" : "normal",
  fontVariationSettings: `"opsz" 144, "SOFT" ${soft}, "WONK" 0`,
});

/** One glyph in one process ink; a negative `ml` pulls it over its neighbour so the inks overprint. */
function G({ c, s, ml = "0", cls = "", children }: { c: Ink; s: CSSProperties; ml?: string; cls?: string; children: ReactNode }) {
  return (
    <span className={`op ${cls}`} style={{ ...s, color: `var(--${c})`, marginLeft: ml }}>
      {children}
    </span>
  );
}

/** A row of glyphs; sizes use container units so the composition scales with the cover. */
function Row({ cls, size, children }: { cls: string; size: string; children: ReactNode }) {
  return (
    <div className={`absolute flex items-baseline whitespace-nowrap leading-none select-none ${cls}`} style={{ fontSize: size }}>
      {children}
    </div>
  );
}

interface Design {
  art: ReactNode;
  note?: string;
}

const designs: Record<string, Design> = {
  // Two stepping stones: the first visit, then the second
  "first-month-activation": {
    art: (
      <>
        <Row cls="left-[18%] -bottom-[14cqh]" size="min(100cqh,30cqw)"><G c="blu" s={fr(800)}>1</G></Row>
        <Row cls="left-[42%] -top-[16cqh]" size="min(100cqh,30cqw)"><G c="red" s={fr(800)}>2</G></Row>
      </>
    ),
    note: "Two visits · booked for you",
  },
  // The number overprinted on its percent, set soft
  "subscription-free-trials": {
    art: (
      <Row cls="left-[6%] -bottom-[8cqh]" size="min(100cqh,30cqw)">
        <G c="blu" s={fr(700, 100)}>34</G>
        <G c="red" s={fr(700, 100)} ml="-0.28em">%</G>
      </Row>
    ),
    note: "Free → paid",
  },
  // LOOK, where the O's become eyes
  "scrawlface-toy-app": {
    art: (
      <Row cls="left-[8%] top-[10%]" size="min(110cqh,30cqw)">
        <G c="blk" s={fr(400)} cls="text-[0.45em]">l</G>
        <G c="blu" s={fr(400)} ml="0.04em">O</G>
        <G c="red" s={fr(400)} ml="-0.22em">O</G>
        <G c="blk" s={fr(400)} cls="text-[0.45em]" ml="0.04em">k</G>
      </Row>
    ),
    note: "Pareidolia",
  },
  // A hairline italic: high contrast is the grammar of luxury
  "grammar-of-luxury": {
    art: (
      <Row cls="left-[6%] bottom-[2cqh]" size="min(120cqh,32cqw)">
        <G c="blk" s={fr(200, 0, true)}>l</G>
        <G c="red" s={fr(200, 0, true)} ml="-0.06em">u</G>
        <G c="blu" s={fr(200, 0, true)} ml="-0.12em">x</G>
        <G c="blk" s={fr(200, 0, true)} ml="-0.1em">e</G>
      </Row>
    ),
    note: "Six rules",
  },
  // Three overprinted zeros
  "save-receipts": {
    art: (
      <Row cls="left-[6%] -bottom-[8cqh]" size="min(120cqh,28cqw)">
        <G c="yel" s={fr(700)}>0</G>
        <G c="red" s={fr(700)} ml="-0.22em">0</G>
        <G c="blu" s={fr(700)} ml="-0.22em">0</G>
      </Row>
    ),
    note: "Total £0.00 · no paper",
  },
  // Each letter its own ink
  "AI-CTO": {
    art: (
      <Row cls="left-[6%] -bottom-[4cqh]" size="min(96cqh,30cqw)">
        <G c="blk" s={fr(900)}>C</G>
        <G c="red" s={fr(900)} ml="-0.08em">T</G>
        <G c="blu" s={fr(900)} ml="-0.1em">O</G>
      </Row>
    ),
    note: "An AI as my",
  },
  // Variants as a fat face, overprinted
  "agentic-loops": {
    art: (
      <Row cls="left-[6%] -bottom-[6cqh]" size="min(110cqh,30cqw)">
        <G c="blu" s={fr(900)}>A</G>
        <G c="red" s={fr(900)} ml="-0.18em">B</G>
        <G c="yel" s={fr(900)} ml="-0.18em">C</G>
      </Row>
    ),
    note: "→ Agentic",
  },
  // A loud buy against a quiet sell
  "trading-bot": {
    art: (
      <>
        <Row cls="left-[8%] top-[10%]" size="min(64cqh,20cqw)"><G c="blu" s={fr(900)}>buy</G></Row>
        <Row cls="left-[24%] top-[36%]" size="min(76cqh,24cqw)"><G c="red" s={fr(200, 0, true)}>sell</G></Row>
      </>
    ),
    note: "or hold",
  },
  // Steps overprinted, growing
  "cms-onboarding": {
    art: (
      <Row cls="left-[6%] -bottom-[8cqh]" size="min(140cqh,36cqw)">
        <G c="red" s={fr(800, 100)} cls="text-[0.5em]">1</G>
        <G c="yel" s={fr(800, 100)} cls="text-[0.75em]" ml="-0.04em">2</G>
        <G c="blu" s={fr(800, 100)} ml="-0.1em">3</G>
      </Row>
    ),
    note: "Activated",
  },
};

/** Fallback for projects without a bespoke cover: the title's initial, overprinted. */
function initialDesign(title: string): Design {
  const ch = (title.trim()[0] ?? "·").toUpperCase();
  return {
    art: (
      <Row cls="left-[6%] -bottom-[8cqh]" size="min(120cqh,34cqw)">
        <G c="blu" s={fr(800)}>{ch}</G>
        <G c="red" s={fr(800)} ml="-0.4em">{ch}</G>
      </Row>
    ),
  };
}

interface Props {
  project: Project;
  index: number; // position in the full list; picks the tone
  className?: string; // size and rounding
  thumbnail?: boolean; // small use: hide the note
}

export function Cover({ project, index, className = "", thumbnail = false }: Props) {
  const design = designs[project.slug] ?? initialDesign(project.title);
  return (
    <div
      className={`tone-cover relative overflow-hidden ring-1 ring-line ${className}`}
      style={toneStyle(getTone(index))}
      aria-hidden="true"
    >
      <CoverPattern seed={project.slug} />
      <div className="inks absolute inset-0 overflow-hidden [container-type:size]">
        {design.art}
        {design.note && !thumbnail && (
          <span className="absolute right-[18px] bottom-[14px] whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em]">
            {design.note}
          </span>
        )}
      </div>
    </div>
  );
}
