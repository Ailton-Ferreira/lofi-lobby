import test from "node:test";
import assert from "node:assert/strict";
import { needsCutout, uvTexelBox } from "../src/atlas-cutout.js";

// a 4×4 atlas: opaque everywhere except the top-right texel (x 3, y 0) and a half-alpha one (x 0, y 3)
const W = 4, H = 4;
const alpha = new Uint8Array(W * H).fill(255);
alpha[0 * W + 3] = 0;
alpha[3 * W + 0] = 127;

// a quad covering one texel (x, y from the top), as UVs (v grows upwards, flipY)
const texel = (x, y) => {
  const u0 = x / W, u1 = (x + 1) / W, v0 = 1 - (y + 1) / H, v1 = 1 - y / H;
  return [u0, v0, u1, v0, u1, v1, u0, v1];
};

test("a quad on exactly one texel reaches only that texel", () => {
  assert.deepEqual(uvTexelBox(texel(1, 2), W, H), { x0: 1, x1: 1, y0: 2, y1: 2 });
});

test("an opaque area doesn't need the cutout", () => {
  assert.equal(needsCutout(texel(1, 1), alpha, W, H), false);
  // a whole opaque 3×3 block next to the see-through texels
  assert.equal(needsCutout([0, 3 / 4, 3 / 4, 3 / 4, 3 / 4, 0.25, 0, 0.25], alpha, W, H), false);
});

test("any see-through texel in reach keeps the cutout", () => {
  assert.equal(needsCutout(texel(3, 0), alpha, W, H), true);
  // a big triangle whose box covers the see-through corner
  assert.equal(needsCutout([0, 0, 1, 0, 1, 1], alpha, W, H), true);
});

test("the cutoff matches alphaTest 0.5: 127 is cut out, 128 is not", () => {
  assert.equal(needsCutout(texel(0, 3), alpha, W, H), true);
  const a = alpha.slice();
  a[3 * W + 0] = 128;
  assert.equal(needsCutout(texel(0, 3), a, W, H), false);
});

test("a quad touching a see-through texel only on its border doesn't reach it", () => {
  // texel (2, 0) is opaque; its right border is the left border of the see-through (3, 0)
  assert.equal(needsCutout(texel(2, 0), alpha, W, H), false);
});

test("UVs outside the image clamp to its edge, like the texture", () => {
  assert.deepEqual(uvTexelBox([-0.5, -0.5, -0.2, -0.2], W, H), { x0: 0, x1: 0, y0: 3, y1: 3 });
  assert.equal(needsCutout([1.2, 1.2, 1.5, 1.5], alpha, W, H), true); // clamps to the see-through corner
});

test("when it can't be told, the cutout stays", () => {
  assert.equal(needsCutout(null, alpha, W, H), true);
  assert.equal(needsCutout([], alpha, W, H), true);
  assert.equal(needsCutout(texel(1, 1), null, W, H), true);
  assert.equal(needsCutout(texel(1, 1), new Uint8Array(3), W, H), true);
  assert.equal(needsCutout([NaN, 0, 0.1, 0.1], alpha, W, H), true);
});
