// A quiet mid-article note pointing to another article, Medium-style:
// "Also by me: <Title>, <description>."
import Link from "next/link";
import type { Project } from "@/lib/notion";
import { asClause } from "@/lib/related";

export function AlsoByMe({ project, className = "mb-12" }: { project: Project; className?: string }) {
  const clause = asClause(project.description);
  return (
    // Sits between two sections (which carry their own padding and divider),
    // marked by a thin bar in the article's colour.
    <aside className={`${className} border-l-2 border-[color:var(--project,var(--accent))] pl-4 text-base leading-relaxed text-muted`}>
      <span className="font-medium text-fg">Also by me: </span>
      <Link
        href={`/projects/${project.slug}`}
        className="font-medium text-fg underline decoration-line decoration-2 underline-offset-4 transition-colors hover:text-accent hover:decoration-current"
      >
        {project.title}
      </Link>
      {clause ? `, ${clause}.` : "."}
    </aside>
  );
}
