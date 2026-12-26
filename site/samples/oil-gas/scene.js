import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { bootLesson } from './engine.js';
import {
  std, box, cyl, mesh, noiseTexture, wellhead, vesselH, column, pipeRack, pump,
  flareStack, tankV, building, lampPost, worker, tree, pipeBetween, registerFactory,
} from '../../shared/process-kit.js';
import { attachProcessExplore, bindStageButtons } from '../../shared/process-explore.js';

// Reconstructs site/assets/process/02-oil-and-gas.png: night onshore plant,
// wellheads → separators → columns → compression → bullets / export / flare.

const PRESETS = {
  hero: { t: [0, 3.2, 0], theta: 0.7, phi: 0.95, r: 46 },
  establishing: { t: [0, 3.4, 0], theta: 0.85, phi: 0.9, r: 52 },
  inspection: { t: [0, 1.6, 0], theta: 0.4, phi: 1.22, r: 16 },
  exploration: { t: [-20, 1.6, 6], theta: 1.0, phi: 1.15, r: 14 },
  drilling: { t: [-16, 2.0, 2], theta: 0.7, phi: 1.12, r: 13 },
  production: { t: [-12, 1.8, -2], theta: 0.5, phi: 1.15, r: 12 },
  separation: { t: [-4, 2.6, -1], theta: 0.3, phi: 1.12, r: 14 },
  compression: { t: [8, 2.4, 0], theta: -0.4, phi: 1.12, r: 14 },
  export: { t: [16, 2.2, 2], theta: -0.9, phi: 1.12, r: 14 },
  flange: { t: [-5.4, 1.8, -2.2], theta: 0.4, phi: 1.2, r: 8 },
  hotwork: { t: [1.2, 1.6, -0.4], theta: -0.3, phi: 1.15, r: 8 },
  pump: { t: [4.6, 1.1, 4.2], theta: 0.2, phi: 1.2, r: 7 },
  muster: { t: [2.2, 1.4, -10.4], theta: 0.1, phi: 1.25, r: 8 },
  flare: { t: [20.5, 5.0, -8], theta: -0.8, phi: 1.1, r: 14 },
  wellhead: { t: [-18.4, 1.4, 4.6], theta: 0.8, phi: 1.22, r: 7 },
  shelter: { t: [10.4, 1.6, 7.2], theta: -1.1, phi: 1.2, r: 9 },
  lockedpump: { t: [6.6, 1.1, 4.6], theta: -0.3, phi: 1.22, r: 6 },
  extinguisher: { t: [9.2, 1.2, 5.4], theta: -1.2, phi: 1.28, r: 5 },
};

const STAGES = [
  { id: 'exploration', label: 'Exploration' },
  { id: 'drilling', label: 'Drilling' },
  { id: 'production', label: 'Production' },
  { id: 'separation', label: 'Separation' },
  { id: 'compression', label: 'Compression' },
  { id: 'export', label: 'Export' },
];

function buildScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x071526);
  scene.fog = new THREE.Fog(0x0a1a2c, 70, 160);
  const insp = {}; const pick = []; const anim = [];
  const register = registerFactory(insp, pick);
  const gravel = noiseTexture(0x6d6254, 11); gravel.repeat.set(12, 8);
  const M = {
    ground: std({ map: gravel, roughness: 0.95 }),
    steel: std({ color: 0xd5dde4, roughness: 0.32, metalness: 0.72 }),
    pipe: std({ color: 0x8ea0ae, roughness: 0.38, metalness: 0.55 }),
    cyan: std({ color: 0x4ec4d9, roughness: 0.35, metalness: 0.4, emissive: 0x1a6a78, emissiveIntensity: 0.35 }),
    yellow: std({ color: 0xf2b544, roughness: 0.5, metalness: 0.1 }),
    orange: std({ color: 0xe07a3d, roughness: 0.45 }),
    dark: std({ color: 0x2a3138, roughness: 0.6, metalness: 0.3 }),
    green: std({ color: 0x2f8f5b, roughness: 0.55 }),
    red: std({ color: 0xc44536, roughness: 0.45 }),
    white: std({ color: 0xf4f7f8, roughness: 0.5 }),
    wall: std({ color: 0xc5ced6, roughness: 0.7 }),
    glass: std({ color: 0x9ec9e8, roughness: 0.15, metalness: 0.1, emissive: 0x173044, emissiveIntensity: 0.4 }),
    blue: std({ color: 0x3c6fbf, roughness: 0.4 }),
    lamp: std({ color: 0xfff1d2, emissive: 0xffe3bd, emissiveIntensity: 1.8 }),
    flame: new THREE.MeshBasicMaterial({ color: 0xffb15a }),
    leaf: std({ color: 0x1e3d2a, roughness: 0.85 }),
    wood: std({ color: 0x5a4632, roughness: 0.9 }),
    hivis: std({ color: 0xf2c600, roughness: 0.5 }),
    navy: std({ color: 0x1d2a3d, roughness: 0.7 }),
    water: std({ color: 0x0c2740, roughness: 0.15, metalness: 0.4 }),
  };

  mesh(new THREE.SphereGeometry(140, 24, 16), new THREE.MeshBasicMaterial({ color: 0x0a1c30, side: THREE.BackSide }));
  const ground = mesh(new THREE.CircleGeometry(70, 48), M.ground, 0, 0, 0); ground.rotation.x = -Math.PI / 2;
  const water = mesh(new THREE.PlaneGeometry(90, 18), M.water, 0, -0.05, 22); water.rotation.x = -Math.PI / 2;
  const hill = mesh(new THREE.SphereGeometry(18, 16, 12), std({ color: 0x163024, roughness: 1 }), -28, -8, -28);
  mesh(new THREE.SphereGeometry(14, 16, 12), std({ color: 0x14281e, roughness: 1 }), 26, -7, -26);

  scene.add(new THREE.HemisphereLight(0x9bb4d0, 0x2a241c, 0.7));
  const moon = new THREE.DirectionalLight(0xd5e4f5, 1.15);
  moon.position.set(-12, 22, 8); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -36, right: 36, top: 28, bottom: -28, near: 1, far: 90 });
  scene.add(moon); scene.add(moon.target);

  // Roads
  const road = mesh(new THREE.PlaneGeometry(48, 3.2), std({ color: 0x2a2e33, roughness: 0.9 }), 0, 0.03, 8); road.rotation.x = -Math.PI / 2;

  // Exploration / drilling / production — well pad on the left
  const well = wellhead(scene, -18.4, 4.6, M); register(well, 'wellhead', 'Wellhead', [0, 2.2, 0]);
  wellhead(scene, -20.6, 2.2, M);
  wellhead(scene, -16.2, 2.8, M);
  wellhead(scene, -19.0, 0.4, M);
  worker(scene, -17.2, 5.6, M, 0.4);
  worker(scene, -15.4, 1.2, M, -0.3);
  lampPost(scene, -21, 7, M, 5.2);
  lampPost(scene, -14, 7.4, M, 5.2);

  // Separation and treatment
  const vessels = new THREE.Group(); scene.add(vessels); vessels.position.set(-5.4, 0, -2.2);
  vesselH(vessels, 0, 1.35, 0, M, 4.6, 0.72);
  vesselH(vessels, 0, 1.35, 2.4, M, 4.6, 0.72);
  const flange = cyl(0.28, 0.28, 0.18, M.yellow, 2.3, 1.35, 0, vessels); flange.rotation.z = Math.PI / 2;
  const dripMat = new THREE.MeshStandardMaterial({ color: 0x9fd7c8, roughness: 0.15, transparent: true, opacity: 0.85, emissive: 0x114433, emissiveIntensity: 0.2 });
  const drip = mesh(new THREE.SphereGeometry(0.08, 12, 12), dripMat, 2.5, 0.7, 0, vessels);
  const lamp = mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshStandardMaterial({ color: 0xff5a3c, emissive: 0xff3b2e, emissiveIntensity: 1.4 }), 1.4, 2.3, 0.2, vessels);
  const alarm = new THREE.PointLight(0xff4d3a, 2, 5, 2); alarm.position.set(1.4, 2.3, 0.2); vessels.add(alarm);
  anim.push((t) => { const p = (Math.sin(t * 6) + 1) / 2; lamp.material.emissiveIntensity = 0.3 + p * 2; alarm.intensity = p * 4; drip.position.y = 0.85 - (t % 1.2) * 0.55; });
  register(vessels, 'flange', 'Separator', [0, 3.2, 1]);

  column(scene, -1.2, -4.6, M, 9.2, 0.58);
  column(scene, 0.6, -4.8, M, 10.4, 0.5);
  column(scene, 2.2, -4.4, M, 8.4, 0.62);
  tankV(scene, -2.8, -6.6, M, 0.9, 3.2);

  const rack = pipeRack(scene, 1.4, -0.2, M, 14, 0);
  pipeRack(scene, 1.4, -2.4, M, 14, 0);
  pipeRack(scene, 8.6, 2.6, M, 10, Math.PI / 2);
  register(rack, 'hotwork', 'Pipe rack', [0, 3.4, 0]);
  const hot = new THREE.Group(); scene.add(hot); hot.position.set(1.2, 0, -0.4);
  const spark = mesh(new THREE.SphereGeometry(0.06, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffe08a }), 0.4, 0.7, 0.3, hot);
  const sparkLight = new THREE.PointLight(0xffb15a, 3, 6, 2); sparkLight.position.set(0.4, 0.8, 0.3); hot.add(sparkLight);
  anim.push((t, reduced) => { spark.position.y = 0.55 + Math.abs(Math.sin(t * 18)) * 0.45; sparkLight.intensity = reduced ? 1.5 : 1 + Math.abs(Math.sin(t * 18)) * 4; });

  // Compression and metering
  building(scene, 8.2, -1.2, M, 6.4, 3.6, 4.4, M.wall);
  cyl(0.7, 0.7, 0.35, M.steel, 6.4, 3.9, -1.2, scene, 16);
  cyl(0.7, 0.7, 0.35, M.steel, 8.2, 3.9, -1.2, scene, 16);
  cyl(0.7, 0.7, 0.35, M.steel, 10.0, 3.9, -1.2, scene, 16);
  const shelter = building(scene, 10.4, 7.2, M, 3.4, 2.4, 2.6, M.white);
  register(shelter, 'shelter', 'Control shelter', [0, 3, 0]);

  const pumpG = pump(scene, 4.6, 4.2, M); register(pumpG, 'pump', 'Transfer pump', [0, 2, 0]);
  box(0.08, 0.7, 0.35, M.yellow, 3.55, 1.15, 4.2);
  box(0.22, 0.08, 0.08, M.red, 3.58, 1.35, 4.2);
  const locked = pump(scene, 6.6, 4.6, M); register(locked, 'lockedpump', 'Isolated pump', [0, 1.8, 0]);
  box(0.08, 0.6, 0.3, M.green, 5.75, 1.05, 4.6);
  mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 12), M.yellow, 5.82, 1.2, 4.72);

  const ext = new THREE.Group(); scene.add(ext); ext.position.set(9.2, 0, 5.4);
  cyl(0.1, 0.1, 0.55, M.red, 0, 0.7, 0, ext);
  register(ext, 'extinguisher', 'Fire extinguisher', [0, 1.7, 0]);

  // Export bullets, line, flare
  vesselH(scene, 15.4, 1.5, 3.4, M, 5.2, 0.85);
  vesselH(scene, 15.4, 1.5, 5.6, M, 5.2, 0.85);
  pipeBetween(scene, -18.4, 1.2, 4.6, -8, 1.2, 0.2, M.pipe, 0.1);
  pipeBetween(scene, -8, 1.2, 0.2, -5.4, 1.35, -2.2, M.pipe, 0.1);
  pipeBetween(scene, -3.2, 1.5, -2.2, 1.4, 2.2, -0.2, M.cyan, 0.09);
  pipeBetween(scene, 1.4, 2.2, -0.2, 8.2, 2.4, -1.2, M.cyan, 0.09);
  pipeBetween(scene, 8.2, 1.4, 1.2, 15.4, 1.5, 3.4, M.pipe, 0.1);
  pipeBetween(scene, 15.4, 1.5, 5.6, 20, 0.7, 6.2, M.yellow, 0.1);

  const flare = flareStack(scene, 20.5, -8, M);
  register(flare, 'flare', 'Flare stack', [0, 10.4, 0]);
  anim.push((t, reduced) => {
    const s = reduced ? 1 : 1 + Math.sin(t * 7) * 0.12;
    flare.userData.flame.scale.set(s, 1 + Math.sin(t * 9) * 0.2, s);
    flare.userData.light.intensity = 14 + Math.sin(t * 8) * 4;
  });
  pipeBetween(scene, 2.2, 2.3, -0.2, 18, 3.4, -7.2, M.pipe, 0.08);

  const muster = new THREE.Group(); scene.add(muster); muster.position.set(2.2, 0, -10.4);
  box(0.12, 1.6, 2.2, M.dark, -1.5, 0.8, 0, muster);
  box(0.12, 1.6, 2.2, M.dark, 1.5, 0.8, 0, muster);
  box(1.2, 1.5, 0.08, M.green, 0, 0.75, 0, muster);
  cyl(0.28, 0.28, 0.7, M.orange, -0.15, 0.35, 0.45, muster);
  cyl(0.28, 0.28, 0.7, M.red, 0.25, 0.35, 0.55, muster);
  register(muster, 'muster', 'Muster gate', [0, 2.6, 0.4]);

  for (let x = -12; x <= 18; x += 6) lampPost(scene, x, 9.2, M, 5);
  tree(scene, -24, -10, M); tree(scene, 24, -12, M); tree(scene, 22, 10, M);

  // Illustrative slug moving along the cyan process line.
  const slug = mesh(new THREE.SphereGeometry(0.16, 10, 8), M.cyan, -5, 2.2, -1, scene);
  slug.castShadow = false;
  anim.push((t, reduced) => {
    if (reduced) return;
    const k = (t * 0.15) % 1;
    slug.position.set(-5 + k * 20, 2.2, -1 + k * 4);
  });

  return { scene, insp, pick, anim };
}

bootLesson({ buildScene, presets: PRESETS, accent: 0xf2b544, ariaLabel: '3D gas processing plant' });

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
        heroView: views[0], simView: views[1], stages: STAGES, accent: 'rgba(242,181,68,.5)',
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
