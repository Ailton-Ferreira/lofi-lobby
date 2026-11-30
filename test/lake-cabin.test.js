import { test } from "node:test";
import assert from "node:assert/strict";
import { CABIN_EXTERIOR, CABIN_INTERIOR, isCabinInteriorFree, isCabinPcSeat } from "../src/lake-cabin-layout.js";

test("cabin exterior dimensions and doorway approach are valid", () => {
  assert.ok(CABIN_EXTERIOR.w > 8 && CABIN_EXTERIOR.d > 6);
  assert.ok(CABIN_EXTERIOR.doorRange >= 2.5);
});

test("cabin interior spawn and walkways are free while furniture and walls block", () => {
  // Spawn point at entrance and central rug walkway are walkable
  assert.equal(isCabinInteriorFree(CABIN_INTERIOR.entry.x, CABIN_INTERIOR.entry.z), true);
  assert.equal(isCabinInteriorFree(0, 0), true);
  // Outside walls are blocked
  assert.equal(isCabinInteriorFree(-12, 0), false);
  assert.equal(isCabinInteriorFree(0, -10), false);
  // Hearth, TV stand, floor console, and main sofa block walking through them
  assert.equal(isCabinInteriorFree(-8.6, -2.0), false); // hearth
  assert.equal(isCabinInteriorFree(2.8, -6.3), false);  // TV stand
  assert.equal(isCabinInteriorFree(2.8, -3.5), false);  // console on floor
  assert.equal(isCabinInteriorFree(2.6, 2.6), false);   // main sofa
  assert.equal(isCabinInteriorFree(-9.25, 3.6), false);  // west PC desk
  assert.equal(isCabinInteriorFree(9.25, 7.6), false);   // east PC desk
  // The walkway from the door to the PC chairs stays open
  assert.equal(isCabinInteriorFree(-5.5, -4.2), true);
  assert.equal(isCabinInteriorFree(0, 8.0), true);
});

test("cabin interior has seats on both sofas, floor cushions and PC chairs within room bounds", () => {
  assert.equal(CABIN_INTERIOR.seats.length, 11);
  const b = CABIN_INTERIOR.bounds;
  for (const s of CABIN_INTERIOR.seats) {
    assert.ok(s.x >= b.minX && s.x <= b.maxX, `${s.id} x in bounds`);
    assert.ok(s.z >= b.minZ && s.z <= b.maxZ, `${s.id} z in bounds`);
    assert.ok(["up", "down", "left", "right"].includes(s.dir), `${s.id} valid dir`);
  }
});

test("isCabinPcSeat marks exactly the four PC stations", () => {
  const pc = CABIN_INTERIOR.seats.map((s, i) => (isCabinPcSeat(i) ? s.id : null)).filter(Boolean);
  assert.deepEqual(pc, ["pc-1", "pc-2", "pc-3", "pc-4"]);
  assert.equal(isCabinPcSeat(-1), false);
  assert.equal(isCabinPcSeat(99), false);
});
