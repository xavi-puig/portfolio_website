// Project cover: the project's emoji over a generative pattern on its tone gradient.
import type { Project } from "@/lib/notion";
import { getProjectIcon, getTone, toneStyle } from "@/lib/colors";
import { CoverPattern } from "./CoverPattern";

interface Props {
  project: Project;
  index: number; // position in the full list; picks the tone
  className?: string; // size and rounding
  thumbnail?: boolean; // small use: smaller emoji
}

export function Cover({ project, index, className = "", thumbnail = false }: Props) {
  const tone = getTone(index);
  return (
    <div
      className={`tone-cover relative overflow-hidden ring-1 ring-line ${className}`}
      style={toneStyle(tone)}
      aria-hidden="true"
    >
      <CoverPattern seed={project.slug} index={index} />
      <span
        className={`absolute inset-0 grid place-items-center transition-transform duration-700 ease-out group-hover:scale-110 ${
          thumbnail ? "text-3xl sm:text-4xl" : "text-6xl"
        }`}
      >
        {getProjectIcon(project, tone)}
      </span>
    </div>
  );
}
