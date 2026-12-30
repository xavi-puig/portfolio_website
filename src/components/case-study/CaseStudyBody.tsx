// Case-study template: renders a page that Notion marks with an "In short" H2.
// Order: In short → Result → cover → story sections → Impact → What I learned → About this case.
// Every block is optional; a missing one renders nothing. All text comes from Notion.
import type { ReactNode } from "react";
import type { Block, CaseStudy } from "@/lib/caseStudy";
import { slugify } from "@/lib/colors";
import type { Project } from "@/lib/notion";
import { AlsoByMe } from "../AlsoByMe";
import { NotionBlocks } from "../NotionBlock";
import { CaseFigure } from "./CaseFigure";

/** Notion blocks, with images swapped for the case-study figure. */
function Blocks({ blocks, alt }: { blocks: Block[]; alt: string }) {
  const out: ReactNode[] = [];
  let run: Block[] = [];
  const flush = () => {
    if (run.length) out.push(<NotionBlocks key={`run-${out.length}`} blocks={run as never} />);
    run = [];
  };
  for (const block of blocks) {
    if (block.type === "image") {
      flush();
      out.push(<CaseFigure key={block.id} block={block} fallbackAlt={alt} />);
    } else run.push(block);
  }
  flush();
  return <>{out}</>;
}

function Heading({ id, children, small = false }: { id: string; children: ReactNode; small?: boolean }) {
  return (
    <h2
      id={id}
      className={
        small
          ? "scroll-mt-24 font-mono text-xs uppercase tracking-[0.16em] text-muted"
          : "scroll-mt-24 text-2xl md:text-[1.75rem] leading-tight font-semibold tracking-tight text-fg"
      }
    >
      {children}
    </h2>
  );
}

export function InShort({ data }: { data: NonNullable<CaseStudy["inShort"]> }) {
  return (
    <section aria-labelledby="in-short" className="mt-8 rounded-2xl border border-line bg-surface/60 p-5 sm:p-6">
      <Heading id="in-short" small>{data.label}</Heading>
      {data.other.length > 0 && (
        <div className="prose-content mt-4">
          <Blocks blocks={data.other} alt={data.label} />
        </div>
      )}
      {data.items.length > 0 && (
        <dl className="mt-2 divide-y divide-line">
          {data.items.map((item) => (
            <div key={item.label} className="py-4 last:pb-0 sm:grid sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-6">
              <dt className="text-sm font-semibold text-fg sm:pt-0.5">{item.label}</dt>
              <dd className="prose-content prose-tight mt-1 sm:mt-0">
                <Blocks blocks={item.blocks} alt={item.label} />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

export function ResultCallout({ data }: { data: NonNullable<CaseStudy["result"]> }) {
  const test = data.kind === "test";
  return (
    <section
      aria-labelledby="result"
      className={`mt-6 rounded-2xl p-5 sm:p-6 ${
        test
          ? "border border-dashed border-[color:var(--project,var(--accent))]"
          : "bg-[color-mix(in_srgb,var(--project,var(--accent))_16%,var(--bg))] ring-1 ring-[color-mix(in_srgb,var(--project,var(--accent))_35%,var(--bg))]"
      }`}
    >
      <h2 id="result" className="font-mono text-xs uppercase tracking-[0.16em] text-fg">
        {data.label}
      </h2>
      <div className="prose-content prose-tight prose-strong mt-2 text-lg">
        <Blocks blocks={data.blocks} alt={data.label} />
      </div>
    </section>
  );
}

export function StorySection({ label, blocks, id }: { label: string; blocks: Block[]; id: string }) {
  return (
    <section aria-labelledby={id} className="mt-14">
      <Heading id={id}>{label}</Heading>
      <div className="prose-content mt-4">
        <Blocks blocks={blocks} alt={label} />
      </div>
    </section>
  );
}

export function ImpactBlock({ data }: { data: NonNullable<CaseStudy["impact"]> }) {
  const cols = data.stats.length === 3 ? "sm:grid-cols-3" : data.stats.length === 2 ? "sm:grid-cols-2" : "";
  return (
    <section aria-labelledby="impact" className="mt-16">
      <Heading id="impact">{data.label}</Heading>
      {data.stats.length > 0 && (
        <dl className={`mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-2xl bg-line ring-1 ring-line ${cols}`}>
          {data.stats.map((s) => (
            <div key={s.figure + s.label} className="flex flex-col-reverse justify-end gap-1 bg-bg p-5">
              <dt className="text-base leading-snug text-muted">{s.label}</dt>
              <dd className="text-4xl leading-none font-semibold tracking-tight text-fg tabular-nums">
                {s.figure}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {data.note.length > 0 && (
        <div className={`prose-content ${data.stats.length ? "prose-note mt-5" : "mt-4"}`}>
          <Blocks blocks={data.note} alt={data.label} />
        </div>
      )}
    </section>
  );
}

export function LearnedBlock({ data }: { data: NonNullable<CaseStudy["learned"]> }) {
  return (
    <section aria-labelledby="learned" className="mt-16">
      <Heading id="learned">{data.label}</Heading>
      <div className="prose-content prose-learned mt-4">
        <Blocks blocks={data.blocks} alt={data.label} />
      </div>
    </section>
  );
}

export function AboutBlock({ data }: { data: NonNullable<CaseStudy["about"]> }) {
  return (
    <aside aria-labelledby="about-case" className="mt-16 rounded-2xl bg-surface p-5 sm:p-6">
      <Heading id="about-case" small>{data.label}</Heading>
      <div className="prose-content prose-note mt-3">
        <Blocks blocks={data.blocks} alt={data.label} />
      </div>
    </aside>
  );
}

/** Anchor ids for the story sections, unique and clear of the fixed block ids. */
export function storyIds(study: CaseStudy): string[] {
  const used = new Set(["in-short", "result", "impact", "learned", "about-case"]);
  return study.sections.map((s, i) => {
    let id = slugify(s.label) || `section-${i + 1}`;
    while (used.has(id)) id = `${id}-${i + 1}`;
    used.add(id);
    return id;
  });
}

/** "On this page" entries, using the Notion headings as written. */
export function caseStudyToc(study: CaseStudy): { id: string; label: string }[] {
  const ids = storyIds(study);
  return [
    ...(study.inShort ? [{ id: "in-short", label: study.inShort.label }] : []),
    ...study.sections.map((s, i) => ({ id: ids[i], label: s.label })),
    ...(study.impact ? [{ id: "impact", label: study.impact.label }] : []),
    ...(study.learned ? [{ id: "learned", label: study.learned.label }] : []),
    ...(study.about ? [{ id: "about-case", label: study.about.label }] : []),
  ];
}

/** Story sections, Impact, What I learned, About this case (below the cover).
 *  The "Also by me" note sits after the middle story section. */
export function CaseStudyStory({ study, related }: { study: CaseStudy; related?: Project | null }) {
  const ids = storyIds(study);
  const noteAfter = Math.max(Math.ceil(study.sections.length / 2) - 1, 0);
  return (
    <>
      {study.sections.length > 0 && (
        <div>
          {study.sections.map((s, i) => (
            <div key={ids[i]} className="first:[&>section]:mt-0">
              <StorySection id={ids[i]} label={s.label} blocks={s.blocks} />
              {related && i === noteAfter && <AlsoByMe project={related} className="mt-10" />}
            </div>
          ))}
        </div>
      )}
      {related && study.sections.length === 0 && <AlsoByMe project={related} className="mt-10" />}
      {study.impact && <ImpactBlock data={study.impact} />}
      {study.learned && <LearnedBlock data={study.learned} />}
      {study.about && <AboutBlock data={study.about} />}
    </>
  );
}
