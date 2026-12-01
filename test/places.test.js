import { test } from "node:test";
import assert from "node:assert/strict";
import { placeAt, POND_FROM, PARK_FROM } from "../src/places.js";
import { SCENES, HOME } from "../src/scenes.js";
import { POND, SOUTH } from "../src/town-pond.js";
import { FAIR_SIGN } from "../src/fair-sign.js";

const id = (scene, x, z) => placeAt(scene, x, z)?.id;

test("the town's spawn is on the main street", () => {
  const { x, z } = SCENES[HOME].spawn;
  assert.deepEqual(placeAt(HOME, x, z), { id: "street", name: "Main Street", scene: "Lofi Lobby" });
});

test("where you arrive from the Lago is the main street", () => {
  const back = SCENES.lago.portals.find((p) => p.to === HOME).arrive;
  assert.equal(id(HOME, back.x, back.z), "street");
});

test("the whole pond, island and both ways down its sides are the pond", () => {
  for (const l of POND.lobes) assert.equal(id(HOME, l.x, l.z), "pond", `lobe at ${l.z}`);
  assert.equal(id(HOME, POND.island.x, POND.island.z), "pond");
  for (const p of SOUTH.paths.slice(0, 2)) assert.equal(id(HOME, (p.x0 + p.x1) / 2, (POND.keep.z0 + PARK_FROM) / 2), "pond");
  // its water from the top edge to the southernmost lobe
  assert.ok(POND_FROM < POND.keep.z0);
  assert.ok(Math.max(...POND.lobes.map((l) => l.z + l.rz)) < PARK_FROM);
});

test("the fair's terrace, past its sign, is Lofi Park", () => {
  assert.equal(PARK_FROM, FAIR_SIGN.z, "the park starts at its sign");
  assert.equal(id(HOME, FAIR_SIGN.x, FAIR_SIGN.z), "park");
  assert.equal(id(HOME, FAIR_SIGN.x, FAIR_SIGN.z - 0.1), "pond");
  assert.equal(placeAt(HOME, 0, 76).name, "Lofi Park");
  assert.equal(id(HOME, 0, SOUTH.z1), "park"); // the last row of ground
});

test("the Lago is one place, named like its scene", () => {
  assert.deepEqual(placeAt("lago", SCENES.lago.spawn.x, SCENES.lago.spawn.z), { id: "lago", name: "Lago", scene: "" });
  assert.equal(id("lago", -40, -40), "lago");
});

test("nothing for a scene that doesn't exist or a spot that isn't a number", () => {
  for (const s of ["", "nope", "__proto__", undefined]) assert.equal(placeAt(s, 0, 0), null);
  assert.equal(placeAt(HOME, NaN, 0), null);
  assert.equal(placeAt(HOME, 0, Infinity), null);
});
