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

      {/* ── Next project ────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-6">
        {next ? (
          <Link
            href={`/projects/${next.slug}`}
            className="group flex items-center justify-between gap-6 rounded-3xl border border-line bg-surface/60 p-6 md:p-10 transition-colors hover:bg-surface"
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
                <p className="mt-3 text-2xl md:text-4xl font-semibold tracking-tight text-fg truncate transition-colors group-hover:text-accent">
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
    </article>
  );
}
