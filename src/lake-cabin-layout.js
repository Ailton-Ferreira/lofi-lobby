// Pure layout & collision data for the Lakeside Wooden Cabin (exterior & interior).
// Zero three.js imports so both unit tests and the Cloudflare Worker can use it directly.

export const CABIN_EXTERIOR = {
  // Footprint on the south-southwest grassy shore of the Lago, facing north-east toward the lake/waterfalls.
  w: 11.6,
  d: 9.2,
  porchDepth: 3.2,
  // Proposed spot in the Lago (south-west shore, clear of tables, path, and water)
  lakeCol: 5.5,
  lakeRow: 20.8,
  doorOffset: { x: 0, z: 6.4 },
  doorRange: 3.2,
};

export const CABIN_INTERIOR = {
  w: 24,
  d: 20,
  wallH: 8.6,
  // Walkable rectangle inside the cabin walls
  bounds: { minX: -10.8, maxX: 10.8, minZ: -7.1, maxZ: 9.0 },
  // Where players spawn when entering and where "press E to leave" triggers
  entry: { x: 0, z: 8.2, dir: "up" },
  exitRange: 2.8,
  // Solid furniture collision boxes (centered at x, z with width w and depth d)
  obstacles: [
    { id: "hearth", x: -8.6, z: -2.0, w: 3.2, d: 4.8 },
    { id: "firewood", x: -8.8, z: 2.2, w: 2.0, d: 2.2 },
    { id: "tv-stand", x: 2.8, z: -6.3, w: 5.2, d: 2.4 },
    { id: "console", x: 2.8, z: -3.5, w: 2.0, d: 1.5 },
    { id: "coffee-table", x: -2.4, z: -1.6, w: 3.2, d: 2.0 },
    { id: "sofa-main", x: 2.6, z: 3.1, w: 6.8, d: 2.4 },
    { id: "sofa-side", x: 8.1, z: -1.2, w: 2.4, d: 5.2 },
    { id: "plant-corner", x: -8.5, z: -6.2, w: 1.8, d: 1.8 },
    // PC desks in the south wing: two on the west wall, two on the east wall
    { id: "pc-w1", x: -9.25, z: 3.6, w: 0.95, d: 1.75 },
    { id: "pc-w2", x: -9.25, z: 7.6, w: 0.95, d: 1.75 },
    { id: "pc-e1", x: 9.25, z: 3.6, w: 0.95, d: 1.75 },
    { id: "pc-e2", x: 9.25, z: 7.6, w: 0.95, d: 1.75 },
  ],
  // Sit spots inside the cabin: main sofa (3), side sofa (2), and 2 floor cushions by the console
  seats: [
    // Main wooden sofa facing the TV & console
    { id: "sofa-main-l", x: 0.6, y: 1.0, z: 2.7, dir: "up" },
    { id: "sofa-main-c", x: 2.6, y: 1.0, z: 2.7, dir: "up" },
    { id: "sofa-main-r", x: 4.6, y: 1.0, z: 2.7, dir: "up" },
    // Side loveseat facing the hearth & rug
    { id: "sofa-side-n", x: 7.5, y: 1.0, z: -2.2, dir: "left" },
    { id: "sofa-side-s", x: 7.5, y: 1.0, z: -0.2, dir: "left" },
    // Floor cushions right in front of the game console
    { id: "cushion-p1", x: 1.5, y: 0.35, z: -0.6, dir: "up" },
    { id: "cushion-p2", x: 4.1, y: 0.35, z: -0.6, dir: "up" },
    // PC desks in the south wing: two on the west wall, two on the east wall
    { id: "pc-1", x: -8.2, y: 0.55, z: 3.6, dir: "left" },
    { id: "pc-2", x: -8.2, y: 0.55, z: 7.6, dir: "left" },
    { id: "pc-3", x: 8.2, y: 0.55, z: 3.6, dir: "right" },
    { id: "pc-4", x: 8.2, y: 0.55, z: 7.6, dir: "right" },
  ],
};

// numeric seat index -> true for the four PC stations (pc-1..pc-4)
export function isCabinPcSeat(index) {
  return typeof CABIN_INTERIOR.seats[index]?.id === "string" && CABIN_INTERIOR.seats[index].id.startsWith("pc-");
}

export function isCabinInteriorFree(x, z, radius = 0.72) {
  const b = CABIN_INTERIOR.bounds;
  if (x - radius < b.minX || x + radius > b.maxX || z - radius < b.minZ || z + radius > b.maxZ) {
    return false;
  }
  for (const o of CABIN_INTERIOR.obstacles) {
    if (Math.abs(x - o.x) < o.w / 2 + radius && Math.abs(z - o.z) < o.d / 2 + radius) {
      return false;
    }
  }
  return true;
}
