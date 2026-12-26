import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { bootLesson } from './engine.js';
import {
  std, box, cyl, mesh, noiseTexture, haulTruck, excavator, drillRig, crusher,
  conveyor, stockpile, railCar, ship, building, lampPost, worker, tree,
  registerFactory,
} from '../../shared/process-kit.js';
import { attachProcessExplore, bindStageButtons } from '../../shared/process-explore.js';

// Reconstructs site/assets/process/03-mining.png: pit → haul → plant →
// stockpile → rail → port.

const PRESETS = {
  hero: { t: [0, 3.5, 0], theta: 0.85, phi: 0.95, r: 50 },
  establishing: { t: [0, 4, 0], theta: 1.0, phi: 0.9, r: 56 },
  inspection: { t: [-2, 2.2, 1], theta: 0.5, phi: 1.15, r: 24 },
  exploration: { t: [-18, 4, -6], theta: 0.9, phi: 1.05, r: 16 },
  drillblast: { t: [-14, 3, -2], theta: 0.6, phi: 1.1, r: 14 },
  loadhaul: { t: [-6, 2, 2], theta: 0.4, phi: 1.15, r: 14 },
  crush: { t: [6, 2.4, 3], theta: -0.3, phi: 1.12, r: 14 },
  stockpile: { t: [12, 2.2, -2], theta: -0.6, phi: 1.12, r: 14 },
  rehab: { t: [-20, 3, 6], theta: 1.1, phi: 1.1, r: 14 },
  blindspot: { t: [-4.2, 1.4, 2.2], theta: 2.2, phi: 1.2, r: 12 },
  guarding: { t: [8.4, 1.8, -1.4], theta: -1.0, phi: 1.18, r: 8 },
  ground: { t: [-16.5, 2.4, -4], theta: 0.5, phi: 1.12, r: 11 },
  dust: { t: [6.2, 2.2, 4.6], theta: -0.4, phi: 1.15, r: 9 },
  guarded: { t: [8.6, 1.6, 1.6], theta: -2.3, phi: 1.18, r: 9 },
  water: { t: [-8, 1.4, 7], theta: 0.3, phi: 1.22, r: 8 },
  berm: { t: [-8, 1.2, 1], theta: 0.3, phi: 1.25, r: 8 },
  refuge: { t: [-12, 1.5, 8], theta: 1.0, phi: 1.22, r: 7 },
};

const STAGES = [
  { id: 'exploration', label: 'Planning' },
  { id: 'drillblast', label: 'Drill & blast' },
  { id: 'loadhaul', label: 'Load & haul' },
  { id: 'crush', label: 'Crush' },
  { id: 'stockpile', label: 'Stockpile' },
  { id: 'rehab', label: 'Rehab' },
];

function buildScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8eb7d8);
  scene.fog = new THREE.Fog(0xb9d0e4, 80, 180);
  const insp = {}; const pick = []; const anim = [];
  const register = registerFactory(insp, pick);
  const dirt = noiseTexture(0xb08968, 9); dirt.repeat.set(10, 8);
  const rockTex = noiseTexture(0x8d7868, 21); rockTex.repeat.set(3, 3);
  const M = {
    ground: std({ map: dirt, roughness: 0.95 }),
    wall: std({ map: rockTex, roughness: 0.9, color: 0xc4a484 }),
    rock: std({ map: rockTex, roughness: 0.92, color: 0xb8966e }),
    road: std({ color: 0x4e463f, roughness: 0.92 }),
    yellow: std({ color: 0xf2c14e, roughness: 0.45, metalness: 0.15 }),
    dark: std({ color: 0x2c2926, roughness: 0.7, metalness: 0.2 }),
    steel: std({ color: 0x9aa3ab, roughness: 0.4, metalness: 0.55 }),
    orange: std({ color: 0xe07a3d, roughness: 0.5 }),
    blue: std({ color: 0x3d7ea6, roughness: 0.45 }),
    white: std({ color: 0xf3f1ea, roughness: 0.5 }),
    green: std({ color: 0x3e8f57, roughness: 0.6 }),
    lime: std({ color: 0xb8e03a, roughness: 0.45 }),
    glass: std({ color: 0x9ec9e8, roughness: 0.2 }),
    belt: std({ color: 0xd48a3a, roughness: 0.55 }),
    water: std({ color: 0x2a6f8f, roughness: 0.18, metalness: 0.35 }),
    leaf: std({ color: 0x3d7a3a, roughness: 0.8 }),
    wood: std({ color: 0x5a4632, roughness: 0.9 }),
    red: std({ color: 0xa33b32, roughness: 0.5 }),
    wallb: std({ color: 0xd9c7a8, roughness: 0.8 }),
    lamp: std({ color: 0xfff1d2, emissive: 0xffe3bd, emissiveIntensity: 1.2 }),
    dust: new THREE.MeshStandardMaterial({ color: 0xd9c7a6, transparent: true, opacity: 0.45, roughness: 1, depthWrite: false }),
    blast: new THREE.MeshStandardMaterial({ color: 0xcfc3b0, transparent: true, opacity: 0.4, depthWrite: false }),
  };

  mesh(new THREE.SphereGeometry(150, 24, 16), new THREE.MeshBasicMaterial({ color: 0xa9cce6, side: THREE.BackSide }));
  const ground = mesh(new THREE.CircleGeometry(80, 48), M.ground, 0, 0, 0); ground.rotation.x = -Math.PI / 2;
  const sea = mesh(new THREE.PlaneGeometry(40, 28), M.water, 24, -0.2, 14); sea.rotation.x = -Math.PI / 2;
  mesh(new THREE.SphereGeometry(16, 14, 10), std({ color: 0x6f9a55, roughness: 1 }), -30, -6, -18);
  mesh(new THREE.SphereGeometry(12, 14, 10), std({ color: 0x5f8a4a, roughness: 1 }), 8, -5, -24);

  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x8a6a48, 0.9));
  const sun = new THREE.DirectionalLight(0xffe0b0, 2.4);
  sun.position.set(-10, 22, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 30, bottom: -30, near: 1, far: 100 });
  scene.add(sun); scene.add(sun.target);

  // Benched pit
  const wall = new THREE.Group(); scene.add(wall); wall.position.set(-16.5, 0, -4);
  // Concentric benches, open toward the haul road, matching the illustrated pit.
  [[16, 1.4, 12, 0.7], [13, 1.3, 9.5, 2.0], [10, 1.2, 7.2, 3.2], [7, 1.1, 5.2, 4.3]].forEach(([w, h, d, y], i) => {
    box(w, h, d, M.wall, i * 0.35, y, -i * 0.35, wall);
  });
  const pitFloor = mesh(new THREE.CircleGeometry(5.2, 20), M.road, 0.8, 0.05, 1.4, wall); pitFloor.rotation.x = -Math.PI / 2;
  [[-1.2, 2.4], [0.4, 2.8], [1.4, 2.2], [-0.4, 3.1]].forEach(([x, z], i) => {
    mesh(new THREE.DodecahedronGeometry(0.28 + (i % 3) * 0.08), M.wall, x, 0.25, z, wall);
  });
  register(wall, 'ground', 'Highwall toe', [0, 5.6, 1]);

  drillRig(scene, -14.2, -1.2, M);
  const plume = mesh(new THREE.SphereGeometry(1.4, 12, 10), M.blast, -12.4, 2.2, -2.4, scene); plume.castShadow = false;
  anim.push((t, reduced) => { plume.position.y = 2.2 + (reduced ? 0 : Math.sin(t) * 0.2); });
  const drone = box(0.4, 0.08, 0.4, M.dark, -15, 6.4, 1); scene.add(drone);
  anim.push((t, reduced) => { if (!reduced) { drone.position.x = -15 + Math.sin(t * 0.4) * 2; drone.position.z = 1 + Math.cos(t * 0.4) * 1.4; } });

  excavator(scene, -12.5, 1.6, M, 0.6);
  excavator(scene, -10.2, -0.4, M, 1.1);

  const road = mesh(new THREE.PlaneGeometry(8, 28), M.road, -4, 0.03, 3); road.rotation.x = -Math.PI / 2;
  const berm = new THREE.Group(); scene.add(berm); berm.position.set(-8, 0, 1);
  for (let z = -6; z <= 8; z += 1.5) box(1.1, 0.7, 1.1, M.wall, 0, 0.35, z, berm);
  register(berm, 'berm', 'Road berm', [0, 1.4, 0]);

  const truck = haulTruck(scene, -4.2, 2.2, M, 0.15);
  const lv = new THREE.Group(); truck.add(lv); lv.position.set(-2.2, 0, -1.5);
  box(1.2, 0.4, 2.15, M.lime, 0, 0.52, 0, lv);
  box(1.0, 0.55, 0.95, M.lime, 0, 1.0, -0.15, lv);
  register(truck, 'blindspot', 'Haul truck', [0, 3.6, 1]);
  haulTruck(scene, -6.4, 6.4, M, -0.4);
  haulTruck(scene, -1.2, -1.6, M, 1.2);
  anim.push((t, reduced) => { if (!reduced) truck.position.z = 2.2 + Math.sin(t * 0.25) * 0.8; });

  const water = new THREE.Group(); scene.add(water); water.position.set(-8, 0, 7);
  box(1.3, 0.55, 2.6, M.blue, 0, 0.7, 0, water);
  cyl(0.45, 0.45, 1.8, M.blue, 0, 1.15, -0.1, water).rotation.z = Math.PI / 2;
  register(water, 'water', 'Water cart', [0, 2.1, 0]);

  const refuge = building(scene, -12, 8, M, 2.2, 2.0, 1.8, M.white);
  register(refuge, 'refuge', 'Refuge chamber', [0, 2.5, 0]);

  // Crush and process
  const crush = crusher(scene, 6.2, 4.6, M);
  const cloud = mesh(new THREE.SphereGeometry(0.8, 14, 10), M.dust, 4.2, 2.2, 4.8, scene); cloud.castShadow = false;
  anim.push((t, reduced) => { cloud.position.y = 2.2 + (reduced ? 0 : Math.sin(t * 1.4) * 0.15); });
  register(crush, 'dust', 'Crusher transfer', [0, 3.6, 0]);

  const convN = conveyor(scene, 8.4, 0.9, -1.4, 5.2, M, Math.PI / 2);
  register(convN, 'guarding', 'Conveyor (north run)', [0, 2.4, 0]);
  const convS = conveyor(scene, 8.6, 0.85, 1.6, 4.2, M, Math.PI / 2);
  box(3.4, 0.7, 0.06, M.steel, 0, 0.4, 0.42, convS);
  box(3.4, 0.7, 0.06, M.steel, 0, 0.4, -0.42, convS);
  register(convS, 'guarded', 'Conveyor (south run)', [0, 2.2, 0]);

  building(scene, 4.4, -2.4, M, 4.2, 3.4, 3.2, M.wallb);
  cyl(0.7, 0.7, 3.6, M.steel, 3.2, 1.8, -4.4, scene, 16);
  cyl(0.7, 0.7, 3.2, M.steel, 5.2, 1.6, -4.6, scene, 16);
  const pond = mesh(new THREE.CircleGeometry(2.4, 20), M.water, 10.5, 0.04, 6.2); pond.rotation.x = -Math.PI / 2;
  mesh(new THREE.CircleGeometry(1.8, 18), M.water, 13.2, 0.04, 5.4).rotation.x = -Math.PI / 2;

  stockpile(scene, 12.4, -3.6, M, 2.4, 2.0, M.rock);
  stockpile(scene, 15.2, -2.2, M, 2.0, 1.6, std({ color: 0x8a6a4a, roughness: 0.9 }));
  stockpile(scene, 13.8, -5.4, M, 1.7, 1.4, std({ color: 0x6d6a66, roughness: 0.9 }));

  // Rail and port
  const track = mesh(new THREE.PlaneGeometry(18, 1.2), M.dark, 16, 0.04, -8); track.rotation.x = -Math.PI / 2;
  railCar(scene, 12, -8, M); railCar(scene, 15.4, -8, M); railCar(scene, 18.8, -8, M);
  box(2.2, 1.6, 3.4, M.yellow, 9.4, 1.0, -8);
  ship(scene, 24, 12, M, 0.2);
  box(0.3, 6, 0.3, M.steel, 21, 3, 8);
  box(4, 0.2, 0.3, M.steel, 22.6, 5.8, 8);

  // Rehab benches
  mesh(new THREE.SphereGeometry(2.2, 10, 8), M.leaf, -22, 0.6, 5);
  mesh(new THREE.SphereGeometry(1.6, 10, 8), M.leaf, -23.4, 0.4, 7.2);
  tree(scene, -24, 2, M); tree(scene, 2, -16, M); tree(scene, 6, -18, M);
  worker(scene, -9, 3.2, M, 0.2);
  lampPost(scene, -2, 10, M); lampPost(scene, 10, 9, M);

  return { scene, insp, pick, anim };
}

bootLesson({ buildScene, presets: PRESETS, accent: 0xe07a3d, ariaLabel: '3D open-cut mine' });

const wrap = () => {
  const W = window.XRWarehouse; if (!W || W._exploreWrapped) return;
  W._exploreWrapped = true;
  const orig = W.createView;
  const views = [];
  W.createView = (opts) => {
    const v = orig(opts);
    if (v) { views.push(v); if (v.camera) { v.camera.far = 420; v.camera.updateProjectionMatrix(); } if (v.controls && v.controls.limits) v.controls.limits.rMax = 92; }
    if (views.length >= 2) {
      attachProcessExplore({
        heroView: views[0], simView: views[1], stages: STAGES, accent: 'rgba(224,122,61,.5)',
        simHost: () => document.querySelector('[data-screen-label="Simulation"]'),
      });
      bindStageButtons(() => {
        const start = [...document.querySelectorAll('button')].find((b) => /Start the Simulation|Try the Simulation|Launch full screen/i.test(b.textContent || ''));
        if (start) start.click();
      });
    }
    return v;
  };
};
if (window.XRWarehouse) wrap();
else window.addEventListener('xrwarehouse-ready', wrap, { once: true });
