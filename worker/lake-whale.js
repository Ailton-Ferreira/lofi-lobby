import { cellAt } from "../src/lake-layout.js";

export const LAKE_WHALE_CHANCE = 0.2;
export const LAKE_WHALE_PRE_JUMP_MS = 3000;
export const LAKE_WHALE_LIFETIME_MS = 10000;

/** Call from the Room's serialized work queue so the stored encounter is a single-owner lease. */
export async function tryStartLakeWhale({ storage, playerId, catchSpot, room = "lago", now = Date.now(), random = Math.random, broadcast, schedule }) {
  if (random() >= LAKE_WHALE_CHANCE) return null;
  const key = "whale:" + room;
  const active = await storage.get(key);
  if (active?.until > now) return null;

  let b = { x: catchSpot[0], z: catchSpot[1] };
  for (let i = 0; i < 8; i++) {
    const angle = random() * Math.PI * 2;
    const distance = 2 + random() * 2.5;
    const candidate = { x: b.x + Math.cos(angle) * distance, z: b.z + Math.sin(angle) * distance };
    if (room === "lago" && cellAt(candidate.x, candidate.z) === "~") { b = candidate; break; }
  }
  const event = {
    playerId,
    a: { x: catchSpot[0], z: catchSpot[1] },
    b,
    at: now,
    jumpAt: now + LAKE_WHALE_PRE_JUMP_MS,
    until: now + LAKE_WHALE_LIFETIME_MS,
  };
  await storage.put(key, event);
  await schedule?.(event.until);
  broadcast({ t: "whale", ...event });
  return event;
}
