// Reads an image's width and height from the first bytes of the file, so the
// case-study frame can match the image's shape without layout shift.
// Supports PNG, JPEG, WebP and GIF. No framework imports, so `node --test` can run it.

export interface Size {
  width: number;
  height: number;
}

const u16be = (b: Uint8Array, i: number) => (b[i] << 8) | b[i + 1];
const u16le = (b: Uint8Array, i: number) => b[i] | (b[i + 1] << 8);
const u24le = (b: Uint8Array, i: number) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16);
const u32be = (b: Uint8Array, i: number) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
const ascii = (b: Uint8Array, i: number, n: number) => String.fromCharCode(...b.slice(i, i + n));

export function imageSize(b: Uint8Array): Size | null {
  if (b.length < 30) return null;

  // PNG: IHDR is the first chunk
  if (b[0] === 0x89 && ascii(b, 1, 3) === "PNG") {
    return { width: u32be(b, 16), height: u32be(b, 20) };
  }

  // GIF
  if (ascii(b, 0, 3) === "GIF") {
    return { width: u16le(b, 6), height: u16le(b, 8) };
  }

  // WebP: lossy (VP8), lossless (VP8L) or extended (VP8X)
  if (ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP") {
    const chunk = ascii(b, 12, 4);
    if (chunk === "VP8X") return { width: u24le(b, 24) + 1, height: u24le(b, 27) + 1 };
    if (chunk === "VP8 ") return { width: u16le(b, 26) & 0x3fff, height: u16le(b, 28) & 0x3fff };
    if (chunk === "VP8L") {
      const bits = b[21] | (b[22] << 8) | (b[23] << 16) | (b[24] << 24);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    return null;
  }

  // JPEG: walk the segments to the first start-of-frame marker
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const marker = b[i + 1];
      if (marker === 0xff) { i++; continue; }
      const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) return { width: u16be(b, i + 7), height: u16be(b, i + 5) };
      i += 2 + u16be(b, i + 2);
    }
    return null;
  }

  return null;
}

/** Frame ratio (width / height) for an image: its own shape, with very tall
 *  images capped at portrait 4:5. Falls back to 16:9 when unknown. */
export function frameRatio(size: Size | null): number {
  if (!size || !size.width || !size.height) return 16 / 9;
  return Math.max(size.width / size.height, 4 / 5);
}
