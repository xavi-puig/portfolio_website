// A case-study visual: fixed 16:10 frame (no layout shift), image letterboxed
// inside it, tap to open full size so detailed screens stay readable on a phone.
// Alt text is the Notion image caption; the section heading is a fallback.
import type { Block, RichText } from "@/lib/caseStudy";
import { plainText } from "@/lib/caseStudy";

export function CaseFigure({ block, fallbackAlt }: { block: Block; fallbackAlt: string }) {
  const src: string | undefined = block.image?.type === "external" ? block.image.external?.url : block.image?.file?.url;
  if (!src) return null;
  const caption: RichText[] = block.image.caption ?? [];
  const captionText = plainText(caption).trim();

  return (
    <figure className="my-8">
      <a
        href={src}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative block aspect-[16/10] overflow-hidden rounded-2xl bg-surface ring-1 ring-line"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={captionText || fallbackAlt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-contain"
        />
        <span className="absolute right-3 bottom-3 rounded-full bg-bg/90 px-2.5 py-1 font-mono text-[11px] text-fg ring-1 ring-line opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          Open full size <span aria-hidden="true">↗</span>
        </span>
      </a>
      {captionText && <figcaption className="mt-3 text-sm text-muted">{captionText}</figcaption>}
    </figure>
  );
}
