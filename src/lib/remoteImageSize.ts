// Server-only: fetch the first bytes of an image and read its size.
// Notion file URLs are re-signed every hour, so results are cached by the URL
// without its query string (the file path is stable).
import { imageSize, type Size } from "./imageSize";

const MAX_BYTES = 64 * 1024;
const cache = new Map<string, Promise<Size | null>>();

async function probe(url: string): Promise<Size | null> {
  try {
    const res = await fetch(url, {
      headers: { Range: `bytes=0-${MAX_BYTES - 1}` },
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (!res.ok || !res.body) return null;
    // Read at most MAX_BYTES, even if the server ignores the Range header
    const reader = res.body.getReader();
    const buf = new Uint8Array(MAX_BYTES);
    let used = 0;
    while (used < MAX_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      const n = Math.min(value.length, MAX_BYTES - used);
      buf.set(value.subarray(0, n), used);
      used += n;
    }
    reader.cancel().catch(() => {});
    return imageSize(buf.subarray(0, used));
  } catch {
    return null;
  }
}

export function remoteImageSize(url: string): Promise<Size | null> {
  if (!/^https?:\/\//.test(url)) return Promise.resolve(null);
  const key = url.split("?")[0];
  let hit = cache.get(key);
  if (!hit) {
    hit = probe(url).then((size) => {
      if (!size) cache.delete(key); // retry next time
      return size;
    });
    cache.set(key, hit);
  }
  return hit;
}
