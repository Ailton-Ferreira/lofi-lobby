// 3D Low-Poly + Pixel-Art Modeling for the Lakeside Wooden Cabin (Exterior + Interior).
// Built in Three.js matching Lofi Lobby's 16px nearest-filtered pixel density and warm palette.
// Exterior: rustic timber log cabin with plank porch, stairs, stone chimney, glowing windows, firewood.
// Interior: wood walls & plank floor, woven rug, two wooden sofas with cushions, crackling stone hearth,
//           retro CRT TV with animated pixel screen, and floor game console with cartridges & 2 controllers.

import * as THREE from "three";
import { CABIN_EXTERIOR, CABIN_INTERIOR } from "./lake-cabin-layout.js";

// ---- Crisp 16px-scale pixel-art CanvasTexture helpers ----

function pixelTex(w, h, draw, { repeatX = 1, repeatY = 1, alpha = false } = {}) {
  const cv = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = cv.getContext("2d");
  if (!alpha) {
    c.fillStyle = "#6e472b";
    c.fillRect(0, 0, w, h);
  }
  draw(c, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Horizontal timber planks / log siding (warm cedar or deep walnut)
function woodPlankTexture({ base = "#9a663c", light = "#b37b4b", dark = "#6d4323", seam = "#472914", plankH = 8, repeatX = 2, repeatY = 2 } = {}) {
  return pixelTex(32, 32, (c, w, h) => {
    for (let y = 0; y < h; y += plankH) {
      for (let py = 0; py < plankH; py++) {
        c.fillStyle = py === 0 ? light : py === plankH - 1 ? seam : py === plankH - 2 ? dark : base;
        c.fillRect(0, y + py, w, 1);
      }
      // Subtle wood grain & knots
      const shift = ((y / plankH) * 11) % w;
      c.fillStyle = dark;
      c.fillRect((shift + 5) % w, y + 2, 4, 1);
      c.fillRect((shift + 19) % w, y + 4, 5, 1);
      c.fillStyle = light;
      c.fillRect((shift + 12) % w, y + 3, 3, 1);
      // Staggered vertical plank joint
      c.fillStyle = seam;
      c.fillRect((shift + 15) % w, y, 1, plankH);
      c.fillStyle = dark;
      c.fillRect((shift + 16) % w, y + 1, 1, plankH - 2);
    }
  }, { repeatX, repeatY });
}

// Vertical dark timber bark / structural log beam
function barkLogTexture({ repeatX = 1, repeatY = 2 } = {}) {
  return pixelTex(16, 16, (c) => {
    const cols = ["#4a2c16", "#5e3a1f", "#4e3019", "#6a4325", "#56351c", "#422612", "#5d3a20", "#4b2d17"];
    for (let x = 0; x < 16; x++) {
      c.fillStyle = cols[x % cols.length];
      c.fillRect(x, 0, 1, 16);
    }
    c.fillStyle = "#351d0d";
    for (let i = 0; i < 10; i++) c.fillRect((i * 5) % 16, (i * 7) % 16, 1, 3);
  }, { repeatX, repeatY });
}

// Overlapping wood roof shingles (warm cedar-mahogany)
function roofShingleTexture({ repeatX = 4, repeatY = 3 } = {}) {
  return pixelTex(32, 32, (c) => {
    c.fillStyle = "#5c2e22";
    c.fillRect(0, 0, 32, 32);
    for (let row = 0; row < 4; row++) {
      const y = row * 8;
      const offset = (row % 2) * 4;
      for (let x = -4; x < 36; x += 8) {
        c.fillStyle = (x + row * 3) % 16 === 0 ? "#7a3f2d" : "#6c3627";
        c.fillRect(x + offset, y, 7, 7);
        c.fillStyle = "#8a4b36";
        c.fillRect(x + offset, y, 7, 1);
        c.fillStyle = "#3f1c14";
        c.fillRect(x + offset, y + 7, 8, 1);
        c.fillRect(x + offset + 7, y, 1, 8);
      }
    }
  }, { repeatX, repeatY });
}

// Cobblestone masonry for chimney & fireplace hearth
function stoneTexture({ repeatX = 2, repeatY = 2 } = {}) {
  return pixelTex(32, 32, (c) => {
    c.fillStyle = "#484a50";
    c.fillRect(0, 0, 32, 32);
    const stones = [
      [1, 1, 13, 6, "#7b7f86"], [16, 1, 15, 6, "#6c7078"],
      [1, 9, 9, 6, "#686c74"], [12, 9, 12, 6, "#858991"], [26, 9, 5, 6, "#72767e"],
      [1, 17, 14, 6, "#80848c"], [17, 17, 14, 6, "#696d75"],
      [1, 25, 8, 6, "#757982"], [11, 25, 13, 6, "#666a72"], [26, 25, 5, 6, "#82868e"],
    ];
    for (const [x, y, w, h, col] of stones) {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
      c.fillStyle = "#9da1a8";
      c.fillRect(x, y, w, 1);
      c.fillStyle = "#52555c";
      c.fillRect(x, y + h - 1, w, 1);
    }
  }, { repeatX, repeatY });
}

// Warm glowing multi-pane wooden cabin window
function cabinWindowTexture() {
  return pixelTex(16, 16, (c) => {
    c.fillStyle = "#4d2e17";
    c.fillRect(0, 0, 16, 16);
    c.fillStyle = "#ffcb6b";
    c.fillRect(2, 2, 5, 5);
    c.fillRect(9, 2, 5, 5);
    c.fillRect(2, 9, 5, 5);
    c.fillRect(9, 9, 5, 5);
    c.fillStyle = "#ffe8a3";
    c.fillRect(3, 3, 2, 2);
    c.fillRect(10, 3, 2, 2);
    c.fillRect(3, 10, 2, 2);
    c.fillRect(10, 10, 2, 2);
  });
}

// Cozy woven pixel-art rug for the cabin floor
function wovenRugTexture() {
  return pixelTex(64, 48, (c, w, h) => {
    c.fillStyle = "#d9c29c";
    c.fillRect(0, 0, w, h);
    // Outer terracotta border
    c.fillStyle = "#9e4736";
    c.fillRect(2, 2, w - 4, h - 4);
    c.fillStyle = "#e3cfa9";
    c.fillRect(5, 5, w - 10, h - 10);
    // Inner teal-slate frame
    c.fillStyle = "#365968";
    c.fillRect(8, 8, w - 16, h - 16);
    c.fillStyle = "#c9864b";
    c.fillRect(11, 11, w - 22, h - 22);
    // Center pixel diamond motif
    c.fillStyle = "#ebd8b5";
    for (let i = 0; i < 8; i++) {
      c.fillRect(32 - i, 16 + i, i * 2, 1);
      c.fillRect(32 - i, 31 - i, i * 2, 1);
    }
    c.fillStyle = "#9e4736";
    c.fillRect(30, 22, 4, 4);
    // Subtle woven horizontal threads
    c.fillStyle = "rgba(40,20,10,0.12)";
    for (let y = 0; y < h; y += 2) c.fillRect(0, y, w, 1);
  });
}

// Animated pixel-art retro CRT TV screen (16-bit side-scrolling cozy game loop)
function createRetroTvScreen() {
  const cv = Object.assign(document.createElement("canvas"), { width: 32, height: 24 });
  const c = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;

  const drawFrame = (t) => {
    // Twilight purple-blue retro sky
    c.fillStyle = "#1d2247";
    c.fillRect(0, 0, 32, 14);
    c.fillStyle = "#39376e";
    c.fillRect(0, 9, 32, 6);
    // Scrolling stars & moon
    c.fillStyle = "#ffe89a";
    c.fillRect(25, 3, 3, 3);
    c.fillStyle = "#9fd8ff";
    const starShift = Math.floor(t * 2) % 32;
    c.fillRect((4 + starShift) % 32, 3, 1, 1);
    c.fillRect((14 + starShift) % 32, 6, 1, 1);
    c.fillRect((20 + starShift) % 32, 2, 1, 1);
    // Scrolling pixel hills & grass platform
    const scroll = Math.floor(t * 6) % 16;
    c.fillStyle = "#2f7a57";
    c.fillRect(0, 15, 32, 9);
    c.fillStyle = "#56b868";
    c.fillRect(0, 15, 32, 2);
    // Scrolling blocks / coins
    for (let x = -scroll; x < 36; x += 16) {
      c.fillStyle = "#d9923b";
      c.fillRect(x + 8, 10, 3, 3);
      c.fillStyle = "#ffdf6b";
      c.fillRect(x + 9, 11, 1, 1);
    }
    // Little bouncing pixel hero character
    const jump = Math.max(0, Math.round(Math.sin(t * 5) * 4));
    c.fillStyle = "#ff5b6b";
    c.fillRect(7, 12 - jump, 3, 3);
    c.fillStyle = "#ffe0b2";
    c.fillRect(7, 11 - jump, 3, 1);
    // Subtle CRT scanlines
    c.fillStyle = "rgba(0,0,0,0.18)";
    for (let y = 0; y < 24; y += 2) c.fillRect(0, y, 32, 1);
    tex.needsUpdate = true;
  };
  drawFrame(0);
  return { tex, drawFrame };
}

// Pixel-art monitor screen for the cabin PCs: a tiny "code editor" that scrolls.
// One shared texture feeds every monitor, so all screens show the same frame.
function createPcScreen() {
  const cv = Object.assign(document.createElement("canvas"), { width: 32, height: 24 });
  const c = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;

  const WINDOWS = [
    { x: 1, y: 2, w: 14, h: 9, bar: "#3d6ea5" },
    { x: 17, y: 2, w: 14, h: 9, bar: "#7a5ba6" },
    { x: 1, y: 13, w: 30, h: 9, bar: "#3d6ea5" },
  ];
  const CODE_COLORS = ["#7ee0a3", "#ffd479", "#8ecbff", "#ff9d9d", "#c9a7ff"];
  const drawFrame = (t) => {
    c.fillStyle = "#10161f";
    c.fillRect(0, 0, 32, 24);
    // taskbar
    c.fillStyle = "#1b2634";
    c.fillRect(0, 22, 32, 2);
    c.fillStyle = "#e8b34c";
    c.fillRect(1, 23, 1, 1);
    c.fillRect(3, 23, 1, 1);
    c.fillRect(5, 23, 1, 1);
    const scroll = Math.floor(t * 3);
    for (const win of WINDOWS) {
      c.fillStyle = "#0a0f16";
      c.fillRect(win.x, win.y, win.w, win.h);
      c.fillStyle = win.bar;
      c.fillRect(win.x, win.y, win.w, 2);
      c.fillStyle = "#dfe7ef";
      c.fillRect(win.x + 1, win.y + 1, 4, 1);
      // scrolling "code" lines
      for (let i = 0; i < 3; i++) {
        const ly = win.y + 4 + i * 2;
        if (ly + 1 >= win.y + win.h) continue;
        const shift = (scroll + i * 3) % 8;
        for (let s = 0; s < 4; s++) {
          const lx = win.x + 1 + ((s * 4 + shift) % (win.w - 6));
          const len = 2 + ((s + i + scroll) % 3);
          c.fillStyle = CODE_COLORS[(s + i + scroll) % CODE_COLORS.length];
          c.fillRect(lx, ly, len, 1);
        }
      }
    }
    // blinking cursor in the bottom window
    if (Math.floor(t * 2) % 2 === 0) {
      c.fillStyle = "#e8f0ff";
      c.fillRect(4, 20, 1, 2);
    }
    tex.needsUpdate = true;
  };
  drawFrame(0);
  return { tex, drawFrame };
}

// Cozy pixel-art fireplace flame sprite texture
function flameTexture() {
  return pixelTex(16, 16, (c) => {
    const px = (x, y, w, h, col) => ((c.fillStyle = col), c.fillRect(x, y, w, h));
    px(4, 11, 8, 4, "#d93b1c");
    px(3, 8, 10, 4, "#f05a22");
    px(5, 5, 6, 4, "#ff8c24");
    px(6, 2, 4, 4, "#ffae2b");
    px(7, 1, 2, 2, "#ffd954");
    px(6, 9, 4, 5, "#ffcf40");
    px(7, 11, 2, 3, "#fff4b0");
  }, { alpha: true });
}

// Cozy pixel-art framed lakeside sunset painting for the cabin wall
function paintingTexture() {
  return pixelTex(24, 16, (c) => {
    c.fillStyle = "#4a2c16";
    c.fillRect(0, 0, 24, 16);
    c.fillStyle = "#3c4b7a";
    c.fillRect(2, 2, 20, 6);
    c.fillStyle = "#d97a54";
    c.fillRect(2, 6, 20, 3);
    c.fillStyle = "#ffcf70";
    c.fillRect(10, 5, 4, 3);
    c.fillStyle = "#2d5a7b";
    c.fillRect(2, 9, 20, 5);
    c.fillStyle = "#ffcf70";
    c.fillRect(11, 10, 2, 1);
    c.fillRect(10, 12, 4, 1);
    c.fillStyle = "#1f3d28";
    c.fillRect(2, 7, 4, 3);
    c.fillRect(18, 7, 4, 3);
  });
}

function makeBox(own, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0, cast = true) {
  const geo = new THREE.BoxGeometry(w, h, d);
  own.push(geo);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  return mesh;
}

// ============================================================================
// 1. EXTERIOR: Rustic Wooden Lakeside Cabin (Cabana de Madeira do Lago)
// ============================================================================

export function createCabinExterior() {
  const group = new THREE.Group();
  group.name = "LakeCabinExterior";
  const own = [];
  const keep = (x) => (own.push(x), x);

  const wallTex = keep(woodPlankTexture({ base: "#9b6438", light: "#b57b4a", dark: "#734622", seam: "#472913", repeatX: 3, repeatY: 2 }));
  const porchTex = keep(woodPlankTexture({ base: "#a97446", light: "#c28c5a", dark: "#80532d", seam: "#523218", repeatX: 4, repeatY: 4 }));
  const barkTex = keep(barkLogTexture({ repeatX: 1, repeatY: 2 }));
  const roofTex = keep(roofShingleTexture({ repeatX: 5, repeatY: 3 }));
  const stoneTex = keep(stoneTexture({ repeatX: 1, repeatY: 3 }));
  const winTex = keep(cabinWindowTexture());

  const matWall = keep(new THREE.MeshLambertMaterial({ map: wallTex }));
  const matPorch = keep(new THREE.MeshLambertMaterial({ map: porchTex }));
  const matBark = keep(new THREE.MeshLambertMaterial({ map: barkTex }));
  const matRoof = keep(new THREE.MeshLambertMaterial({ map: roofTex }));
  const matStone = keep(new THREE.MeshLambertMaterial({ map: stoneTex }));
  const matDoor = keep(new THREE.MeshLambertMaterial({ color: "#5e361b", flatShading: true }));
  const matGold = keep(new THREE.MeshLambertMaterial({ color: "#f0c252", flatShading: true }));
  const matMat = keep(new THREE.MeshLambertMaterial({ color: "#9e4736", flatShading: true }));
  const matWin = keep(new THREE.MeshLambertMaterial({ map: winTex, emissiveMap: winTex, emissive: "#ffaa44", emissiveIntensity: 0.75 }));
  const matLanternGlow = keep(new THREE.MeshBasicMaterial({ color: "#ffd884" }));
  const matSmoke = keep(new THREE.MeshLambertMaterial({ color: "#dfe6f0", transparent: true, opacity: 0.55, flatShading: true }));

  const { w, d } = CABIN_EXTERIOR; // 11.6 x 9.2
  const deckY = 0.5;
  const wallH = 5.4;

  // ---- Elevated wooden porch & deck ----
  group.add(makeBox(own, w + 1.2, 0.5, d + 3.6, matPorch, 0, deckY / 2, 1.4));
  // Wooden support stilts under the deck
  for (const sx of [-5.8, 0, 5.8]) {
    for (const sz of [-4.1, 2.2, 7.2]) {
      group.add(makeBox(own, 0.55, 0.6, 0.55, matBark, sx, 0.15, sz));
    }
  }
  // Wooden front steps leading onto the porch
  group.add(makeBox(own, 3.6, 0.28, 0.9, matPorch, 0, 0.14, 7.95));
  group.add(makeBox(own, 3.2, 0.22, 0.75, matPorch, 0, 0.36, 7.35));

  // Porch railing (left & right of the central stair opening)
  for (const side of [-1, 1]) {
    group.add(makeBox(own, 4.1, 0.18, 0.22, matBark, side * 4.15, deckY + 1.45, 7.55));
    group.add(makeBox(own, 4.1, 0.14, 0.18, matPorch, side * 4.15, deckY + 0.75, 7.55));
    for (const px of [2.25, 3.4, 4.7, 6.0]) {
      group.add(makeBox(own, 0.2, 1.5, 0.2, matBark, side * px, deckY + 0.75, 7.55));
    }
    // Side porch railings
    group.add(makeBox(own, 0.22, 0.18, 3.2, matBark, side * 6.0, deckY + 1.45, 5.95));
    group.add(makeBox(own, 0.2, 1.5, 0.2, matBark, side * 6.0, deckY + 0.75, 5.95));
    // Tall porch roof columns (extend cleanly into the sloped roof overhang)
    const colH = wallH + 0.85;
    group.add(makeBox(own, 0.45, colH, 0.45, matBark, side * 5.95, deckY + colH / 2, 7.5));
  }

  // ---- Main wooden cabin body ----
  group.add(makeBox(own, w, wallH, d, matWall, 0, deckY + wallH / 2, -0.4));

  // Protruding notched corner logs (classic log cabin charm!)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      group.add(makeBox(own, 0.65, wallH + 0.15, 0.65, matBark, sx * (w / 2 + 0.05), deckY + wallH / 2, -0.4 + sz * (d / 2 + 0.05)));
      // Stacked log ends sticking slightly out
      for (let ly = 0.6; ly < wallH; ly += 0.95) {
        group.add(makeBox(own, 0.9, 0.42, 0.42, matBark, sx * (w / 2 + 0.35), deckY + ly, -0.4 + sz * (d / 2 - 0.25)));
      }
    }
  }

  // ---- Pitched wooden-shingle gable roof (covers cabin + extends over porch!) ----
  const roofBaseY = deckY + wallH;
  const ridgeH = 3.8;
  const halfSpan = w / 2 + 1.3;
  const slopeLen = Math.hypot(halfSpan, ridgeH);
  const slopeAngle = Math.atan2(ridgeH, halfSpan);
  const roofDepth = d + 4.8; // overhangs porch & back

  // Left & right roof slopes
  group.add(makeBox(own, slopeLen, 0.38, roofDepth, matRoof, -halfSpan / 2, roofBaseY + ridgeH / 2 + 0.1, 1.35, 0, 0, slopeAngle));
  group.add(makeBox(own, slopeLen, 0.38, roofDepth, matRoof, halfSpan / 2, roofBaseY + ridgeH / 2 + 0.1, 1.35, 0, 0, -slopeAngle));
  // Heavy timber ridge beam along the peak
  group.add(makeBox(own, 0.55, 0.55, roofDepth + 0.4, matBark, 0, roofBaseY + ridgeH + 0.15, 1.35));

  // Front & back triangular wooden gables (extruded cleanly via ShapeGeometry)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-w / 2, 0);
  gableShape.lineTo(w / 2, 0);
  gableShape.lineTo(0, ridgeH);
  gableShape.closePath();
  const gableGeo = keep(new THREE.ShapeGeometry(gableShape));
  // Scale UVs so planks match wall scale
  const guv = gableGeo.attributes.uv;
  for (let i = 0; i < guv.count; i++) guv.setXY(i, guv.getX(i) / 4, guv.getY(i) / 4);
  for (const gz of [4.22, -5.02]) {
    const gMesh = new THREE.Mesh(gableGeo, matWall);
    gMesh.position.set(0, roofBaseY, gz);
    if (gz < 0) gMesh.rotation.y = Math.PI;
    gMesh.castShadow = gMesh.receiveShadow = true;
    group.add(gMesh);
  }
  // Small glowing attic loft window on the front gable
  group.add(makeBox(own, 1.5, 1.5, 0.25, matBark, 0, roofBaseY + 1.55, 4.25));
  group.add(makeBox(own, 1.15, 1.15, 0.3, matWin, 0, roofBaseY + 1.55, 4.28, 0, 0, 0, false));

  // ---- Front wooden door + welcome mat + windows ----
  const frontZ = 4.22;
  group.add(makeBox(own, 2.55, 3.85, 0.3, matBark, 0, deckY + 1.92, frontZ));
  group.add(makeBox(own, 2.1, 3.55, 0.34, matDoor, 0, deckY + 1.82, frontZ + 0.04));
  // Door cross-brace & golden doorknob
  group.add(makeBox(own, 1.9, 0.22, 0.38, matBark, 0, deckY + 2.55, frontZ + 0.05));
  group.add(makeBox(own, 1.9, 0.22, 0.38, matBark, 0, deckY + 1.05, frontZ + 0.05));
  group.add(makeBox(own, 0.2, 0.2, 0.24, matGold, 0.68, deckY + 1.8, frontZ + 0.22));
  // Welcome mat on porch
  group.add(makeBox(own, 2.4, 0.08, 1.3, matMat, 0, deckY + 0.04, frontZ + 1.15, 0, 0, 0, false));

  // Front windows (left & right of door) + side windows
  for (const wx of [-3.5, 3.5]) {
    group.add(makeBox(own, 2.2, 2.1, 0.28, matBark, wx, deckY + 2.65, frontZ));
    group.add(makeBox(own, 1.85, 1.75, 0.32, matWin, wx, deckY + 2.65, frontZ + 0.03, 0, 0, 0, false));
    group.add(makeBox(own, 2.4, 0.22, 0.45, matBark, wx, deckY + 1.55, frontZ + 0.1));
  }
  for (const side of [-1, 1]) {
    const sx = side * (w / 2 + 0.03);
    group.add(makeBox(own, 0.28, 2.1, 2.4, matBark, sx, deckY + 2.65, 1.1));
    group.add(makeBox(own, 0.32, 1.75, 2.05, matWin, sx + side * 0.03, deckY + 2.65, 1.1, 0, 0, 0, false));
  }

  // ---- Hanging warm porch lantern ----
  const lantern = new THREE.Group();
  lantern.position.set(1.9, roofBaseY - 0.1, 5.9);
  lantern.add(makeBox(own, 0.1, 0.7, 0.1, matBark, 0, -0.35, 0));
  lantern.add(makeBox(own, 0.55, 0.15, 0.55, matBark, 0, -0.72, 0));
  lantern.add(makeBox(own, 0.42, 0.55, 0.42, matLanternGlow, 0, -1.02, 0, 0, 0, 0, false));
  lantern.add(makeBox(own, 0.52, 0.12, 0.52, matBark, 0, -1.32, 0));
  const porchLight = new THREE.PointLight("#ffad54", 12, 16, 1.6);
  porchLight.position.set(0, -1.05, 0);
  lantern.add(porchLight);
  group.add(lantern);

  // ---- Rustic cobblestone chimney on the left side + rising smoke puffs ----
  const chimX = -(w / 2 + 0.45);
  const chimZ = -2.0;
  group.add(makeBox(own, 2.0, 4.0, 2.4, matStone, chimX, 2.0, chimZ));
  group.add(makeBox(own, 1.45, 7.2, 1.7, matStone, chimX + 0.1, 7.1, chimZ));
  group.add(makeBox(own, 1.8, 0.35, 2.05, matStone, chimX + 0.1, 10.75, chimZ));

  const smokePuffs = [];
  const puffGeo = keep(new THREE.IcosahedronGeometry(0.42, 0));
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(puffGeo, matSmoke);
    puff.userData.phase = i / 6;
    group.add(puff);
    smokePuffs.push(puff);
  }

  // ---- Stacked firewood logs under the right side eave ----
  const logGeo = keep(new THREE.CylinderGeometry(0.24, 0.24, 1.8, 6).rotateX(Math.PI / 2));
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4 - row; col++) {
      const log = new THREE.Mesh(logGeo, matBark);
      log.position.set(w / 2 + 0.65 + col * 0.46 + row * 0.23, 0.26 + row * 0.4, -2.5);
      log.castShadow = log.receiveShadow = true;
      group.add(log);
    }
  }

  return {
    group,
    update(t, night = 0.7) {
      matWin.emissiveIntensity = 0.25 + night * 0.85;
      porchLight.intensity = 3 + night * 14 + Math.sin(t * 5.2) * 0.8;
      lantern.rotation.z = Math.sin(t * 1.4) * 0.04;
      for (const puff of smokePuffs) {
        const p = (t * 0.22 + puff.userData.phase) % 1;
        puff.position.set(
          chimX + 0.1 + Math.sin(t * 1.1 + puff.userData.phase * 6) * (0.2 + p * 0.8),
          11.1 + p * 4.2,
          chimZ + p * 0.7,
        );
        const s = 0.55 + p * 1.25;
        puff.scale.setScalar(s);
      }
    },
    dispose() {
      group.removeFromParent();
      own.forEach((x) => x.dispose?.());
    },
  };
}

// ============================================================================
// 2. INTERIOR: Cozy Wooden Cabin Room (Sofas + Fireplace + Retro TV & Console)
// ============================================================================

export function createCabinInterior() {
  const group = new THREE.Group();
  group.name = "LakeCabinInterior";
  const own = [];
  const keep = (x) => (own.push(x), x);

  const { w, d, wallH } = CABIN_INTERIOR; // 22 x 17, wallH 8.6

  const floorTex = keep(woodPlankTexture({ base: "#9f6c40", light: "#b98454", dark: "#7a4d28", seam: "#4f2e15", plankH: 8, repeatX: 7, repeatY: 6 }));
  const wallTex = keep(woodPlankTexture({ base: "#8b5832", light: "#a66d42", dark: "#663d1e", seam: "#3e220e", plankH: 8, repeatX: 6, repeatY: 3 }));
  const barkTex = keep(barkLogTexture({ repeatX: 1, repeatY: 3 }));
  const stoneTex = keep(stoneTexture({ repeatX: 2, repeatY: 3 }));
  const rugTex = keep(wovenRugTexture());
  const flameTex = keep(flameTexture());
  const paintTex = keep(paintingTexture());
  const tvScreen = createRetroTvScreen();
  keep(tvScreen.tex);

  const matFloor = keep(new THREE.MeshLambertMaterial({ map: floorTex }));
  const matWall = keep(new THREE.MeshLambertMaterial({ map: wallTex }));
  const matBark = keep(new THREE.MeshLambertMaterial({ map: barkTex }));
  const matStone = keep(new THREE.MeshLambertMaterial({ map: stoneTex }));
  const matRug = keep(new THREE.MeshLambertMaterial({ map: rugTex }));
  const matPaint = keep(new THREE.MeshLambertMaterial({ map: paintTex }));

  // Furniture & prop materials
  const matSofaWood = keep(new THREE.MeshLambertMaterial({ map: barkTex }));
  const matSofaCloth = keep(new THREE.MeshLambertMaterial({ color: "#3d6b57", flatShading: true })); // cozy pine green
  const matSofaCloth2 = keep(new THREE.MeshLambertMaterial({ color: "#a8543d", flatShading: true })); // warm terracotta loveseat
  const matPillowGold = keep(new THREE.MeshLambertMaterial({ color: "#e6b34c", flatShading: true }));
  const matPillowCream = keep(new THREE.MeshLambertMaterial({ color: "#ebd8b5", flatShading: true }));
  const matPillowRust = keep(new THREE.MeshLambertMaterial({ color: "#c45b42", flatShading: true }));
  const matPillowTeal = keep(new THREE.MeshLambertMaterial({ color: "#4e8094", flatShading: true }));
  const matDark = keep(new THREE.MeshLambertMaterial({ color: "#2b2c34", flatShading: true }));
  const matMidGray = keep(new THREE.MeshLambertMaterial({ color: "#494c57", flatShading: true }));
  const matConsole = keep(new THREE.MeshLambertMaterial({ color: "#d5d3dc", flatShading: true }));
  const matPurple = keep(new THREE.MeshLambertMaterial({ color: "#6c52b5", flatShading: true }));
  const matRed = keep(new THREE.MeshLambertMaterial({ color: "#d94343", flatShading: true }));
  const matBlue = keep(new THREE.MeshLambertMaterial({ color: "#3f7ad9", flatShading: true }));
  const matGreen = keep(new THREE.MeshLambertMaterial({ color: "#4aa65b", flatShading: true }));
  const matYellow = keep(new THREE.MeshLambertMaterial({ color: "#e8be3f", flatShading: true }));
  const matCharcoal = keep(new THREE.MeshLambertMaterial({ color: "#231a16", flatShading: true }));
  const matEmber = keep(new THREE.MeshBasicMaterial({ color: "#ff5c1a" }));
  const matFlame = keep(new THREE.MeshBasicMaterial({ map: flameTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide }));
  const matSpark = keep(new THREE.MeshBasicMaterial({ color: "#ffdd66" }));
  const matTvScreen = keep(new THREE.MeshBasicMaterial({ map: tvScreen.tex }));
  const matSky = keep(new THREE.MeshBasicMaterial({ color: "#1d2c54" }));
  const matDoorMat = keep(new THREE.MeshLambertMaterial({ color: "#8c3d2e", flatShading: true }));

  // ---- Wooden floor & warm room walls (south wall open for clear isometric camera!) ----
  group.add(makeBox(own, w, 0.5, d, matFloor, 0, -0.25, 0, 0, 0, 0, false));
  // North (back) wall
  group.add(makeBox(own, w + 0.8, wallH, 0.6, matWall, 0, wallH / 2, -d / 2 - 0.1));
  // West (left) wall
  group.add(makeBox(own, 0.6, wallH, d + 0.6, matWall, -w / 2 - 0.1, wallH / 2, 0));
  // East (right) wall
  group.add(makeBox(own, 0.6, wallH, d + 0.6, matWall, w / 2 + 0.1, wallH / 2, 0));

  // Timber baseboards, corner columns, and overhead rafters
  group.add(makeBox(own, w, 0.45, 0.25, matBark, 0, 0.22, -d / 2 + 0.22));
  group.add(makeBox(own, 0.25, 0.45, d, matBark, -w / 2 + 0.22, 0.22, 0));
  group.add(makeBox(own, 0.25, 0.45, d, matBark, w / 2 - 0.22, 0.22, 0));
  for (const [cx, cz] of [[-w / 2 + 0.15, -d / 2 + 0.15], [w / 2 - 0.15, -d / 2 + 0.15], [-w / 2 + 0.15, d / 2 - 0.15], [w / 2 - 0.15, d / 2 - 0.15]]) {
    group.add(makeBox(own, 0.7, wallH + 0.2, 0.7, matBark, cx, wallH / 2, cz));
  }
  // Decorative top timber trim along walls
  group.add(makeBox(own, w + 0.4, 0.45, 0.5, matBark, 0, wallH - 0.15, -d / 2 + 0.15));
  group.add(makeBox(own, 0.5, 0.45, d + 0.4, matBark, -w / 2 + 0.15, wallH - 0.15, 0));
  group.add(makeBox(own, 0.5, 0.45, d + 0.4, matBark, w / 2 - 0.15, wallH - 0.15, 0));

  // Wide lakeside window on the back-left wall (-4.4, 4.6, -d/2)
  const winX = -4.2;
  const winZ = -d / 2 + 0.22;
  group.add(makeBox(own, 5.2, 3.1, 0.3, matBark, winX, 4.8, winZ));
  group.add(makeBox(own, 4.6, 2.5, 0.34, matSky, winX, 4.8, winZ + 0.03, 0, 0, 0, false));
  // Window muntins (cross bars) & wooden sill
  group.add(makeBox(own, 0.18, 2.6, 0.4, matBark, winX, 4.8, winZ + 0.06));
  group.add(makeBox(own, 4.7, 0.18, 0.4, matBark, winX, 4.8, winZ + 0.06));
  group.add(makeBox(own, 5.5, 0.24, 0.65, matBark, winX, 3.2, winZ + 0.18));

  // Wooden wall shelf & pixel-art painting on the east wall
  const eastX = w / 2 - 0.28;
  group.add(makeBox(own, 0.22, 2.3, 3.4, matPaint, eastX, 5.1, -1.2));
  group.add(makeBox(own, 0.9, 0.22, 4.2, matBark, eastX - 0.35, 4.7, 3.5));
  // Little books on the shelf
  group.add(makeBox(own, 0.5, 0.85, 0.25, matRed, eastX - 0.35, 5.24, 2.3));
  group.add(makeBox(own, 0.5, 0.72, 0.22, matBlue, eastX - 0.35, 5.17, 2.6));
  group.add(makeBox(own, 0.5, 0.8, 0.24, matYellow, eastX - 0.35, 5.21, 2.9));
  // Tiny potted plant on shelf
  group.add(makeBox(own, 0.48, 0.45, 0.48, matPillowRust, eastX - 0.35, 5.04, 4.4));
  group.add(makeBox(own, 0.68, 0.55, 0.68, matGreen, eastX - 0.35, 5.5, 4.4));

  // Cozy central woven rug (spans hearth, coffee table, sofas, and floor console)
  group.add(makeBox(own, 11.4, 0.06, 8.6, matRug, 0.6, 0.03, -0.4, 0, 0, 0, false));

  // South exit doorway mat
  group.add(makeBox(own, 3.2, 0.07, 1.5, matDoorMat, 0, 0.035, 9.3, 0, 0, 0, false));

  // Corner indoor potted tree (north-west corner)
  group.add(makeBox(own, 1.25, 1.15, 1.25, matPillowRust, -8.5, 0.58, -6.2));
  group.add(makeBox(own, 0.34, 1.9, 0.34, matBark, -8.5, 1.9, -6.2));
  group.add(makeBox(own, 1.8, 1.4, 1.8, matGreen, -8.5, 3.2, -6.2));
  group.add(makeBox(own, 1.2, 1.0, 1.2, matSofaCloth, -8.5, 4.1, -6.2));

  // ---- FOGUEIRA / LAREIRA RÚSTICA (West wall, x = -8.6, z = -2.0) ----
  const hearth = new THREE.Group();
  hearth.position.set(-8.6, 0, -2.0);
  // Raised cobblestone hearth pad
  hearth.add(makeBox(own, 3.2, 0.42, 4.8, matStone, 0, 0.21, 0));
  // Stone firebox sides, back, and chimney breast up to the ceiling
  hearth.add(makeBox(own, 1.9, 3.3, 0.9, matStone, -0.5, 1.85, -1.75));
  hearth.add(makeBox(own, 1.9, 3.3, 0.9, matStone, -0.5, 1.85, 1.75));
  hearth.add(makeBox(own, 0.9, 3.5, 3.2, matStone, -1.15, 1.95, 0));
  hearth.add(makeBox(own, 2.0, 5.2, 3.8, matStone, -0.55, 6.0, 0));
  // Heavy wooden mantel shelf over the fireplace
  hearth.add(makeBox(own, 2.35, 0.38, 4.7, matBark, -0.32, 3.6, 0));
  // Tiny warm candles on the mantel
  hearth.add(makeBox(own, 0.24, 0.55, 0.24, matPillowCream, 0.4, 4.06, -1.4));
  hearth.add(makeBox(own, 0.24, 0.38, 0.24, matPillowCream, 0.45, 3.98, -1.0));
  hearth.add(makeBox(own, 0.24, 0.48, 0.24, matPillowCream, 0.4, 4.03, 1.3));
  // Glowing charcoal bed + crossed firewood logs
  hearth.add(makeBox(own, 1.2, 0.22, 2.0, matCharcoal, 0.05, 0.52, 0));
  hearth.add(makeBox(own, 0.95, 0.16, 1.55, matEmber, 0.15, 0.58, 0, 0, 0, 0, false));
  const fLogGeo = keep(new THREE.CylinderGeometry(0.22, 0.24, 1.9, 6));
  const log1 = new THREE.Mesh(fLogGeo, matBark);
  log1.position.set(0.2, 0.85, 0);
  log1.rotation.set(0.75, 0.3, 0.2);
  const log2 = new THREE.Mesh(fLogGeo, matBark);
  log2.position.set(0.15, 0.85, 0.1);
  log2.rotation.set(-0.78, -0.25, -0.18);
  hearth.add(log1, log2);

  // Layered animated pixel-art flames
  const flames = [];
  const flameGeo = keep(new THREE.PlaneGeometry(1.65, 1.85));
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(flameGeo, matFlame);
    f.position.set(0.22 + (i - 1) * 0.12, 1.55, (i - 1) * 0.45);
    f.rotation.y = Math.PI / 2 + (i - 1) * 0.45;
    f.userData.phase = i * 2.1;
    hearth.add(f);
    flames.push(f);
  }
  // Rising glowing ember sparks
  const sparks = [];
  const sparkGeo = keep(new THREE.BoxGeometry(0.14, 0.14, 0.14));
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(sparkGeo, matSpark);
    sp.userData.phase = i / 8;
    sp.userData.zOff = ((i * 7) % 10 - 5) * 0.14;
    hearth.add(sp);
    sparks.push(sp);
  }
  // Warm flickering fireplace light!
  const fireLight = new THREE.PointLight("#ff8533", 28, 26, 1.4);
  fireLight.position.set(1.2, 1.9, 0);
  hearth.add(fireLight);
  group.add(hearth);

  // Firewood stack beside the hearth
  const stackGeo = keep(new THREE.CylinderGeometry(0.22, 0.22, 1.6, 6).rotateZ(Math.PI / 2));
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3 - (row === 2 ? 1 : 0); col++) {
      const l = new THREE.Mesh(stackGeo, matBark);
      l.position.set(-9.0, 0.22 + row * 0.38, 1.5 + col * 0.46 + (row === 2 ? 0.23 : 0));
      l.castShadow = l.receiveShadow = true;
      group.add(l);
    }
  }

  // ---- SOFÁS DE MADEIRA + ALMOFADAS ----
  function buildSofa({ width, clothMat, pillows }) {
    const s = new THREE.Group();
    const depth = 2.25;
    const seatY = 1.15;
    // Sturdy wooden legs & base frame
    for (const lx of [-width / 2 + 0.3, width / 2 - 0.3]) {
      for (const lz of [-depth / 2 + 0.25, depth / 2 - 0.25]) {
        s.add(makeBox(own, 0.32, 0.65, 0.32, matSofaWood, lx, 0.32, lz));
      }
    }
    s.add(makeBox(own, width, 0.35, depth, matSofaWood, 0, 0.72, 0));
    // Wooden side armrests with upholstered tops
    for (const side of [-1, 1]) {
      s.add(makeBox(own, 0.45, 1.35, depth, matSofaWood, side * (width / 2 - 0.22), 1.35, 0));
      s.add(makeBox(own, 0.52, 0.26, depth + 0.08, clothMat, side * (width / 2 - 0.22), 2.08, 0));
    }
    // Plush seat cushions (divided cleanly into segments)
    const innerW = width - 0.98;
    const segs = width > 5.5 ? 3 : 2;
    const segW = innerW / segs - 0.08;
    for (let i = 0; i < segs; i++) {
      const sx = -innerW / 2 + (i + 0.5) * (innerW / segs);
      s.add(makeBox(own, segW, 0.55, depth - 0.35, clothMat, sx, seatY, 0.1));
      // Backrest cushion (slightly angled)
      s.add(makeBox(own, segW, 1.45, 0.55, clothMat, sx, seatY + 0.9, -depth / 2 + 0.42, -0.14, 0, 0));
    }
    // Wooden back rail
    s.add(makeBox(own, width, 1.55, 0.26, matSofaWood, 0, seatY + 0.75, -depth / 2 + 0.12));
    // Decorative pillows
    for (const [px, py, pz, ry, rz, pMat] of pillows) {
      s.add(makeBox(own, 0.85, 0.75, 0.36, pMat, px, py, pz, -0.18, ry, rz));
    }
    return s;
  }

  // Main 3-seater sofa (facing UP toward the TV & floor console!)
  const sofaMain = buildSofa({
    width: 6.8,
    clothMat: matSofaCloth,
    pillows: [
      [-2.35, 1.78, -0.42, 0.32, 0.12, matPillowGold],
      [2.35, 1.78, -0.42, -0.35, -0.1, matPillowCream],
      [0.2, 1.72, -0.46, 0.08, 0.04, matPillowRust],
    ],
  });
  sofaMain.position.set(2.6, 0, 3.1);
  sofaMain.rotation.y = Math.PI; // back toward south, seat facing north (-Z) toward TV!
  group.add(sofaMain);

  // Side 2-seater loveseat (along east wall, facing LEFT toward hearth & rug!)
  const sofaSide = buildSofa({
    width: 5.0,
    clothMat: matSofaCloth2,
    pillows: [
      [-1.55, 1.76, -0.42, 0.28, 0.1, matPillowCream],
      [1.5, 1.76, -0.42, -0.3, -0.08, matPillowTeal],
    ],
  });
  sofaSide.position.set(8.1, 0, -1.2);
  sofaSide.rotation.y = -Math.PI / 2; // seat facing west (-X) toward the hearth!
  group.add(sofaSide);

  // Low rustic wooden coffee table with two mugs & an open book
  const table = new THREE.Group();
  table.position.set(-2.4, 0, -1.6);
  table.add(makeBox(own, 3.1, 0.22, 1.9, matFloor, 0, 1.05, 0));
  for (const lx of [-1.25, 1.25]) {
    for (const lz of [-0.7, 0.7]) table.add(makeBox(own, 0.24, 1.0, 0.24, matBark, lx, 0.5, lz));
  }
  // Coffee mugs & book on the table
  table.add(makeBox(own, 0.34, 0.38, 0.34, matPillowCream, -0.85, 1.35, 0.25));
  table.add(makeBox(own, 0.34, 0.38, 0.34, matPillowGold, -0.35, 1.35, -0.35));
  table.add(makeBox(own, 0.85, 0.14, 0.65, matBlue, 0.65, 1.23, 0.1, 0, 0.22, 0));
  table.add(makeBox(own, 0.78, 0.12, 0.58, matPillowCream, 0.65, 1.26, 0.1, 0, 0.22, 0));
  group.add(table);

  // ---- TV RETRÔ CRT + RACK DE MADEIRA (North wall, x = 2.8, z = -6.3) ----
  const tvArea = new THREE.Group();
  tvArea.position.set(2.8, 0, -6.3);
  // Low wooden media rack
  tvArea.add(makeBox(own, 5.2, 0.24, 2.2, matFloor, 0, 1.42, 0));
  tvArea.add(makeBox(own, 4.9, 0.18, 1.95, matFloor, 0, 0.55, 0));
  for (const lx of [-2.35, 2.35]) {
    for (const lz of [-0.9, 0.9]) tvArea.add(makeBox(own, 0.26, 1.35, 0.26, matBark, lx, 0.68, lz));
  }
  // VHS tapes / books tucked on the lower rack shelf
  tvArea.add(makeBox(own, 0.9, 0.24, 0.7, matRed, -1.4, 0.76, 0.2, 0, 0.1, 0));
  tvArea.add(makeBox(own, 0.9, 0.24, 0.7, matBlue, -1.35, 1.0, 0.15, 0, -0.05, 0));
  tvArea.add(makeBox(own, 0.9, 0.24, 0.7, matGreen, 1.45, 0.76, 0.1, 0, -0.15, 0));

  // Classic chunky retro CRT Television
  tvArea.add(makeBox(own, 3.3, 2.6, 2.1, matDark, 0, 2.84, -0.05));
  tvArea.add(makeBox(own, 2.4, 1.85, 0.8, matMidGray, 0, 2.82, -1.15)); // CRT tube bulge at back
  // Front bezel & glowing animated pixel screen
  tvArea.add(makeBox(own, 3.4, 2.7, 0.18, matMidGray, 0, 2.84, 0.96));
  const screenMesh = new THREE.Mesh(keep(new THREE.PlaneGeometry(2.35, 1.85)), matTvScreen);
  screenMesh.position.set(-0.28, 2.9, 1.08);
  tvArea.add(screenMesh);
  // Retro channel dials & speaker grille on right side of TV front
  tvArea.add(makeBox(own, 0.42, 0.42, 0.16, matDark, 1.28, 3.45, 1.06));
  tvArea.add(makeBox(own, 0.42, 0.42, 0.16, matDark, 1.28, 2.85, 1.06));
  tvArea.add(makeBox(own, 0.48, 0.65, 0.12, matCharcoal, 1.28, 2.1, 1.05));
  // Rabbit-ear V antennas on top of the TV!
  tvArea.add(makeBox(own, 0.65, 0.2, 0.55, matMidGray, 0, 4.24, 0));
  tvArea.add(makeBox(own, 0.08, 1.45, 0.08, matConsole, -0.45, 4.85, 0, 0, 0, 0.45));
  tvArea.add(makeBox(own, 0.08, 1.45, 0.08, matConsole, 0.45, 4.85, 0, 0, 0, -0.45));

  // Soft retro screen glow light on the floor & console
  const tvLight = new THREE.PointLight("#7ca8ff", 9, 13, 1.6);
  tvLight.position.set(0, 2.8, 2.1);
  tvArea.add(tvLight);
  group.add(tvArea);

  // ---- CONSOLE DE VIDEOGAME NO CHÃO + 2 CONTROLES + CARTUCHOS (x = 2.8, z = -3.5) ----
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(2.8, 0.06, -3.5);
  // Retro 16-bit console body (SNES-inspired pixel silhouette)
  consoleGroup.add(makeBox(own, 1.85, 0.42, 1.45, matConsole, 0, 0.21, 0));
  consoleGroup.add(makeBox(own, 1.55, 0.14, 1.15, matMidGray, 0, 0.45, -0.05));
  // Purple power/reset switches & glowing red power LED
  consoleGroup.add(makeBox(own, 0.26, 0.14, 0.34, matPurple, -0.48, 0.5, 0.32));
  consoleGroup.add(makeBox(own, 0.26, 0.14, 0.34, matPurple, 0.48, 0.5, 0.32));
  consoleGroup.add(makeBox(own, 0.12, 0.1, 0.12, matRed, -0.74, 0.44, 0.55, 0, 0, 0, false));
  // Game cartridge plugged vertically into the slot!
  consoleGroup.add(makeBox(own, 0.95, 0.55, 0.22, matMidGray, 0, 0.72, -0.22));
  consoleGroup.add(makeBox(own, 0.72, 0.34, 0.24, matYellow, 0, 0.76, -0.22));
  // AV cable running back from console to the TV rack
  consoleGroup.add(makeBox(own, 0.09, 0.07, 1.9, matDark, 0.18, 0.05, -1.65));

  // Two retro gamepads resting on the rug/floor with cords to the console!
  function buildController(x, z, rotY) {
    const pad = new THREE.Group();
    pad.position.set(x, 0.08, z);
    pad.rotation.y = rotY;
    pad.add(makeBox(own, 0.88, 0.14, 0.46, matConsole, 0, 0, 0));
    pad.add(makeBox(own, 0.24, 0.06, 0.08, matDark, -0.24, 0.08, 0));
    pad.add(makeBox(own, 0.08, 0.06, 0.24, matDark, -0.24, 0.08, 0));
    pad.add(makeBox(own, 0.1, 0.06, 0.1, matPurple, 0.28, 0.08, -0.07));
    pad.add(makeBox(own, 0.1, 0.06, 0.1, matRed, 0.18, 0.08, 0.07));
    pad.add(makeBox(own, 0.1, 0.06, 0.1, matBlue, 0.34, 0.08, 0.04));
    return pad;
  }
  consoleGroup.add(buildController(-1.25, 1.35, 0.28));
  consoleGroup.add(buildController(1.25, 1.4, -0.34));
  // Controller cords curving from front ports to each gamepad
  consoleGroup.add(makeBox(own, 0.07, 0.05, 0.75, matDark, -0.45, 0.04, 1.05, 0, -0.35, 0));
  consoleGroup.add(makeBox(own, 0.07, 0.05, 0.75, matDark, -0.9, 0.04, 1.25, 0, -0.8, 0));
  consoleGroup.add(makeBox(own, 0.07, 0.05, 0.75, matDark, 0.45, 0.04, 1.05, 0, 0.35, 0));
  consoleGroup.add(makeBox(own, 0.07, 0.05, 0.75, matDark, 0.9, 0.04, 1.28, 0, 0.78, 0));

  // Stack of colorful game cartridge boxes on the floor next to the console
  consoleGroup.add(makeBox(own, 0.75, 0.18, 0.95, matRed, -1.65, 0.09, -0.25, 0, 0.18, 0));
  consoleGroup.add(makeBox(own, 0.75, 0.18, 0.95, matBlue, -1.6, 0.27, -0.2, 0, -0.1, 0));
  consoleGroup.add(makeBox(own, 0.75, 0.18, 0.95, matGreen, -1.62, 0.45, -0.22, 0, 0.25, 0));

  group.add(consoleGroup);

  // Two plush floor cushions right behind the controllers (sit spots for gaming on the floor!)
  group.add(makeBox(own, 1.6, 0.36, 1.45, matPillowGold, 1.5, 0.21, -0.6, 0, 0.12, 0));
  group.add(makeBox(own, 1.6, 0.36, 1.45, matPillowTeal, 4.1, 0.21, -0.6, 0, -0.15, 0));

  // ---- PC DESKS in the south wing (the cabin's LAN corner) ----
  // One station per layout seat, built in a canonical pose (monitor on the -z
  // edge, chair on +z) and rotated so the chair lands exactly on the seat
  // spot: desks, monitors and collision boxes can never drift apart.
  const pcSeats = CABIN_INTERIOR.seats.filter((s) => s.id.startsWith("pc-"));
  let pcScreen = null;
  if (pcSeats.length) {
    pcScreen = createPcScreen();
    keep(pcScreen.tex);
    const matPcScreen = keep(new THREE.MeshBasicMaterial({ map: pcScreen.tex }));
    const DESK_TOP = 0.78;
    const CHAIR_D = 1.05; // chair -> desk center, along the facing direction
    // local +z runs from the desk to the chair; FACE turns it toward seat.dir
    const FACE = { up: 0, down: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 };
    // desk center offset from the seat, per facing direction
    const BACK = { up: [0, -CHAIR_D], down: [0, CHAIR_D], left: [-CHAIR_D, 0], right: [CHAIR_D, 0] };

    for (const [i, s] of pcSeats.entries()) {
      const station = new THREE.Group();
      const ry = FACE[s.dir] ?? 0;
      const [bx, bz] = BACK[s.dir] ?? BACK.up;
      station.position.set(s.x + bx, 0, s.z + bz);
      station.rotation.y = ry;
      const chairMat = i % 2 ? matSofaCloth2 : matSofaCloth;
      const DESK_W = 1.7; // along the wall
      const DESK_D = 0.95;

      // Plank top on trestle legs + cable channel along the front edge
      station.add(makeBox(own, DESK_W, 0.16, DESK_D, matFloor, 0, DESK_TOP, 0));
      for (const lx of [-DESK_W / 2 + 0.25, -DESK_W * 0.18, DESK_W * 0.18, DESK_W / 2 - 0.25]) {
        station.add(makeBox(own, 0.22, DESK_TOP - 0.08, DESK_D - 0.1, matBark, lx, (DESK_TOP - 0.08) / 2, 0));
      }
      station.add(makeBox(own, DESK_W - 0.6, 0.12, 0.16, matDark, 0, DESK_TOP - 0.14, DESK_D / 2 - 0.06));

      // Monitor on the wall edge: foot, chunky bezel, glowing code screen
      station.add(makeBox(own, 0.5, 0.1, 0.3, matDark, 0, DESK_TOP + 0.11, -DESK_D / 2 + 0.18));
      station.add(makeBox(own, 1.02, 0.68, 0.14, matMidGray, 0, DESK_TOP + 0.52, -DESK_D / 2 + 0.12));
      const screen = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.88, 0.54)), matPcScreen);
      screen.position.set(0, DESK_TOP + 0.53, -DESK_D / 2 + 0.195);
      station.add(screen);
      // Keyboard & mouse on the desk front edge
      station.add(makeBox(own, 0.62, 0.06, 0.24, matDark, 0, DESK_TOP + 0.11, 0.18));
      station.add(makeBox(own, 0.2, 0.05, 0.16, matMidGray, 0.48, DESK_TOP + 0.1, 0.18));

      // Office chair with wheels on the seat spot, facing the monitor
      station.add(makeBox(own, 0.74, 0.14, 0.72, chairMat, 0, 0.5, CHAIR_D));
      station.add(makeBox(own, 0.74, 0.85, 0.14, chairMat, 0, 0.95, CHAIR_D + 0.34));
      station.add(makeBox(own, 0.5, 0.08, 0.5, matDark, 0, 0.42, CHAIR_D));
      for (const [wx, wz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) {
        station.add(makeBox(own, 0.16, 0.14, 0.16, matCharcoal, wx, 0.07, CHAIR_D + wz));
      }

      // PC tower under the desk at the station's east end, with a power LED
      station.add(makeBox(own, 0.55, 0.95, 0.95, matMidGray, DESK_W / 2 - 0.45, 0.55, 0.05));
      station.add(makeBox(own, 0.57, 0.16, 0.4, matDark, DESK_W / 2 - 0.45, 0.82, 0.28));
      station.add(makeBox(own, 0.06, 0.06, 0.06, matGreen, DESK_W / 2 - 0.72, 0.6, 0.4, 0, 0, 0, false));

      group.add(station);
    }
  }

  // Warm ambient ceiling lamp glow + subtle right-side fill so both sofas read warmly at night
  const roomLight = new THREE.PointLight("#ffd6a3", 15, 36, 1.15);
  roomLight.position.set(2.2, 7.4, 1.8);
  group.add(roomLight);

  let lastTvTick = -1;
  let lastPcTick = -1;
  return {
    group,
    update(t, night = 0.7) {
      // Flickering hearth flames & warm light
      const flicker = Math.sin(t * 11) * 2.2 + Math.sin(t * 19.3) * 1.4;
      fireLight.intensity = 25 + night * 8 + flicker;
      for (const f of flames) {
        const ph = t * 8.5 + f.userData.phase;
        f.scale.set(0.92 + Math.sin(ph) * 0.14, 0.9 + Math.cos(ph * 1.3) * 0.18, 1);
      }
      for (const sp of sparks) {
        const p = (t * 0.65 + sp.userData.phase) % 1;
        sp.position.set(
          0.25 + Math.sin(t * 5 + sp.userData.phase * 12) * 0.18,
          1.2 + p * 2.1,
          sp.userData.zOff + Math.cos(t * 3 + sp.userData.phase * 8) * 0.12,
        );
        sp.scale.setScalar(1 - p * 0.7);
      }
      // Update retro TV pixel screen at ~12 fps (crisp classic game feel, zero CPU waste)
      const tick = Math.floor(t * 12);
      if (tick !== lastTvTick) {
        lastTvTick = tick;
        tvScreen.drawFrame(t);
      }
      tvLight.intensity = 7 + night * 4 + Math.sin(t * 4) * 0.8;
      // PC screens scroll a little slower than the TV (one shared texture)
      const pcTick = Math.floor(t * 4);
      if (pcScreen && pcTick !== lastPcTick) {
        lastPcTick = pcTick;
        pcScreen.drawFrame(t);
      }
      // Back window reflects day vs starry night sky
      matSky.color.setHex(night > 0.5 ? 0x162244 : 0x7cb9e8);
    },
    dispose() {
      group.removeFromParent();
      own.forEach((x) => x.dispose?.());
    },
  };
}
