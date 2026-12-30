import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { imageSize, frameRatio } from "../src/lib/imageSize.ts";

const read = (f) => new Uint8Array(fs.readFileSync(new URL(`./images/${f}`, import.meta.url)).subarray(0, 65536));

test("reads sizes from PNG, JPEG, WebP (lossy, lossless, extended) and GIF", () => {
  assert.deepEqual(imageSize(read("a.png")), { width: 1600, height: 900 });
  assert.deepEqual(imageSize(read("wide.jpg")), { width: 2400, height: 800 });
  assert.deepEqual(imageSize(read("tall.webp")), { width: 900, height: 1800 });
  assert.deepEqual(imageSize(read("lossless.webp")), { width: 1200, height: 1000 });
  assert.deepEqual(imageSize(read("x.webp")), { width: 1000, height: 1000 });
  assert.deepEqual(imageSize(read("g.gif")), { width: 640, height: 480 });
});

test("unknown data gives null", () => {
  assert.equal(imageSize(new Uint8Array(100)), null);
});

test("frame ratio follows the image, caps tall ones at 4:5, defaults to 16:9", () => {
  assert.equal(frameRatio({ width: 1600, height: 900 }), 16 / 9);
  assert.equal(frameRatio({ width: 2400, height: 800 }), 3);
  assert.equal(frameRatio({ width: 900, height: 1800 }), 4 / 5);
  assert.equal(frameRatio(null), 16 / 9);
});
