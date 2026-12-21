// Stable image URL for a project's homepage thumbnail.
// Notion file URLs expire after ~1h, so the (ISR-cached) homepage points here
// instead and this route fetches a fresh signed URL, then serves the bytes with
// long CDN caching. 404 when the article has no image: the client falls back
// to the emoji-over-pattern cover.
import { getProjectImageUrl, getProjects } from "@/lib/notion";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = (await getProjects()).find((p) => p.slug === slug);
  if (!project) return new Response("Not found", { status: 404 });

  const url = await getProjectImageUrl(project).catch(() => null);
  if (!url) return new Response("No image", { status: 404, headers: { "Cache-Control": "public, s-maxage=3600" } });

  const upstream = await fetch(url);
  const type = upstream.headers.get("content-type") ?? "";
  if (!upstream.ok || !type.startsWith("image/")) return new Response("Bad image", { status: 502 });

  return new Response(upstream.body, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
