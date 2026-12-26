import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { bootLesson } from './engine.js';
import {
  std, box, cyl, mesh, noiseTexture, tanker, drum, ibc, tankV, vesselH, reactor,
  column, pipeRack, pump, building, conveyor, forklift, worker, lampPost, tree,
  pipeBetween, registerFactory,
} from '../../shared/process-kit.js';
import { attachProcessExplore, bindStageButtons } from '../../shared/process-explore.js';

// Reconstructs site/assets/process/04-chemical-processing.png: night batch plant
// from tanker receipt through reaction, lab, packing and dispatch.

const PRESETS = {
  hero: { t: [0, 3, 0], theta: 0.75, phi: 0.95, r: 46 },
  establishing: { t: [0, 3.2, 0], theta: 0.9, phi: 0.9, r: 52 },
  inspection: { t: [0, 2, 0], theta: 0.4, phi: 1.16, r: 22 },
  receive: { t: [-16, 1.8, 3], theta: 0.9, phi: 1.15, r: 14 },
  prepare: { t: [-8, 1.8, -2], theta: 0.4, phi: 1.15, r: 12 },
  process: { t: [-1, 2.4, -1], theta: 0.3, phi: 1.12, r: 13 },
  sample: { t: [4, 1.8, 4], theta: -0.4, phi: 1.18, r: 11 },
  finished: { t: [8, 2, -3], theta: -0.5, phi: 1.15, r: 12 },
  dispatch: { t: [16, 1.8, 2], theta: -0.95, phi: 1.15, r: 14 },
  incompatible: { t: [-14.2, 1.0, 3.4], theta: 0.3, phi: 1.25, r: 6 },
  eyewash: { t: [6.4, 1.4, -3.2], theta: 0.3, phi: 1.2, r: 6 },
  vapour: { t: [1.8, 1.6, 0.2], theta: 0.5, phi: 1.18, r: 7 },
  relief: { t: [2.4, 2.1, -4.2], theta: 0.8, phi: 1.15, r: 8 },
  segregated: { t: [-14.4, 1.0, -3.6], theta: 0.5, phi: 1.22, r: 7 },
  clearshower: { t: [7.2, 1.4, 2.2], theta: -0.6, phi: 1.2, r: 6 },
  reactor: { t: [-1.4, 2.2, -1.4], theta: 0.8, phi: 1.12, r: 10 },
  bund: { t: [-6.2, 1.6, 5.4], theta: -0.2, phi: 1.18, r: 10 },
  sds: { t: [9.2, 1.6, 5.4], theta: -1.2, phi: 1.22, r: 6 },
};

const STAGES = [
  { id: 'receive', label: 'Receive' },
  { id: 'prepare', label: 'Prepare' },
  { id: 'process', label: 'Process' },
  { id: 'sample', label: 'Sample' },
  { id: 'finished', label: 'Finished goods' },
  { id: 'dispatch', label: 'Dispatch' },
];

function buildScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1020);
  scene.fog = new THREE.Fog(0x12182a, 70, 160);
  const insp = {}; const pick = []; const anim = [];
  const register = registerFactory(insp, pick);
  const floorTex = noiseTexture(0x8d9298, 6); floorTex.repeat.set(10, 7);
  const M = {
    floor: std({ map: floorTex, roughness: 0.82 }),
    steel: std({ color: 0xd7dee6, roughness: 0.3, metalness: 0.72 }),
    dark: std({ color: 0x2e3640, roughness: 0.55, metalness: 0.35 }),
    white: std({ color: 0xf7f8f6, roughness: 0.45 }),
    yellow: std({ color: 0xf2c14e, roughness: 0.45 }),
    blue: std({ color: 0x3c6fbf, roughness: 0.4, metalness: 0.15 }),
    red: std({ color: 0xc4473a, roughness: 0.42 }),
    green: std({ color: 0x1f9a55, roughness: 0.4 }),
    violet: std({ color: 0x8b7cff, roughness: 0.4, metalness: 0.1 }),
    orange: std({ color: 0xe07a3d, roughness: 0.45 }),
    glass: std({ color: 0xb7d4ea, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.85 }),
    bund: std({ color: 0xb7c0b0, roughness: 0.85 }),
    pipe: std({ color: 0x9aa8c4, roughness: 0.35, metalness: 0.5 }),
    cyan: std({ color: 0xb9a6ff, roughness: 0.3, metalness: 0.35, emissive: 0x5a4ad0, emissiveIntensity: 0.45 }),
    wall: std({ color: 0xd5dbe3, roughness: 0.75 }),
    lamp: std({ color: 0xfff1d2, emissive: 0xffe3bd, emissiveIntensity: 1.6 }),
    leaf: std({ color: 0x244a32, roughness: 0.85 }),
    wood: std({ color: 0x6a5138, roughness: 0.9 }),
    hivis: std({ color: 0xf2c600, roughness: 0.5 }),
    navy: std({ color: 0x1d2a3d, roughness: 0.7 }),
    fork: std({ color: 0xe0b03d, roughness: 0.45 }),
    vapour: new THREE.MeshBasicMaterial({ color: 0xf4f7fb, transparent: true, opacity: 0.55, depthWrite: false }),
  };

  mesh(new THREE.SphereGeometry(140, 22, 14), new THREE.MeshBasicMaterial({ color: 0x10182a, side: THREE.BackSide }));
  const floor = mesh(new THREE.PlaneGeometry(56, 28), M.floor, 0, 0, 0); floor.rotation.x = -Math.PI / 2;
  const road = mesh(new THREE.PlaneGeometry(52, 3.4), std({ color: 0x2a3038, roughness: 0.9 }), 0, 0.03, 9); road.rotation.x = -Math.PI / 2;
  scene.add(new THREE.HemisphereLight(0xb7c6e4, 0x242833, 0.8));
  const moon = new THREE.DirectionalLight(0xd5e0f5, 1.2);
  moon.position.set(10, 20, 10); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -34, right: 34, top: 24, bottom: -24, near: 1, far: 90 });
  scene.add(moon);

  // Receive and store
  tanker(scene, -20, 8.2, M, Math.PI / 2);
  const mixed = new THREE.Group(); scene.add(mixed); mixed.position.set(-14.2, 0, 3.4);
  box(2.6, 0.06, 1.8, M.dark, 0.7, 0.03, 0.35, mixed);
  [M.red, M.yellow, M.blue, M.red, M.violet, M.yellow].forEach((mat, i) => {
    drum(mixed, (i % 3) * 0.72, Math.floor(i / 3) * 0.75, mat, M);
  });
  register(mixed, 'incompatible', 'Drum bay (south)', [0.7, 1.5, 0.4]);

  const seg = new THREE.Group(); scene.add(seg); seg.position.set(-14.4, 0, -3.6);
  [0, 0.7, 1.4].forEach((x) => drum(seg, x, 0, M.blue, M));
  box(0.08, 0.9, 1.2, M.yellow, 2, 0.5, 0, seg);
  register(seg, 'segregated', 'Drum bay (north)', [0.7, 1.4, 0]);
  ibc(scene, -11.6, 3.2, M); ibc(scene, -10.3, 3.2, M); ibc(scene, -11.6, 4.5, M);
  forklift(scene, -12.4, 1.4, M, 0.4);
  worker(scene, -16.2, 5.4, M, 0.3);

  const bund = new THREE.Group(); scene.add(bund); bund.position.set(-6.2, 0, 5.4);
  box(6.4, 0.45, 3.6, M.bund, 0, 0.22, 0, bund);
  box(6.4, 0.55, 0.12, M.bund, 0, 0.5, 1.74, bund);
  box(6.4, 0.55, 0.12, M.bund, 0, 0.5, -1.74, bund);
  tankV(bund, -1.5, 0, M, 0.75, 2.4, M.white);
  tankV(bund, 1.5, 0, M, 0.75, 2.4, M.blue);
  register(bund, 'bund', 'Storage tanks', [0, 3.2, 0]);
  tankV(scene, -8.4, -5.2, M, 1.15, 4.2, M.steel);
  tankV(scene, -5.8, -5.6, M, 1.05, 3.8, M.white);
  vesselH(scene, -7.2, 1.3, -2.2, M, 4.4, 0.7);

  // Process and mix
  const reac = reactor(scene, -1.4, -1.4, M); register(reac, 'reactor', 'Batch reactor', [0, 4.3, 0]);
  reactor(scene, 1.6, -2.6, M);
  column(scene, 0.2, -5.4, M, 7.6, 0.48);
  column(scene, 2.0, -5.8, M, 8.4, 0.42);
  tankV(scene, 3.4, -4.2, M, 0.7, 3.6, M.blue);
  pipeRack(scene, 0.4, 1.2, M, 12, 0);
  pipeRack(scene, 0.4, -0.6, M, 12, 0);
  pipeRack(scene, 6.2, -1.4, M, 8, Math.PI / 2);
  pipeBetween(scene, -6.2, 1.6, 5.4, -1.4, 2.2, -1.4, M.cyan, 0.08);
  pipeBetween(scene, -1.4, 3.4, -1.4, 1.6, 3.2, -2.6, M.cyan, 0.08);
  pipeBetween(scene, 1.6, 2.4, -2.6, 8, 2.0, -3.2, M.pipe, 0.08);
  pump(scene, 3.4, 1.6, M);

  const valve = new THREE.Group(); scene.add(valve); valve.position.set(1.8, 0, 0.2);
  cyl(0.1, 0.1, 1.6, M.steel, 0, 0.8, 0, valve);
  cyl(0.1, 0.1, 1.4, M.steel, 0.6, 1.15, 0, valve).rotation.z = Math.PI / 2;
  box(0.28, 0.12, 0.18, M.red, 0.9, 1.15, 0, valve);
  const wisp = mesh(new THREE.SphereGeometry(0.22, 12, 10), M.vapour, 1.15, 1.45, 0, valve); wisp.castShadow = false;
  anim.push((t, reduced) => { const k = reduced ? 0 : (t % 1.6) / 1.6; wisp.position.y = 1.35 + k * 0.7; wisp.material.opacity = 0.5 * (1 - k); });
  register(valve, 'vapour', 'Valve manifold', [0.4, 2.1, 0]);

  const relief = new THREE.Group(); scene.add(relief); relief.position.set(2.4, 0, -4.2);
  cyl(0.22, 0.22, 1.8, M.steel, 0, 0.9, 0, relief);
  box(0.7, 0.06, 0.06, M.red, 0.15, 2.15, 0, relief);
  cyl(0.08, 0.08, 0.9, M.yellow, 0.7, 1.2, 0, relief).rotation.z = Math.PI / 2;
  register(relief, 'relief', 'Relief header', [0, 2.6, 0]);

  // Lab / sample
  building(scene, 4.2, 4.6, M, 4.4, 2.8, 3.2, M.white);
  worker(scene, 4.6, 3.2, M, 0.2);
  const sds = new THREE.Group(); scene.add(sds); sds.position.set(9.2, 0, 5.4);
  box(0.08, 1.1, 0.8, M.white, 0, 1.4, 0, sds);
  register(sds, 'sds', 'Wall board', [0, 2.2, 0]);

  const shower = new THREE.Group(); scene.add(shower); shower.position.set(6.4, 0, -3.2);
  cyl(0.06, 0.06, 2.3, M.yellow, 0, 1.15, 0, shower);
  cyl(0.28, 0.32, 0.7, M.red, 0.35, 0.38, 0.55, shower);
  box(0.7, 0.35, 0.55, M.dark, 0.15, 0.2, 0.15, shower);
  register(shower, 'eyewash', 'Safety shower (north)', [0.4, 2.6, 0]);

  const clear = new THREE.Group(); scene.add(clear); clear.position.set(7.2, 0, 2.2);
  cyl(0.06, 0.06, 2.3, M.yellow, 0, 1.15, 0, clear);
  register(clear, 'clearshower', 'Safety shower (south)', [0.3, 2.6, 0]);

  // Finished goods, packing, dispatch
  tankV(scene, 8.4, -4.6, M, 1.0, 3.4, M.steel);
  tankV(scene, 10.6, -4.2, M, 0.9, 3.0, M.white);
  building(scene, 12.4, 1.2, M, 6.2, 3.4, 4.6, M.wall);
  conveyor(scene, 12.2, 0, 3.6, 5.4, M, 0);
  ibc(scene, 10.6, 3.8, M); ibc(scene, 12.0, 3.8, M); ibc(scene, 13.4, 3.8, M);
  forklift(scene, 11.4, 0.2, M, -0.5);
  worker(scene, 13.2, 2.4, M, -0.3);
  tanker(scene, 19.4, 7.6, M, -Math.PI / 2);
  building(scene, 17.2, -3.4, M, 5.2, 3.2, 4.0, M.wall);

  lampPost(scene, -18, 10, M); lampPost(scene, -6, 10, M); lampPost(scene, 8, 10, M); lampPost(scene, 18, 10, M);
  tree(scene, -22, -8, M); tree(scene, 22, -8, M); tree(scene, 21, 4, M);

  const bead = mesh(new THREE.SphereGeometry(0.14, 10, 8), M.cyan, -6, 2.2, 2, scene); bead.castShadow = false;
  anim.push((t, reduced) => { if (!reduced) { const k = (t * 0.12) % 1; bead.position.set(-6 + k * 18, 2.2, 2 - k * 4); } });

  return { scene, insp, pick, anim };
}

bootLesson({ buildScene, presets: PRESETS, accent: 0x8b7cff, ariaLabel: '3D chemical batch plant' });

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
        heroView: views[0], simView: views[1], stages: STAGES, accent: 'rgba(139,124,255,.5)',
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
