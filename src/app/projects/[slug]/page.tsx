import { Fragment } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProjectBySlug, getProjects } from "@/lib/notion";
import { getProjectIcon, getTone, slugify, toneStyle } from "@/lib/colors";
import { PyramidSection } from "@/components/PyramidSection";
import { NotionBlocks } from "@/components/NotionBlock";
import { TableOfContents } from "@/components/TableOfContents";
import { ArrowLeft, ArrowRight } from "@/components/Icons";
import { Illustration, hasIllustration } from "@/components/Illustrations";
import { Cover } from "@/components/Cover";
import { AlsoByMe } from "@/components/AlsoByMe";
import { pickRelated } from "@/lib/related";
import { isCaseStudy, parseCaseStudy, plainText, type Block } from "@/lib/caseStudy";
import { profile } from "@/lib/profile";
import { InShort, ResultCallout, CaseStudyStory, caseStudyToc } from "@/components/case-study/CaseStudyBody";
import type { Project } from "@/lib/notion";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  return {
    title: `${project.title}`,
    description: project.description,
    openGraph: {
      title: project.title,
      description: project.description,
      images: project.coverUrl ? [project.coverUrl] : [],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, projects] = await Promise.all([getProjectBySlug(slug), getProjects()]);

  if (!project) notFound();


  // Stable, unique anchor ids for each H2 section
  const seen = new Map<string, number>();
  const sections = project.sections
    .filter((s) => s.blocks.length > 0)
    .map((s, i) => {
      const base = slugify(s.label) || `section-${i + 1}`;
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return { ...s, id: count ? `${base}-${count + 1}` : base };
    });

  const position = projects.findIndex((p) => p.slug === project.slug);
  const nextPosition = (position + 1) % projects.length;
  const next = projects.length > 1 && position !== -1 ? projects[nextPosition] : null;

  // Tones rotate by position, matching the homepage card
  const tone = getTone(Math.max(position, 0));
  const icon = getProjectIcon(project, tone);
  const illustrated = hasIllustration(project.slug);

  // Case-study template: pages with an "In short" H2 (see docs/case-study-format.md)
  if (isCaseStudy(project.sections)) {
    const parsed = parseCaseStudy(project.intro as Block[], project.sections as never);
    // A paragraph before "In short" is the one-line promise; Description is the fallback
    // (Description also feeds the homepage card)
    const [first, ...restIntro] = parsed.intro;
    const promiseBlock = first?.type === "paragraph" && first.paragraph?.rich_text?.length ? first : null;
    const study = promiseBlock ? { ...parsed, intro: restIntro } : parsed;
    const toc = caseStudyToc(study);
    const showToc = toc.length > 1;
    const related = pickRelated(project, projects, next);
    return (
      <article className="case-study" style={{ "--project": tone.to } as React.CSSProperties}>
        {/* On large screens: "On this page" runs down the left from the top */}
        <div
          className={`mx-auto px-6 ${
            showToc ? "max-w-3xl lg:max-w-[calc(180px+47rem)] lg:grid lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-x-16" : "max-w-3xl"
          }`}
        >
          <header className="rise pt-8 md:pt-14 min-w-0 lg:col-start-2">
            <Link
              href="/#work"
              className="group inline-flex items-center gap-2 text-sm text-muted hover:text-fg transition-colors"
            >
              <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
              All projects
            </Link>
            <h1 className="mt-6 text-[2.125rem] sm:text-5xl font-semibold tracking-tight leading-[1.08] text-fg">
              {project.title}
            </h1>
            {promiseBlock ? (
              <p className="mt-4 text-lg md:text-xl text-muted leading-relaxed max-w-2xl">
                {plainText(promiseBlock.paragraph.rich_text)}
              </p>
            ) : (
              project.description && (
                <p className="mt-4 text-lg md:text-xl text-muted leading-relaxed max-w-2xl">{project.description}</p>
              )
            )}
          </header>

          {showToc && (
            <aside className="hidden lg:block lg:col-start-1 lg:row-start-1 lg:row-span-2 pt-14">
              <TableOfContents items={toc} />
            </aside>
          )}

          <div className="min-w-0 lg:col-start-2 lg:row-start-2">
            {study.inShort && <InShort data={study.inShort} />}
            {study.result && <ResultCallout data={study.result} />}

            {/* Cover: the illustration, else the Notion cover, else the emoji tile */}
            {illustrated ? (
              <div
                className="illo-cover relative mt-12 aspect-[16/9] overflow-hidden rounded-3xl ring-1 ring-line"
                style={toneStyle(tone)}
                aria-hidden="true"
              >
                <Illustration slug={project.slug} />
              </div>
            ) : project.coverUrl ? (
              <div className="relative mt-12 aspect-[16/9] overflow-hidden rounded-3xl ring-1 ring-line bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={project.coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
              </div>
            ) : (
              <Cover project={project} index={Math.max(position, 0)} className="mt-12 aspect-[16/9] rounded-3xl" />
            )}

            <div className="mt-14">
              {study.intro.length > 0 && (
                <div className="prose-content mb-14">
                  <NotionBlocks blocks={study.intro as never} />
                </div>
              )}
              <CaseStudyStory study={study} related={related} />
            </div>
          </div>
        </div>

        <div className={`mx-auto px-6 mt-20 ${showToc ? "max-w-3xl lg:max-w-[calc(180px+47rem)] lg:pl-[calc(180px+4rem+1.5rem)]" : "max-w-3xl"}`}>
          <NextProject next={next} nextPosition={nextPosition} compact />
          <p className="mt-6 text-base text-muted">
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-fg underline decoration-line underline-offset-4 hover:decoration-fg transition-colors"
            >
              Contact me on LinkedIn <span aria-hidden="true">↗</span>
            </a>
          </p>
        </div>
      </article>
    );
  }

  // "Also by me" note, halfway through articles with at least two sections
  const related = sections.length >= 2 ? pickRelated(project, projects, next) : null;
  const noteAfter = Math.floor(sections.length / 2) - 1;

  return (
    // --project drives the colour coding (icon tile, section numbers, TOC, quotes)
    <article style={{ "--project": tone.to } as React.CSSProperties}>
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="rise max-w-5xl mx-auto px-6 pt-10 md:pt-16">
        <Link
          href="/#work"
          className="group inline-flex items-center gap-2 text-sm text-muted hover:text-fg transition-colors"
        >
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
          All projects
        </Link>
        {/* Emoji tile only when there's no illustration to carry the identity */}
        {!illustrated && (
          <span
            className="tone-cover mt-8 grid place-items-center size-14 rounded-2xl ring-1 ring-line text-2xl"
            style={toneStyle(tone)}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <h1 className={`${illustrated ? "mt-8" : "mt-6"} text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.05] text-fg max-w-4xl`}>
          {project.title}
        </h1>
        {project.description && (
          <p className="mt-6 text-lg md:text-xl text-muted leading-relaxed max-w-2xl">
            {project.description}
          </p>
        )}
      </header>

      {/* ── Cover: the article's illustration, else its real image ────────── */}
      {illustrated ? (
        <div className="max-w-5xl mx-auto px-6 mt-12 md:mt-16">
          <div
            className="illo-cover relative aspect-[16/9] sm:aspect-[21/9] overflow-hidden rounded-3xl ring-1 ring-line"
            style={toneStyle(tone)}
            aria-hidden="true"
          >
            <Illustration slug={project.slug} />
          </div>
        </div>
      ) : (
        project.coverUrl && (
          <div className="max-w-5xl mx-auto px-6 mt-12 md:mt-16">
            <div className="relative aspect-[16/9] sm:aspect-[21/9] overflow-hidden rounded-3xl ring-1 ring-line bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
            </div>
          </div>
        )
      )}

      {/* ── Content ─────────────────────────────────────────────────────── */}
      <div
        className={`max-w-5xl mx-auto px-6 py-16 md:py-20 ${
          sections.length > 1 ? "lg:grid lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-16" : ""
        }`}
      >
        {sections.length > 1 && (
          <aside className="hidden lg:block">
            <TableOfContents items={sections.map(({ id, label }) => ({ id, label }))} />
          </aside>
        )}

        <div className="max-w-[68ch]">
          {/* Intro blocks (before first H2) */}
          {project.intro.length > 0 && (
            <div className="prose-content text-lg mb-12">
              <NotionBlocks blocks={project.intro} />
            </div>
          )}

          {/* H2-delimited sections */}
          {project.sections.length > 0 ? (
            sections.map((section, i) => (
              <Fragment key={section.id}>
                <PyramidSection id={section.id} index={i} label={section.label} blocks={section.blocks} />
                {related && i === noteAfter && <AlsoByMe project={related} />}
              </Fragment>
            ))
          ) : (
            <div className="prose-content">
              <NotionBlocks blocks={project.allBlocks} />
            </div>
          )}
        </div>
      </div>

      <NextProject next={next} nextPosition={nextPosition} />
    </article>
  );
}

function NextProject({ next, nextPosition, compact = false }: { next: Project | null; nextPosition: number; compact?: boolean }) {
  return (
    <div className={compact ? "" : "max-w-5xl mx-auto px-6"}>
      {next ? (
        <Link
          href={`/projects/${next.slug}`}
          className={`group flex items-center justify-between gap-6 rounded-3xl border border-line bg-surface/60 transition-colors hover:bg-surface ${compact ? "p-5 md:p-6" : "p-6 md:p-10"}`}
        >
          <div className="flex items-center gap-5 min-w-0">
            <Cover
              project={next}
              index={nextPosition}
              thumbnail
              className="hidden sm:block shrink-0 w-28 h-20 md:w-36 md:h-24 rounded-2xl"
            />
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-subtle">Next project</p>
              <p className={`mt-3 font-semibold tracking-tight text-fg transition-colors group-hover:text-accent ${compact ? "text-xl md:text-2xl line-clamp-2" : "text-2xl md:text-4xl truncate"}`}>
                {next.title}
              </p>
            </div>
          </div>
          <span className="grid place-items-center size-12 md:size-14 shrink-0 rounded-full bg-fg text-bg transition-transform group-hover:translate-x-1">
            <ArrowRight size={18} />
          </span>
        </Link>
      ) : (
        <Link
          href="/#work"
          className="group inline-flex items-center gap-2 text-muted hover:text-fg font-medium transition-colors"
        >
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-0.5" />
          All projects
        </Link>
      )}
    </div>
  );
}
