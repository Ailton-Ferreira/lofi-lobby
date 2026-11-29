import { test } from "node:test";
import assert from "node:assert/strict";
import {
  REPLY_LINES,
  REPLY_MAX,
  cleanAuthorQuery,
  cleanLines,
  matchesAuthor,
  pageNewNotes,
  pageTopNotes,
  renamedNotes,
  shownEntry,
  wallName,
} from "../worker/notes.js";

const notes = () => new Map([
  ["note:1", { name: "Ana", gender: "female", text: "oi", owner: "a" }],
  ["note:2", { name: "Bia", gender: "female", text: "olá", owner: "b" }],
  ["note:3", { name: "Ana", gender: "female", text: "sem dono" }],
  ["note:4", { name: "Ana2", gender: "female", text: "de novo", owner: "a", likes: 3 }],
]);

// Simulates Cloudflare Durable Object storage.list({ prefix, reverse, limit, end }) & get(keys).
function mockStore(entries) {
  const map = new Map(entries);
  const list = async ({ prefix = "", reverse = false, limit = 100, end = null } = {}) => {
    let keys = [...map.keys()].filter((k) => k.startsWith(prefix)).sort();
    if (reverse) keys.reverse();
    if (end) keys = keys.filter((k) => (reverse ? k < end : k > end));
    return new Map(keys.slice(0, limit).map((k) => [k, map.get(k)]));
  };
  const get = async (keys) => {
    const out = new Map();
    for (const k of keys) if (map.has(k)) out.set(k, map.get(k));
    return out;
  };
  return { list, get };
}

test("only the owner's notes take the new name, keeping everything else", () => {
  const out = renamedNotes(notes(), "a", "Carol", "female");
  assert.deepEqual([...out.keys()], ["note:1", "note:4"]);
  assert.deepEqual(out.get("note:4"), { name: "Carol", gender: "female", text: "de novo", owner: "a", likes: 3 });
});

test("notes already signed with that name are not written again", () => {
  assert.deepEqual([...renamedNotes(notes(), "a", "Ana", "female").keys()], ["note:4"]);
});

test("no owner, no rename (notes from before wall keys stay as they are)", () => {
  assert.equal(renamedNotes(notes(), null, "X", "male").size, 0);
});

test("the new name gets the same cleaning as a new note", () => {
  assert.equal(wallName("  Carol \u200b  Silva  "), "Carol Silva");
  assert.equal(wallName("a".repeat(30)), "a".repeat(16));
  assert.equal(wallName(""), "trainer");
  assert.equal(wallName(null), "trainer");
  assert.equal(wallName("Admin"), "trainer");
});

test("author search query cleans control chars, trims, caps length and is case-insensitive partial", () => {
  assert.equal(cleanAuthorQuery("  YuDi\u200b  "), "yudi");
  assert.equal(cleanAuthorQuery("A".repeat(25)), "a".repeat(16));
  assert.equal(cleanAuthorQuery(""), "");

  const n = { name: "ThiagoEstudando", text: "oi" };
  assert.equal(matchesAuthor(n, ""), true);
  assert.equal(matchesAuthor(n, "thiago"), true);
  assert.equal(matchesAuthor(n, "ESTUD"), true);
  assert.equal(matchesAuthor(n, "maria"), false);
  assert.equal(matchesAuthor(null, "a"), false);
});

test("pageNewNotes paginates author matches cleanly across sparse batches", async () => {
  const store = mockStore([
    ["note:05", { name: "Yudi", text: "5" }],
    ["note:04", { name: "Lia", text: "4" }],
    ["note:03", { name: "yudi123", text: "3" }],
    ["note:02", { name: "Murilo", text: "2" }],
    ["note:01", { name: "YUDIG", text: "1" }],
  ]);
  const q = cleanAuthorQuery("yudi");
  const p1 = await pageNewNotes(store.list, { author: q, limit: 2, batch: 2 });
  assert.deepEqual(p1.page.map(([id]) => id), ["note:05", "note:03"]);
  assert.equal(p1.next, "note:03");

  const p2 = await pageNewNotes(store.list, { cursor: p1.next, author: q, limit: 2, batch: 2 });
  assert.deepEqual(p2.page.map(([id]) => id), ["note:01"]);
  assert.equal(p2.next, null);
});

test("pageTopNotes does not skip unliked notes when top: fills an exact page", async () => {
  const entries = [
    ["note:05", { name: "Yudi", text: "liked old-ish", likes: 2 }],
    ["top:000002:note:05", 1],
    ["note:04", { name: "Yudi", text: "liked newer", likes: 5 }],
    ["top:000005:note:04", 1],
    ["note:06", { name: "Yudi", text: "unliked newest", likes: 0 }],
    ["note:03", { name: "Lia", text: "other author", likes: 1 }],
    ["top:000001:note:03", 1],
    ["note:01", { name: "Yudi", text: "unliked oldest", likes: 0 }],
  ];
  const store = mockStore(entries);
  const q = cleanAuthorQuery("yudi");
  // limit=2 matches the 2 liked notes in top:, leaving both unliked notes (06 and 01) for page 2
  const p1 = await pageTopNotes(store.list, store.get, { author: q, limit: 2, batch: 10, afterAll: "note:999" });
  assert.deepEqual(p1.page.map(([id]) => id), ["note:04", "note:05"]);
  assert.equal(p1.next, "note:999");

  const p2 = await pageTopNotes(store.list, store.get, { cursor: p1.next, author: q, limit: 2, batch: 10, afterAll: "note:999" });
  assert.deepEqual(p2.page.map(([id]) => id), ["note:06", "note:01"]);
  assert.equal(p2.next, null);
});

test("pageTopNotes finishes top: cleanly on exact round boundary and advances to unliked", async () => {
  const store = mockStore([
    ["note:02", { name: "Lia", text: "liked", likes: 2 }],
    ["top:000002:note:02", 1],
    ["note:01", { name: "Yudi", text: "unliked", likes: 0 }],
  ]);
  // With rounds=1 and batch=3, top: finishes cleanly at the cap and returns afterAll cursor instead of null
  const p1 = await pageTopNotes(store.list, store.get, { author: "yudi", limit: 2, batch: 3, rounds: 1, afterAll: "note:999" });
  assert.deepEqual(p1.page, []);
  assert.equal(p1.next, "note:999");

  const p2 = await pageTopNotes(store.list, store.get, { cursor: p1.next, author: "yudi", limit: 2, batch: 3, rounds: 1, afterAll: "note:999" });
  assert.deepEqual(p2.page.map(([id]) => id), ["note:01"]);
  assert.equal(p2.next, null);

  // With rounds=2, both phases complete in a single call
  const both = await pageTopNotes(store.list, store.get, { author: "yudi", limit: 2, batch: 3, rounds: 2, afterAll: "note:999" });
  assert.deepEqual(both.page.map(([id]) => id), ["note:01"]);
  assert.equal(both.next, null);
});

test("cleanLines sanitizes replies within REPLY_MAX and REPLY_LINES", () => {
  assert.equal(cleanLines("  oi \r\n\r\n\r\n tudo\u200b bem?  ", REPLY_MAX, REPLY_LINES), "oi\n\ntudo bem?");
  const tooManyLines = Array.from({ length: 15 }, (_, i) => `L${i}`).join("\n");
  const cleaned = cleanLines(tooManyLines, REPLY_MAX, REPLY_LINES);
  assert.equal(cleaned.split("\n").length, REPLY_LINES);
  assert.equal(cleanLines("x".repeat(700), REPLY_MAX, REPLY_LINES).length, REPLY_MAX);
});

test("shownEntry strips owner hash and scopes mine and open properly", () => {
  const owned = { name: "Lia", gender: "female", text: "hi", at: 100, owner: "hash-lia" };
  assert.deepEqual(shownEntry("r:1", owned, "hash-lia"), {
    id: "r:1", name: "Lia", gender: "female", text: "hi", at: 100, mine: true,
  });
  assert.deepEqual(shownEntry("r:1", owned, "other"), {
    id: "r:1", name: "Lia", gender: "female", text: "hi", at: 100,
  });
  const legacy = { name: "Old", gender: "male", text: "legacy", at: 10 };
  assert.equal(shownEntry("note:1", legacy, null, { includeOpen: true }).open, true);
  assert.equal("open" in shownEntry("r:2", legacy, null), false);
});
