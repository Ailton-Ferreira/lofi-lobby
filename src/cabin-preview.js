// Interactive 360° 3D studio preview for the Lakeside Wooden Cabin (Exterior + Interior).
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { createCabinExterior, createCabinInterior } from "./lake-cabin.js";

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.2, 260);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.48;
controls.minDistance = 6;
controls.maxDistance = 75;

// Lighting (toggles smoothly between Night and Day)
const hemi = new THREE.HemisphereLight("#6f85c9", "#1a2033", 0.65);
const sun = new THREE.DirectionalLight("#9db8ff", 0.9);
sun.position.set(22, 34, 24);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -36;
sun.shadow.camera.right = 36;
sun.shadow.camera.top = 36;
sun.shadow.camera.bottom = -36;
scene.add(hemi, sun);

// Exterior lakeside base (grassy shore + shimmering lake edge in front of the porch)
const extRoot = new THREE.Group();
const grassBase = new THREE.Mesh(
  new THREE.BoxGeometry(22, 0.8, 22),
  new THREE.MeshLambertMaterial({ color: "#4e8f3c", flatShading: true }),
);
grassBase.position.set(0, -0.4, 2);
grassBase.receiveShadow = true;
const lakeEdge = new THREE.Mesh(
  new THREE.BoxGeometry(22, 0.5, 9),
  new THREE.MeshLambertMaterial({ color: "#387ca6", flatShading: true }),
);
lakeEdge.position.set(0, -0.55, 16.5);
const exterior = createCabinExterior();
extRoot.add(grassBase, lakeEdge, exterior.group);

// Interior studio root
const intRoot = new THREE.Group();
const interior = createCabinInterior();
intRoot.add(interior.group);

// Simple game-scale reference player cutout (~3.6 units tall, matching trainer sprite in-game)
function makeScaleDummy(x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2.0, 0.65),
    new THREE.MeshLambertMaterial({ color: "#5f88d6", flatShading: true }),
  );
  body.position.y = 1.4;
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 1.05, 0.9),
    new THREE.MeshLambertMaterial({ color: "#f2c6a0", flatShading: true }),
  );
  head.position.y = 2.95;
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.42, 1.05),
    new THREE.MeshLambertMaterial({ color: "#d64545", flatShading: true }),
  );
  cap.position.set(0, 3.55, 0.08);
  const legs = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.7, 0.55),
    new THREE.MeshLambertMaterial({ color: "#33394a", flatShading: true }),
  );
  legs.position.y = 0.35;
  for (const m of [body, head, cap, legs]) m.castShadow = true;
  g.add(legs, body, head, cap);
  return g;
}
const extDummy = makeScaleDummy(-2.3, 0.5, 5.8);
const intDummy = makeScaleDummy(-2.8, 0, 2.8);
extRoot.add(extDummy);
intRoot.add(intDummy);

scene.add(extRoot, intRoot);

let mode = "both"; // "both" | "ext" | "int"
let night = 1;
let showScale = true;

function applyLighting() {
  if (night > 0.5) {
    scene.background = new THREE.Color("#0c1326");
    hemi.color.set("#6f85c9");
    hemi.groundColor.set("#1a1e2e");
    hemi.intensity = 0.6;
    sun.color.set("#9db8ff");
    sun.intensity = 0.85;
  } else {
    scene.background = new THREE.Color("#8fc7ec");
    hemi.color.set("#e8f4ff");
    hemi.groundColor.set("#6a8c52");
    hemi.intensity = 1.05;
    sun.color.set("#fff4dc");
    sun.intensity = 1.5;
  }
}

function setMode(next, gameAngle = false) {
  mode = next;
  extRoot.visible = mode !== "int";
  intRoot.visible = mode !== "ext";
  if (mode === "both") {
    extRoot.position.set(-14.5, 0, 0);
    intRoot.position.set(14.5, 0, 0);
    controls.target.set(0, 2.5, 0);
    camera.position.set(0, gameAngle ? 36 : 27, gameAngle ? 52 : 52);
  } else if (mode === "ext") {
    extRoot.position.set(0, 0, 0);
    controls.target.set(0, 3.2, 1.5);
    camera.position.set(gameAngle ? 0 : 16, gameAngle ? 24 : 13, gameAngle ? 28 : 22);
  } else {
    intRoot.position.set(0, 0, 0);
    controls.target.set(0, 2.2, -0.8);
    camera.position.set(gameAngle ? 0 : 12, gameAngle ? 22 : 14, gameAngle ? 24 : 20);
  }
  controls.update();
  document.getElementById("btn-both").classList.toggle("on", mode === "both");
  document.getElementById("btn-ext").classList.toggle("on", mode === "ext");
  document.getElementById("btn-int").classList.toggle("on", mode === "int");
}

document.getElementById("btn-both").addEventListener("click", () => setMode("both"));
document.getElementById("btn-ext").addEventListener("click", () => setMode("ext"));
document.getElementById("btn-int").addEventListener("click", () => setMode("int"));
document.getElementById("btn-night").addEventListener("click", () => {
  night = 1;
  applyLighting();
  document.getElementById("btn-night").classList.add("on");
  document.getElementById("btn-day").classList.remove("on");
});
document.getElementById("btn-day").addEventListener("click", () => {
  night = 0;
  applyLighting();
  document.getElementById("btn-day").classList.add("on");
  document.getElementById("btn-night").classList.remove("on");
});
document.getElementById("btn-cam").addEventListener("click", () => setMode(mode, true));
document.getElementById("btn-scale").addEventListener("click", (e) => {
  showScale = !showScale;
  extDummy.visible = showScale;
  intDummy.visible = showScale;
  e.currentTarget.textContent = `Escala: ${showScale ? "ON" : "OFF"}`;
  e.currentTarget.classList.toggle("on", showScale);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

applyLighting();
setMode("both");

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  exterior.update(t, night);
  interior.update(t, night);
  controls.update();
  renderer.render(scene, camera);
}
animate();
