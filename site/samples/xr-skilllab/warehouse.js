import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {
  std, box, cyl, mesh, noiseTexture, rackBay, forklift, boxTruck, conveyor,
  cartonStack, worker, lampPost, tree, flowArrow, registerFactory, pallet, carton,
} from '../../shared/process-kit.js';
import { attachProcessExplore, bindStageButtons } from '../../shared/process-explore.js';

// Reconstructs the original warehouse End-to-End Process illustration
// (site/assets/process/01-warehouse-safety.png) as a navigable cutaway facility.
// Inspect ids still match content.js. This is a fictional teaching scene.

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const PRESETS = {
  establishing: { t: [0, 2.2, 0], theta: 0.72, phi: 0.92, r: 48 },
  inspection: { t: [0, 1.6, 0], theta: 0.45, phi: 1.18, r: 22 },
  hero: { t: [0, 2.4, 0], theta: 0.68, phi: 0.98, r: 42 },
  receiving: { t: [-18, 1.8, 2], theta: 0.9, phi: 1.15, r: 14 },
  checkin: { t: [-10, 1.6, -1], theta: 0.4, phi: 1.18, r: 12 },
  putaway: { t: [-2, 2.4, -3], theta: 0.2, phi: 1.12, r: 14 },
  picking: { t: [4, 2.2, 1], theta: -0.3, phi: 1.15, r: 13 },
  packing: { t: [11, 1.6, 2], theta: -0.7, phi: 1.18, r: 12 },
  dispatch: { t: [18, 1.8, 1], theta: -1.0, phi: 1.15, r: 14 },
  exit: { t: [2, 1.4, -8.4], theta: 0.1, phi: 1.28, r: 7 },
  spill: { t: [8.5, 0.4, 4.2], theta: 0.5, phi: 1.08, r: 6 },
  rack: { t: [3.2, 3.2, -4.6], theta: -0.4, phi: 1.2, r: 7 },
  forklift: { t: [7.4, 1.1, 3.6], theta: 0.6, phi: 1.22, r: 7 },
  extinguisher: { t: [-12.4, 1.2, 6.4], theta: 1.0, phi: 1.3, r: 5 },
  firstaid: { t: [14.6, 1.5, 6.2], theta: -1.1, phi: 1.3, r: 5 },
  goodrack: { t: [-3.4, 2.2, -5.2], theta: 0.15, phi: 1.25, r: 8 },
  bay01: { t: [-6.6, 2.2, -5.2], theta: 0.15, phi: 1.25, r: 8 },
  bay03: { t: [-0.2, 2.2, -5.2], theta: 0.15, phi: 1.25, r: 8 },
  bay04: { t: [3.2, 2.2, -6.4], theta: -0.2, phi: 1.25, r: 8 },
  bay06: { t: [3.2, 2.2, -2.6], theta: -0.2, phi: 1.25, r: 8 },
  pallets: { t: [-16.5, 0.9, -2.4], theta: 0.5, phi: 1.25, r: 7 },
  dock: { t: [-19.5, 2.0, -1], theta: 0.8, phi: 1.22, r: 9 },
  workbench: { t: [-11.2, 1.1, 6.2], theta: 0.9, phi: 1.25, r: 6 },
};

const STAGES = [
  { id: 'receiving', label: 'Receiving' },
  { id: 'checkin', label: 'Inspection' },
  { id: 'putaway', label: 'Put-away' },
  { id: 'picking', label: 'Picking' },
  { id: 'packing', label: 'Packing' },
  { id: 'dispatch', label: 'Dispatch' },
];

const T = {};
function badgeTex(kind) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = kind === 'check' ? '#42DDC5' : '#F2C46D';
  g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill();
  g.strokeStyle = '#0B1220'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath();
  if (kind === 'check') { g.moveTo(38, 66); g.lineTo(56, 84); g.lineTo(92, 46); }
  else { g.moveTo(42, 42); g.lineTo(86, 86); g.moveTo(86, 42); g.lineTo(42, 86); }
  g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function exitTex() {
  const c = document.createElement('canvas'); c.width = 384; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#0f9d5e'; g.fillRect(0, 0, 384, 128);
  g.fillStyle = '#eafff3'; g.font = 'bold 86px Manrope, Helvetica, Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EXIT', 192, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function buildScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07101c);
  scene.fog = new THREE.FogExp2(0x0b1524, 0.006);
  const insp = {}; const pick = []; const anim = [];
  const register = registerFactory(insp, pick);
  const floorTex = noiseTexture(0x8b9096, 7); floorTex.repeat.set(10, 6);
  const cartonTex = noiseTexture(0xb4885a, 4);
  const M = {
    concrete: std({ map: floorTex, roughness: 0.9 }),
    wall: std({ color: 0x6d7886, roughness: 0.92 }),
    wallLow: std({ color: 0x4a5562, roughness: 0.92 }),
    steel: std({ color: 0x2e4b86, roughness: 0.5, metalness: 0.4 }),
    beam: std({ color: 0xe0772a, roughness: 0.5, metalness: 0.3 }),
    dark: std({ color: 0x2a313c, roughness: 0.6, metalness: 0.35 }),
    carton: std({ map: cartonTex, roughness: 0.85 }),
    wood: std({ color: 0xa07a4c, roughness: 0.9 }),
    yellow: std({ color: 0xf2c600, roughness: 0.5 }),
    hivis: std({ color: 0xf2c600, roughness: 0.5 }),
    navy: std({ color: 0x1d2a3d, roughness: 0.7 }),
    orange: std({ color: 0xe07a3d, roughness: 0.45 }),
    fork: std({ color: 0xe07a3d, roughness: 0.45 }),
    blue: std({ color: 0x2f6fbf, roughness: 0.4, metalness: 0.15 }),
    white: std({ color: 0xe6e9ec, roughness: 0.55 }),
    glass: std({ color: 0x9ec9e8, roughness: 0.15, metalness: 0.1 }),
    tyre: std({ color: 0x1b1d20, roughness: 0.95 }),
    green: std({ color: 0x2c8a57, roughness: 0.85 }),
    red: std({ color: 0xc8302c, roughness: 0.45 }),
    belt: std({ color: 0x3a4450, roughness: 0.6 }),
    lamp: std({ color: 0xfff1d2, emissive: 0xffe3bd, emissiveIntensity: 1.6 }),
    leaf: std({ color: 0x2f6b3a, roughness: 0.8 }),
    skin: std({ color: 0xc68642, roughness: 0.7 }),
  };

  const floor = mesh(new THREE.PlaneGeometry(52, 24), M.concrete, 0, 0, 0); floor.rotation.x = -Math.PI / 2;
  const yard = mesh(new THREE.PlaneGeometry(70, 36), std({ color: 0x1a2433, roughness: 0.95 }), 0, -0.02, 0); yard.rotation.x = -Math.PI / 2;
  // Cutaway shell matching the illustration: back wall, short returns, open front.
  box(50, 7.2, 0.28, M.wall, 0, 3.6, -10.2);
  box(0.28, 7.2, 18, M.wall, -24.6, 3.6, -1.2);
  box(0.28, 7.2, 18, M.wall, 24.6, 3.6, -1.2);
  box(50, 0.18, 18, std({ color: 0x1a2029, roughness: 1 }), 0, 7.3, -1.2);
  for (let x = -20; x <= 20; x += 8) {
    box(1.6, 0.08, 0.28, M.lamp, x, 6.9, -1);
    const pl = new THREE.PointLight(0xffd7a6, 55, 22, 2); pl.position.set(x, 6.6, -1); scene.add(pl);
  }
  scene.add(new THREE.HemisphereLight(0xd5e2f2, 0x2a3140, 0.95));
  const sun = new THREE.DirectionalLight(0xffe6c6, 2.4);
  sun.position.set(10, 18, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 22, bottom: -22, near: 1, far: 70 });
  sun.shadow.bias = -0.0004; scene.add(sun); scene.add(sun.target);

  // Floor flow arrows from receiving to dispatch, as in the illustration.
  [[-16, 1.2, 0], [-10, 1.2, 0], [-4, 1.2, 0], [2, 1.2, 0], [8, 1.2, 0], [14, 1.2, 0]].forEach(([x, z, r]) => flowArrow(scene, x, z, r));
  const walk = mesh(new THREE.PlaneGeometry(40, 1.6), M.green, 2, 0.02, 4.2); walk.rotation.x = -Math.PI / 2;

  // Receiving dock
  const dock = new THREE.Group(); scene.add(dock); dock.position.set(-20.2, 0, -1);
  box(4.2, 4.4, 0.12, std({ color: 0x5d6673, roughness: 0.55, metalness: 0.3 }), 0, 2.2, -8.9, dock);
  box(5.2, 0.35, 3.2, M.dark, 1.2, 0.2, 4.6, dock);
  boxTruck(scene, -22.4, 5.4, M, Math.PI / 2, M.blue);
  cartonStack(scene, -17.2, -3.2, M, 5);
  cartonStack(scene, -15.6, -2.4, M, 3);
  worker(scene, -18.4, 1.6, M, 0.4);
  register(dock, 'dock', 'Loading dock', [0, 4.6, -8]);

  const pallets = new THREE.Group(); scene.add(pallets);
  cartonStack(pallets, -16.4, -2.2, M, 4);
  cartonStack(pallets, -15.0, -1.4, M, 2);
  register(pallets, 'pallets', 'Floor-stacked pallets', [-15.6, 1.6, -1.8]);

  // Inspection and check-in
  const bench = new THREE.Group(); scene.add(bench); bench.position.set(-11.2, 0, 6.2);
  box(2.4, 0.1, 0.9, M.wood, 0, 0.9, 0, bench);
  box(0.08, 0.9, 0.08, M.dark, -1.0, 0.45, 0.3, bench);
  box(0.08, 0.9, 0.08, M.dark, 1.0, 0.45, 0.3, bench);
  box(0.7, 0.45, 0.06, M.glass, 0.4, 1.25, -0.2, bench);
  register(bench, 'workbench', 'Workbench', [0, 1.8, 0]);
  conveyor(scene, -9.4, 0, 0.4, 5.2, M, 0);
  worker(scene, -10.2, 1.6, M, 0.2);
  worker(scene, -8.4, -0.6, M, -0.4);
  box(3.2, 2.4, 2.4, M.wallLow, -11.6, 3.6, -6.4); // mezzanine office
  box(2.8, 0.9, 0.08, M.glass, -11.6, 3.8, -5.15);

  const ext = new THREE.Group(); scene.add(ext); ext.position.set(-12.4, 0, 6.4);
  cyl(0.09, 0.09, 0.55, M.red, 0, 1.0, 0, ext);
  register(ext, 'extinguisher', 'Fire extinguisher', [0, 1.7, 0]);

  // Put-away / high-bay storage — back row bays 01-03
  const bay01 = rackBay(scene, -6.6, -5.2, M, 4); register(bay01, 'bay01', 'Rack bay 01', [0, 4.6, 0]);
  const bay02 = rackBay(scene, -3.4, -5.2, M, 4); register(bay02, 'goodrack', 'Rack bay 02', [0, 4.6, 0]);
  const bay03 = rackBay(scene, -0.2, -5.2, M, 4); register(bay03, 'bay03', 'Rack bay 03', [0, 4.6, 0]);
  rackBay(scene, -6.6, -7.4, M, 4);
  rackBay(scene, -3.4, -7.4, M, 4);
  rackBay(scene, -0.2, -7.4, M, 4);
  forklift(scene, -4.8, -2.6, M, 0.1);
  worker(scene, -2.2, -2.8, M, 1.2);

  // Picking row — bays 04-06, unstable load on bay 05
  const bay04 = rackBay(scene, 3.2, -6.4, M, 4); register(bay04, 'bay04', 'Rack bay 04', [0, 4.6, 0]);
  const rack = rackBay(scene, 3.2, -4.6, M, 4, true); register(rack, 'rack', 'Rack bay 05', [0, 4.6, 0]);
  const bay06 = rackBay(scene, 3.2, -2.6, M, 4); register(bay06, 'bay06', 'Rack bay 06', [0, 4.6, 0]);
  rackBay(scene, 5.4, -6.4, M, 4);
  rackBay(scene, 5.4, -4.6, M, 4);
  rackBay(scene, 5.4, -2.6, M, 4);
  rackBay(scene, 7.6, -6.4, M, 4);
  rackBay(scene, 7.6, -4.6, M, 4);
  rackBay(scene, -6.6, -3.0, M, 3);
  rackBay(scene, -3.4, -3.0, M, 3);

  const fork = forklift(scene, 7.4, 3.6, M, -0.4);
  register(fork, 'forklift', 'Forklift', [0, 2.4, 0]);
  anim.push((t, reduced) => { if (!reduced) fork.position.x = 7.4 + Math.sin(t * 0.6) * 0.35; });

  const spill = new THREE.Group(); scene.add(spill); spill.position.set(8.5, 0, 4.2);
  const puddle = mesh(new THREE.CircleGeometry(0.7, 24), new THREE.MeshStandardMaterial({ color: 0x3b4b53, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.85 }), 0, 0.03, 0, spill);
  puddle.rotation.x = -Math.PI / 2;
  register(spill, 'spill', 'Pedestrian walkway', [0, 0.6, 0]);

  // Packing
  conveyor(scene, 11.2, 0, 1.4, 6.4, M, 0);
  [[9.4, 3.4], [11.2, 3.4], [13.0, 3.4]].forEach(([x, z]) => {
    box(1.6, 0.1, 0.8, M.wood, x, 0.9, z);
    carton(scene, x, 1.12, z, M);
  });
  worker(scene, 10.4, 2.4, M, 0.3);
  worker(scene, 12.6, 2.5, M, -0.2);
  cartonStack(scene, 12.8, -0.6, M, 4);

  // Dispatch
  boxTruck(scene, 21.6, 4.8, M, -Math.PI / 2, M.blue);
  forklift(scene, 17.2, 2.2, M, 1.2);
  worker(scene, 18.6, 0.4, M, -0.6);
  buildingBooth(scene, 16.4, 6.6, M);
  const aid = new THREE.Group(); scene.add(aid); aid.position.set(14.6, 0, 6.2);
  box(0.14, 0.6, 0.5, M.white, 0, 1.5, 0, aid);
  register(aid, 'firstaid', 'First-aid station', [0, 2.2, 0]);

  // Blocked emergency exit on the back wall, cartons in front.
  const exit = new THREE.Group(); scene.add(exit); exit.position.set(2, 0, -10.05);
  box(1.3, 2.3, 0.1, M.dark, 0, 1.15, 0, exit);
  const sign = mesh(new THREE.PlaneGeometry(0.95, 0.32), new THREE.MeshStandardMaterial({ map: exitTex(), emissive: 0xffffff, emissiveMap: exitTex(), emissiveIntensity: 0.8 }), 0, 2.55, 0.08, exit);
  sign.castShadow = false;
  cartonStack(exit, -0.2, 0.7, M, 3);
  register(exit, 'exit', 'Emergency exit', [0, 2.8, 0.4]);

  lampPost(scene, -23, 8, M, 5);
  lampPost(scene, 23, 8, M, 5);
  tree(scene, 26, 6, M); tree(scene, 27.2, 3.5, M); tree(scene, -26.5, 7, M);

  // Illustrative carton travel on the packing conveyor.
  const movers = [];
  for (let i = 0; i < 4; i++) {
    const c = carton(scene, 8.4 + i * 1.4, 0.95, 1.4, M);
    movers.push(c);
  }
  anim.push((t, reduced) => {
    if (reduced) return;
    movers.forEach((c, i) => { c.position.x = 8.2 + ((t * 0.7 + i * 1.5) % 6.2); });
  });

  return { scene, insp, pick, anim, fork };
}

function buildingBooth(scene, x, z, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(2.2, 2.2, 2.0, M.wallLow, 0, 1.1, 0, g);
  box(1.2, 0.7, 0.06, M.glass, 0, 1.4, 1.02, g);
  return g;
}

class Orbit {
  constructor(cam, el) {
    this.cam = cam; this.el = el; this.cur = { theta: .3, phi: 1.12, r: 21 }; this.goal = { ...this.cur };
    this.target = new THREE.Vector3(0, 1.2, -1.5); this.goalTarget = this.target.clone();
    this.limits = { rMin: 3.2, rMax: 92, phiMin: .28, phiMax: 1.48 }; this.enabled = false; this.par = { x: 0, y: 0 }; this.parGoal = { x: 0, y: 0 }; this.auto = 0; this.tween = null; this.reduced = false;
    this.ptrs = new Map(); this.pinch = 0;
    el.addEventListener('pointerdown', e => { this.ptrs.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); if (this.ptrs.size === 2) this.pinch = this.dist(); });
    el.addEventListener('pointermove', e => { if (!this.ptrs.has(e.pointerId)) return; const p = this.ptrs.get(e.pointerId); const dx = e.clientX - p[0], dy = e.clientY - p[1]; this.ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (!this.enabled || this.tween) return; if (this.ptrs.size === 2) { const d = this.dist(); if (this.pinch) this.zoom(Math.pow(.995, d - this.pinch)); this.pinch = d; return; } this.goal.theta -= dx * .005; this.goal.phi = this.clampPhi(this.goal.phi - dy * .004); });
    const up = e => { this.ptrs.delete(e.pointerId); this.pinch = 0; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { if (!this.enabled) return; e.preventDefault(); this.zoom(Math.pow(1.0015, e.deltaY)); }, { passive: false });
    el.addEventListener('keydown', e => { if (!this.enabled || this.tween) return; const k = e.key; if (k === 'ArrowLeft') this.goal.theta += .12; else if (k === 'ArrowRight') this.goal.theta -= .12; else if (k === 'ArrowUp') this.goal.phi = this.clampPhi(this.goal.phi - .08); else if (k === 'ArrowDown') this.goal.phi = this.clampPhi(this.goal.phi + .08); else if (k === '+' || k === '=') this.zoom(.85); else if (k === '-' || k === '_') this.zoom(1.18); else return; e.preventDefault(); });
  }
  dist() { const a = [...this.ptrs.values()]; return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }
  clampPhi(p) { return Math.min(this.limits.phiMax, Math.max(this.limits.phiMin, p)); }
  zoom(f) { this.goal.r = Math.min(this.limits.rMax, Math.max(this.limits.rMin, this.goal.r * f)); }
  set(p) { this.tween = null; this.cur = { theta: p.theta, phi: p.phi, r: p.r }; this.goal = { ...this.cur }; this.target.set(...p.t); this.goalTarget.copy(this.target); this.apply(); }
  tweenTo(p, ms) {
    if (this.reduced || ms <= 0) { this.set(p); return Promise.resolve(); }
    return new Promise(res => { const from = { ...this.cur, t: this.target.clone() }; let dth = p.theta - from.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth)); this.tween = { from, to: { theta: from.theta + dth, phi: p.phi, r: p.r, t: new THREE.Vector3(...p.t) }, start: performance.now(), ms, res }; });
  }
  update(dt) {
    if (this.tween) { const tw = this.tween, k = ease(Math.min(1, (performance.now() - tw.start) / tw.ms)); this.cur.theta = tw.from.theta + (tw.to.theta - tw.from.theta) * k; this.cur.phi = tw.from.phi + (tw.to.phi - tw.from.phi) * k; this.cur.r = tw.from.r + (tw.to.r - tw.from.r) * k; this.target.lerpVectors(tw.from.t, tw.to.t, k); this.goal = { ...this.cur }; this.goalTarget.copy(this.target); if (k >= 1) { this.tween = null; tw.res(); } }
    else { if (this.auto && !this.reduced) this.goal.theta += this.auto * dt; const a = 1 - Math.pow(.002, dt); this.par.x += (this.parGoal.x - this.par.x) * a; this.par.y += (this.parGoal.y - this.par.y) * a; this.cur.theta += (this.goal.theta - this.cur.theta) * a; this.cur.phi += (this.goal.phi - this.cur.phi) * a; this.cur.r += (this.goal.r - this.cur.r) * a; this.target.lerp(this.goalTarget, a); }
    this.apply();
  }
  apply() { const { theta, phi, r } = this.cur, t = this.target, th = theta + this.par.x, ph = this.clampPhi(phi + this.par.y); this.cam.position.set(t.x + r * Math.sin(ph) * Math.sin(th), t.y + r * Math.cos(ph), t.z + r * Math.sin(ph) * Math.cos(th)); this.cam.lookAt(t); }
}

class View {
  constructor(opts = {}) {
    this.opts = opts;
    const canvas = document.createElement('canvas'); canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none;border-radius:inherit';
    canvas.tabIndex = 0; canvas.setAttribute('aria-label', opts.ariaLabel || '3D warehouse scene'); canvas.setAttribute('role', 'img');
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); this.renderer.outputColorSpace = THREE.SRGBColorSpace; this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.28;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const b = buildScene(); Object.assign(this, b);
    this.camera = new THREE.PerspectiveCamera(42, 1, .1, 280); this.controls = new Orbit(this.camera, canvas); this.controls.set(PRESETS.hero);
    this.ray = new THREE.Raycaster(); this.ptr = new THREE.Vector2(); this.hover = null; this.focused = null; this.active = false; this.clock = new THREE.Clock(); this.t = 0; this.pulses = [];
    this.ro = new ResizeObserver(() => this.resize());
    let down = null;
    canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
    canvas.addEventListener('pointerup', e => { if (!down) return; const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]); const dt = performance.now() - down[2]; down = null; if (moved < 6 && dt < 600 && this.controls.enabled && !this.controls.tween) { const id = this.pickAt(e); if (id && this.onInspect) this.onInspect(id); } });
    canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !this.controls.enabled || e.buttons) { if (this.hover) this.setHover(null); return; } const id = this.pickAt(e); const r = canvas.getBoundingClientRect(); this.setHover(id, e.clientX - r.left, e.clientY - r.top); });
    canvas.addEventListener('pointerleave', () => this.setHover(null));
    const loop = () => { this.raf = requestAnimationFrame(loop); const dt = Math.min(.05, this.clock.getDelta()); if (!this.active) return; this.t += dt; this.controls.update(dt); this.anim.forEach(f => f(this.t, this.controls.reduced)); this.tickPulses(dt); this.renderer.render(this.scene, this.camera); };
    loop();
  }
  mount(host) { if (this.canvas.parentElement !== host) host.appendChild(this.canvas); this.ro.disconnect(); this.ro.observe(host); this.resize(); }
  resize() { const h = this.canvas.parentElement; if (!h) return; const w = h.clientWidth, hh = h.clientHeight; if (!w || !hh) return; this.renderer.setSize(w, hh, false); this.camera.aspect = w / hh; this.camera.updateProjectionMatrix(); }
  pickAt(e) { const r = this.canvas.getBoundingClientRect(); this.ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); this.ray.setFromCamera(this.ptr, this.camera); const hit = this.ray.intersectObjects(this.pick, false)[0]; return hit ? hit.object.userData.inspectId : null; }
  tint(id, hex, k) { const it = this.insp[id]; if (!it) return; it.group.traverse(o => { if (!o.isMesh) return; (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (!m.emissive || !m.userData.base) return; if (hex == null) { m.emissive.setHex(m.userData.base.e); m.emissiveIntensity = m.userData.base.i; } else { m.emissive.setHex(hex); m.emissiveIntensity = k; } }); }); }
  setHover(id, x, y) { if (this.hover && this.hover !== id && this.hover !== this.focused) this.tint(this.hover, null); if (id && id !== this.focused) this.tint(id, 0x84bfff, .22); this.hover = id; this.canvas.style.cursor = id ? 'pointer' : 'grab'; if (this.onHover) this.onHover(id ? { id, label: this.insp[id].label, x, y } : null); }
  focus(id) { if (this.focused) this.tint(this.focused, null); this.focused = id; if (id) this.tint(id, 0x42ddc5, .11); }
  setBadge(id, kind) { const it = this.insp[id]; if (!it) return; if (it.badge) { it.group.remove(it.badge); it.badge = null; } if (!kind) return; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex(kind), depthTest: false, transparent: true })); s.scale.set(.55, .55, 1); s.position.copy(it.badgeOffset); s.renderOrder = 10; it.group.add(s); it.badge = s; }
  clearBadges() { Object.keys(this.insp).forEach(id => this.setBadge(id, null)); this.focus(null); }
  pulseZone(id) { const it = this.insp[id]; if (!it) return; const p = new THREE.Vector3(); it.group.getWorldPosition(p); const m = new THREE.Mesh(new THREE.RingGeometry(.6, 2.6, 48), new THREE.MeshBasicMaterial({ color: 0x42ddc5, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .03, p.z); m.renderOrder = 5; this.scene.add(m); this.pulses.push({ m, t: 0 }); }
  tickPulses(dt) { this.pulses = this.pulses.filter(p => { p.t += dt; const k = p.t / 4; if (k >= 1) { this.scene.remove(p.m); return false; } const w = Math.sin(k * Math.PI * 3) * .5 + .5; p.m.material.opacity = .22 * w * (1 - k); p.m.scale.setScalar(1 + k * .6); return true; }); }
  preset(name, ms) { return this.controls.tweenTo(PRESETS[name] || PRESETS.inspection, ms); }
  setPreset(name) { this.controls.set(PRESETS[name] || PRESETS.hero); }
  setReduced(v) { this.controls.reduced = v; }
}

const views = [];
window.XRWarehouse = {
  createView: (opts) => {
    try {
      const v = new View(opts);
      views.push(v);
      if (views.length >= 2) {
        attachProcessExplore({
          heroView: views[0],
          simView: views[1],
          stages: STAGES,
          accent: 'rgba(66,221,197,.5)',
          simHost: () => document.querySelector('[data-screen-label="Simulation"]'),
        });
        bindStageButtons(() => {
          const start = [...document.querySelectorAll('button')].find((b) => /Start the Simulation|Try the Simulation|Launch full screen/i.test(b.textContent || ''));
          if (start) start.click();
        });
      }
      return v;
    } catch (e) { console.warn('WebGL unavailable', e); return null; }
  },
  PRESETS,
};
window.dispatchEvent(new Event('xrwarehouse-ready'));
