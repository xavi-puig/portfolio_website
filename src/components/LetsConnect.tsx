// "Let's connect" call to action: LinkedIn and GitHub. Used on /about and at the
// end of every case-study page (compact, to fit the narrower column).
import { profile } from "@/lib/profile";
import { ArrowUpRight, GitHubIcon, LinkedInIcon } from "./Icons";

export function LetsConnect({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <section
      className={`rounded-3xl border border-line bg-surface/60 flex flex-col justify-between gap-6 ${
        compact ? "p-6 md:p-8" : "p-8 md:p-12 md:flex-row md:items-center"
      } ${className}`}
    >
      <div>
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-fg">Let&apos;s connect</h2>
        <p className="mt-2 text-muted">Full career history on LinkedIn, side projects on GitHub.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2 rounded-full bg-fg text-bg px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-85"
        >
          <LinkedInIcon size={16} />
          LinkedIn
          <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        <a
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2 rounded-full border border-line bg-bg px-5 py-2.5 text-sm font-medium text-fg transition-colors hover:bg-surface"
        >
          <GitHubIcon size={16} />
          GitHub
          <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
    </section>
  );
}
