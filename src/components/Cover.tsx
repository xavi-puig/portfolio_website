// Project cover. Articles with a drawn illustration get it in two colours:
// the cover's tone and one ink. Others show their emoji over a generative
// pattern on the tone gradient.
import type { Project } from "@/lib/notion";
import { getProjectIcon, getTone, toneStyle } from "@/lib/colors";
import { CoverPattern } from "./CoverPattern";
import { Illustration, hasIllustration } from "./Illustrations";

interface Props {
  project: Project;
  index: number;
  className?: string;
  /** "contain" shows the whole drawing in tall frames (see Illustration). */
  fit?: "cover" | "contain";
  thumbnail?: boolean;
  /** Large covers: the art drifts inside its frame as it scrolls past (globals.css) */
  parallax?: boolean;
  /** Sticky covers: the misprint layer follows page progress instead of the cover's position */
  pageScroll?: boolean;
}

export function Cover({ project, index, className = "", thumbnail = false, parallax = false, pageScroll = false, fit = "cover" }: Props) {
  const tone = getTone(index);

  if (hasIllustration(project.slug)) {
    return (
      <div
        className={`illo-cover relative overflow-hidden ring-1 ring-line ${pageScroll ? "illo-page" : ""} ${className}`}
        style={toneStyle(tone)}
        aria-hidden="true"
      >
        <div className={parallax ? "parallax-layer" : "absolute inset-0"}>
          <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
            <Illustration slug={project.slug} fit={fit} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`tone-cover relative overflow-hidden ring-1 ring-line ${className}`} style={toneStyle(tone)} aria-hidden="true">
      {parallax ? (
        <div className="parallax-layer">
          <CoverPattern seed={project.slug} index={index} />
        </div>
      ) : (
        <CoverPattern seed={project.slug} index={index} />
      )}
      <span className={`absolute inset-0 grid place-items-center transition-transform duration-700 ease-out group-hover:scale-110 ${thumbnail ? "text-3xl sm:text-4xl" : "text-6xl"}`}>
        {getProjectIcon(project, tone)}
      </span>
    </div>
  );
}
