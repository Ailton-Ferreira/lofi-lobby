// Places: the parts of a scene that get their name on the screen when you walk into them, like the
// old top-down games. No three.js here, so the tests read the same plan the game uses.
//
// The town runs north to south (z grows southward): the houses on the main street, where everyone
// starts; the pond in the middle; the fair's terrace at the bottom, named on its sign (LOFI PARK). The
// lines between them follow the ground's plan (src/town-pond.js): the pond starts at the benches
// along the road in front of the houses, and the park at its sign, by the pond's south shore.

import { POND } from "./town-pond.js";
import { SCENES, isScene } from "./scenes.js";

// where each part of the town starts, going south
export const POND_FROM = POND.keep.z0 - 3.4; // the benches on the road look at the water from here
export const PARK_FROM = 60.6; // past the LOFI PARK sign (FAIR_SIGN.z in src/fair-sign.js, which needs three.js; a test keeps them equal)

const TOWN = [
  { id: "park", name: "Lofi Park", from: PARK_FROM },
  { id: "pond", name: "The Pond", from: POND_FROM },
  { id: "street", name: "Main Street", from: -Infinity },
];

/**
 * The place at (x, z) in a scene.
 * @returns {{ id: string, name: string, scene: string } | null} scene: the scene's own name, under the place's
 */
export function placeAt(scene, x, z) {
  if (!isScene(scene) || !Number.isFinite(x) || !Number.isFinite(z)) return null;
  if (scene !== "lobby") return { id: scene, name: SCENES[scene].name, scene: "" }; // the Lago is one place
  const p = TOWN.find((t) => z >= t.from);
  return { id: p.id, name: p.name, scene: SCENES.lobby.name };
}
