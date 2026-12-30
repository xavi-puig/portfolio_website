"use client";

// Homepage feed, Medium-style: one lead story, a list of smaller stories,
// and an aside with top picks and topics. Topic filtering is client-side
// (synced to ?topic=a,b) so the page stays statically rendered with ISR.
// Several topics can be selected; a story shows if it has any of them.
import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Project } from "@/lib/notion";
import { slugify } from "@/lib/colors";
import { Cover } from "./Cover";

interface Props {
  projects: Project[];
}

// ?topic= (comma-separated slugs) lives in the URL; read it as an external store so the static
// render (no URL) and the client agree, and back/forward stays in sync.
const TOPIC_EVENT = "topicchange";
function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(TOPIC_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(TOPIC_EVENT, onChange);
  };
}
const readParam = () => new URLSearchParams(window.location.search).get("topic");

export function ProjectFeed({ projects }: Props) {
  const param = useSyncExternalStore(subscribe, readParam, () => null);

  // Topics in order of first appearance, so the list follows the feed
  const topics = useMemo(() => [...new Set(projects.flatMap((p) => p.topics))], [projects]);
  const picks = useMemo(() => projects.filter((p) => p.pick).slice(0, 3), [projects]);
  const indexOf = (p: Project) => projects.indexOf(p); // stable tone per project

  const slugs = new Set(param?.split(",") ?? []);
  const selected = topics.filter((t) => slugs.has(slugify(t)));
  const filtering = selected.length > 0;

  function choose(next: string[]) {
    const url = new URL(window.location.href);
    if (next.length) url.searchParams.set("topic", next.map(slugify).join(","));
    else url.searchParams.delete("topic");
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(TOPIC_EVENT));
  }

  const toggle = (t: string) => choose(selected.includes(t) ? selected.filter((s) => s !== t) : [...selected, t]);

  const filtered = filtering ? projects.filter((p) => p.topics.some((t) => selected.includes(t))) : projects;
  // Filtered views are a plain list; the lead story is for the full feed
  const lead = filtering ? null : filtered[0];
  const rest = filtering ? filtered : filtered.slice(1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_17rem] gap-x-14 gap-y-12">
      <div>
        {filtering && (
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-line">
            <p className="text-sm text-muted">
              {filtered.length} {filtered.length === 1 ? "story" : "stories"} in{" "}
              {selected.map((t, i) => (
                <span key={t}>
                  {i > 0 && (i === selected.length - 1 ? " or " : ", ")}
                  <span className="font-medium text-fg">{t}</span>
                </span>
              ))}
            </p>
            <button onClick={() => choose([])} className="text-sm text-muted hover:text-fg transition-colors">
              Show all
            </button>
          </div>
        )}

        {lead && <LeadStory project={lead} index={indexOf(lead)} />}

        <ul className="divide-y divide-line">
          {rest.map((p) => (
            <li key={p.id}>
              <StoryRow project={p} index={indexOf(p)} />
            </li>
          ))}
        </ul>
      </div>

      {(picks.length > 0 || topics.length > 0) && (
        <aside className="lg:border-l lg:border-line lg:pl-10 border-t border-line pt-10 lg:border-t-0 lg:pt-0">
          <div className="lg:sticky lg:top-24 space-y-12">
            {picks.length > 0 && (
              <section>
                <Label>Top picks</Label>
                <ol className="space-y-6">
                  {picks.map((p, i) => (
                    <li key={p.id}>
                      <Link href={`/projects/${p.slug}`} className="group flex gap-4">
                        <span className="font-mono text-xs text-subtle pt-1">{String(i + 1).padStart(2, "0")}</span>
                        <span>
                          {p.topics[0] && <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-1.5">{p.topics[0]}</span>}
                          <span className="block font-semibold leading-snug text-fg group-hover:text-accent transition-colors">{p.title}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {topics.length > 0 && (
              <section>
                <Label>Topics</Label>
                <div className="flex flex-wrap gap-2">
                  {topics.map((t) => {
                    const active = selected.includes(t);
                    return (
                      <button
                        key={t}
                        onClick={() => toggle(t)}
                        aria-pressed={active}
                        className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                          active ? "bg-fg text-bg" : "bg-surface text-muted ring-1 ring-line hover:text-fg"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-subtle mb-6">{children}</h2>;
}

// One tag per card: the first topic in Notion
function Kicker({ topics }: { topics: string[] }) {
  if (!topics.length) return null;
  return <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle mb-2">{topics[0]}</p>;
}

function LeadStory({ project, index }: { project: Project; index: number }) {
  return (
    <Link href={`/projects/${project.slug}`} className="group block pb-10 border-b border-line">
      <Cover project={project} index={index} parallax className="h-56 sm:h-72 rounded-3xl" />
      <div className="mt-6">
        <Kicker topics={project.topics} />
        <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-fg transition-colors group-hover:text-accent">
          {project.title}
        </h3>
        {project.description && <p className="mt-3 text-lg text-muted leading-relaxed max-w-2xl">{project.description}</p>}
      </div>
    </Link>
  );
}

function StoryRow({ project, index }: { project: Project; index: number }) {
  return (
    <Link href={`/projects/${project.slug}`} className="group flex items-stretch sm:items-start gap-5 sm:gap-8 py-7">
      <div className="flex-1 min-w-0">
        <Kicker topics={project.topics} />
        <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-fg line-clamp-2 transition-colors group-hover:text-accent">
          {project.title}
        </h3>
        {project.description && (
          <p className="mt-1.5 text-base text-muted leading-relaxed line-clamp-2 sm:line-clamp-3">{project.description}</p>
        )}
      </div>
      {/* Mobile: as tall as the text, drawing shown whole. Desktop: fixed landscape thumbnail. */}
      <Cover project={project} index={index} thumbnail fit="contain" className="sm:hidden shrink-0 w-28 min-h-20 rounded-2xl" />
      <Cover project={project} index={index} thumbnail className="hidden sm:block shrink-0 w-44 h-28 rounded-2xl" />
    </Link>
  );
}
