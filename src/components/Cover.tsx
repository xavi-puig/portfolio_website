"use client";
// Project cover: the first image from the article, zoomed in and cropped to fill.
// The emoji-over-pattern cover sits underneath and stays visible while the image
// loads, or for good when the article has no image (the route 404s).
import { useState } from "react";
import Image from "next/image";
import type { Project } from "@/lib/notion";
import { getProjectIcon, getTone, toneStyle } from "@/lib/colors";
import { CoverPattern } from "./CoverPattern";

interface Props { project: Project; index: number; className?: string; thumbnail?: boolean; }

export function Cover({ project, index, className = "", thumbnail = false }: Props) {
  const tone = getTone(index);
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");

  return (
    <div className={`tone-cover relative overflow-hidden ring-1 ring-line ${className}`} style={toneStyle(tone)} aria-hidden="true">
      <CoverPattern seed={project.slug} index={index} />
      <span className={`absolute inset-0 grid place-items-center transition-transform duration-700 ease-out group-hover:scale-110 ${thumbnail ? "text-3xl sm:text-4xl" : "text-6xl"}`}>
        {getProjectIcon(project, tone)}
      </span>
      {state !== "error" && (
        <Image
          src={`/api/cover/${encodeURIComponent(project.slug)}`}
          alt=""
          fill
          sizes={thumbnail ? "176px" : "(min-width: 1024px) 720px, 100vw"}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={`object-cover scale-125 transition duration-700 ease-out group-hover:scale-[1.35] ${state === "loaded" ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
