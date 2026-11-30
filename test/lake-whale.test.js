import { test } from "node:test";
import assert from "node:assert/strict";
import { cellAt, cx, cz } from "../src/lake-layout.js";
import { LAKE_WHALE_CHANCE, LAKE_WHALE_LIFETIME_MS, LAKE_WHALE_PRE_JUMP_MS, tryStartLakeWhale } from "../worker/lake-whale.js";

function fixture(initial = null) {
  const values = new Map(initial ? [["whale:lago", initial]] : []);
  const messages = [];
  const alarms = [];
  return {
    storage: {
      async get(key) { return structuredClone(values.get(key)); },
      async put(key, value) { values.set(key, structuredClone(value)); },
    },
    values,
    messages,
    alarms,
    broadcast: (message) => messages.push(message),
    schedule: async (until) => alarms.push(until),
  };
}

const catchSpot = [cx(5), cz(8)]; // open water in the lake layout

test("a server roll below 20% creates one timed event over lake water", async () => {
  const f = fixture();
  const event = await tryStartLakeWhale({
    storage: f.storage, playerId: "angler", catchSpot, now: 10_000, random: () => 0.1999,
    broadcast: f.broadcast, schedule: f.schedule,
  });
  assert.equal(LAKE_WHALE_CHANCE, 0.2);
  assert.equal(event.playerId, "angler");
  assert.equal(event.jumpAt - event.at, LAKE_WHALE_PRE_JUMP_MS);
  assert.equal(event.until - event.at, LAKE_WHALE_LIFETIME_MS);
  assert.equal(cellAt(event.a.x, event.a.z), "~");
  assert.equal(cellAt(event.b.x, event.b.z), "~");
  assert.deepEqual(f.values.get("whale:lago"), event);
  assert.deepEqual(f.messages, [{ t: "whale", ...event }]);
  assert.deepEqual(f.alarms, [event.until]);
});

test("a roll at the 20% boundary does not create or broadcast an event", async () => {
  const f = fixture();
  const event = await tryStartLakeWhale({
    storage: f.storage, playerId: "angler", catchSpot, now: 10_000, random: () => LAKE_WHALE_CHANCE,
    broadcast: f.broadcast, schedule: f.schedule,
  });
  assert.equal(event, null);
  assert.equal(f.values.has("whale:lago"), false);
  assert.deepEqual(f.messages, []);
  assert.deepEqual(f.alarms, []);
});

test("an active encounter keeps ownership and blocks another fisher", async () => {
  const active = { playerId: "first", at: 10_000, jumpAt: 11_400, until: 13_400 };
  const f = fixture(active);
  const event = await tryStartLakeWhale({
    storage: f.storage, playerId: "second", catchSpot, now: 10_500, random: () => 0,
    broadcast: f.broadcast, schedule: f.schedule,
  });
  assert.equal(event, null);
  assert.deepEqual(f.values.get("whale:lago"), active);
  assert.deepEqual(f.messages, []);
});

test("serialized successful catches grant only one whale lease", async () => {
  const f = fixture();
  const first = await tryStartLakeWhale({
    storage: f.storage, playerId: "first", catchSpot, now: 10_000, random: () => 0,
    broadcast: f.broadcast, schedule: f.schedule,
  });
  const second = await tryStartLakeWhale({
    storage: f.storage, playerId: "second", catchSpot, now: 10_100, random: () => 0,
    broadcast: f.broadcast, schedule: f.schedule,
  });
  assert.equal(first.playerId, "first");
  assert.equal(second, null);
  assert.equal(f.messages.length, 1);
  assert.equal(f.values.get("whale:lago").playerId, "first");
});


test("a whale in each scene can be active without sharing a lease", async () => {
  const f = fixture();
  const common = { storage: f.storage, catchSpot, now: 10_000, random: () => 0, broadcast: f.broadcast, schedule: f.schedule };
  const lake = await tryStartLakeWhale({ ...common, playerId: "lake-player", room: "lago" });
  const town = await tryStartLakeWhale({ ...common, playerId: "town-player", room: "lobby" });
  assert.equal(lake.playerId, "lake-player");
  assert.equal(town.playerId, "town-player");
  assert.equal(f.messages.length, 2);
});
