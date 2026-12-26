import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// Connected six-stage warehouse. Scoring lives in content.js.
// Animations are illustrative process motion, not live operational data.

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const STAGE_X = { receiving: -30, inspection: -18, storage: -4, picking: 8, packing: 20, dispatch: 32 };
const PRESETS = {
  establishing: { t: [0, 2.2, 0], theta: 0.72, phi: 0.92, r: 58 },
  inspection: { t: [0, 2.4, 0], theta: 0.55, phi: 1.05, r: 52 },
  hero: { t: [0, 2.6, 0], theta: 0.62, phi: 0.98, r: 54 },
  overview: { t: [0, 2.2, 0], theta: 0.68, phi: 0.9, r: 56 },
  receiving: { t: [-30, 1.6, -1], theta: 0.35, phi: 1.22, r: 16 },
  inspectionStage: { t: [-18, 1.5, 0], theta: 0.28, phi: 1.24, r: 14 },
  storage: { t: [-4, 2.2, -1], theta: 0.22, phi: 1.2, r: 16 },
  picking: { t: [8, 1.8, 0], theta: 0.3, phi: 1.22, r: 15 },
  packing: { t: [20, 1.6, 0], theta: 0.26, phi: 1.24, r: 14 },
  dispatch: { t: [32, 1.6, -1], theta: -0.2, phi: 1.22, r: 16 },
  chocks: { t: [-33.5, 0.8, -8.2], theta: 0.2, phi: 1.28, r: 7 },
  reverse: { t: [-28, 1.1, -6], theta: 0.4, phi: 1.2, r: 8 },
  damage: { t: [-19.2, 1.2, 1.4], theta: 0.3, phi: 1.25, r: 6 },
  scanner: { t: [-16.5, 0.4, 4.2], theta: 0.5, phi: 1.1, r: 6 },
  rack: { t: [-1.2, 3.2, -6.4], theta: 0.15, phi: 1.22, r: 8 },
  aisle: { t: [-4, 0.6, 0.4], theta: 0.2, phi: 1.15, r: 8 },
  forklift: { t: [8.4, 1.1, 2.6], theta: 0.55, phi: 1.22, r: 7 },
  climb: { t: [10.6, 2.6, -5.8], theta: -0.4, phi: 1.2, r: 7 },
  spill: { t: [18.4, 0.3, 4.4], theta: 0.45, phi: 1.08, r: 6 },
  conveyor: { t: [21.2, 1.1, 0.2], theta: 0.2, phi: 1.22, r: 7 },
  exit: { t: [28.4, 1.3, -10.2], theta: 0.1, phi: 1.28, r: 6.5 },
  gap: { t: [35.2, 0.8, -8.4], theta: -0.15, phi: 1.25, r: 7 },
  inboundTruck: { t: [-34.5, 1.6, -10], theta: 0.15, phi: 1.2, r: 10 },
  inboundDock: { t: [-32, 2, -11], theta: 0.1, phi: 1.22, r: 9 },
  palletJack: { t: [-27.4, 0.8, -4.2], theta: 0.4, phi: 1.25, r: 6 },
  inspectBench: { t: [-19, 1.2, 1.2], theta: 0.25, phi: 1.25, r: 6.5 },
  checkinDesk: { t: [-15.2, 1.2, -2.4], theta: 0.2, phi: 1.25, r: 6.5 },
  storageRack: { t: [-6.5, 2.4, -6.2], theta: 0.12, phi: 1.22, r: 10 },
  storageForklift: { t: [-5.5, 1.1, 1.8], theta: 0.4, phi: 1.22, r: 7 },
  pickCart: { t: [6.2, 0.9, 3.4], theta: 0.45, phi: 1.25, r: 6 },
  picker: { t: [7.4, 1.2, -1.2], theta: 0.3, phi: 1.25, r: 6 },
  packBench: { t: [18.2, 1.1, -2.2], theta: 0.25, phi: 1.25, r: 6.5 },
  packConveyor: { t: [21, 1.1, 0.4], theta: 0.18, phi: 1.22, r: 8 },
  outboundDock: { t: [34.5, 2, -11], theta: -0.1, phi: 1.22, r: 9 },
  outboundTruck: { t: [36.2, 1.6, -10], theta: -0.15, phi: 1.2, r: 10 },
  staging: { t: [30.4, 1, -3.2], theta: 0.2, phi: 1.22, r: 7 },
};

const T = {};
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tex(c, repeat, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); } t.anisotropy = 4; return t; }
function labelTex(text, bg = '#111C2E', fg = '#42DDC5') {
  const c = cv(512, 128), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.fillStyle = fg; g.font = 'bold 52px Manrope, Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 68);
  return tex(c);
}
function buildTextures() {
  if (T.ready) return; T.ready = true;
  const R = prng(7);
  { const c = cv(512, 512), g = c.getContext('2d'); g.fillStyle = '#8b8e91'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) { const v = R() < .5 ? 30 : 235; g.fillStyle = `rgba(${v},${v},${v},${.02 + R() * .07})`; g.fillRect(R() * 512, R() * 512, 1 + R() * 2.5, 1 + R() * 2.5); }
    T.concrete = tex(c, 10); T.concreteBump = tex(c, 10, false); }
  { const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = '#b4885a'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#8f6a42'; g.fillRect(112, 0, 32, 256); T.carton = tex(c); }
  { const c = cv(128, 512), g = c.getContext('2d'); for (let y = 0; y < 512; y += 28) { g.fillStyle = y / 28 % 2 ? '#6a7380' : '#5d6673'; g.fillRect(0, y, 128, 28); } T.slats = tex(c); }
  { const c = cv(64, 256), g = c.getContext('2d'); g.fillStyle = '#f2c600'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#1b1b1b'; for (let y = -64; y < 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y - 32); g.lineTo(64, y); g.lineTo(0, y + 32); g.fill(); } T.stripe = tex(c, 1); }
  { const c = cv(384, 128), g = c.getContext('2d'); g.fillStyle = '#0f9d5e'; g.fillRect(0, 0, 384, 128); g.fillStyle = '#eafff3'; g.font = 'bold 86px Manrope, Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EXIT', 192, 68); T.exit = tex(c); }
  { const c = cv(256, 256), g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); T.blob = tex(c, 0, false); }
  T.badge = {}; T.badgeTex = kind => T.badge[kind] || (T.badge[kind] = (() => { const c = cv(128, 128), g = c.getContext('2d'); g.fillStyle = kind === 'check' ? '#42DDC5' : '#F2C46D'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill(); g.strokeStyle = '#0B1220'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); if (kind === 'check') { g.moveTo(38, 66); g.lineTo(56, 84); g.lineTo(92, 46); } else { g.moveTo(42, 42); g.lineTo(86, 86); g.moveTo(86, 42); g.lineTo(42, 86); } g.stroke(); return tex(c); })());
  T.stage = {
    receiving: labelTex('1  RECEIVING'),
    inspection: labelTex('2  INSPECTION'),
    storage: labelTex('3  STORAGE'),
    picking: labelTex('4  PICKING'),
    packing: labelTex('5  PACKING'),
    dispatch: labelTex('6  DISPATCH'),
  };
}

function buildScene() {
  buildTextures();
  const R = prng(42);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b1220); scene.fog = new THREE.FogExp2(0x141b29, 0.0075);
  const std = (p) => new THREE.MeshStandardMaterial(Object.assign({ roughness: .75, metalness: 0 }, p));
  const M = {
    concrete: std({ map: T.concrete, bumpMap: T.concreteBump, bumpScale: .015, roughness: .9 }),
    wall: std({ color: 0x4b5767, roughness: .95 }), wallLow: std({ color: 0x38424f, roughness: .95 }), ceiling: std({ color: 0x1a2029, roughness: 1 }),
    steel: std({ color: 0x2e4b86, roughness: .55, metalness: .35 }), beam: std({ color: 0xe0772a, roughness: .55, metalness: .3 }),
    darkSteel: std({ color: 0x2a313c, roughness: .6, metalness: .4 }), chrome: std({ color: 0xb9c2cc, roughness: .3, metalness: .8 }),
    carton: std({ map: T.carton, roughness: .85 }), wood: std({ color: 0xa07a4c, roughness: .9 }),
    hivis: std({ color: 0xf2c600, roughness: .5 }), black: std({ color: 0x15171a, roughness: .7 }), tyre: std({ color: 0x1b1d20, roughness: .95 }),
    green: std({ color: 0x2c8a57, roughness: .85 }), yellowLine: std({ color: 0xf0c419, roughness: .8 }), white: std({ color: 0xe6e9ec, roughness: .6 }),
    stripe: std({ map: T.stripe, roughness: .6 }), slats: std({ map: T.slats, roughness: .6, metalness: .3 }), red: std({ color: 0xc8302c, roughness: .45, metalness: .1 }),
    grey: std({ color: 0x6b7684, roughness: .6, metalness: .2 }), navy: std({ color: 0x1d3a5f, roughness: .55, metalness: .2 }),
    orange: std({ color: 0xd06a2b, roughness: .55 }), fixture: std({ color: 0xffffff, emissive: 0xffe3bd, emissiveIntensity: 2.1 }),
    spill: new THREE.MeshStandardMaterial({ color: 0x3b4b53, roughness: .08, metalness: .15, transparent: true, opacity: .85 }),
    blob: new THREE.MeshBasicMaterial({ map: T.blob, transparent: true, depthWrite: false }),
    glass: std({ color: 0x8fb4d6, roughness: .15, metalness: .4, transparent: true, opacity: .45 }),
  };
  const geo = {
    box: new THREE.BoxGeometry(1, 1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 16),
    wheel: new THREE.CylinderGeometry(1, 1, 1, 14),
  };
  const insp = {}; const pick = []; const anim = [];
  const mesh = (g, mat, x = 0, y = 0, z = 0, parent = scene, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, parent) => mesh(geo.box, mat, x, y, z, parent, w, h, d);
  const blob = (w, d, x, z, parent = scene) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M.blob); m.rotation.x = -Math.PI / 2; m.position.set(x, .006, z); m.renderOrder = 1; parent.add(m); return m; };
  const floorPlane = (w, d, mat, x, z, y = .01, parent = scene) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; parent.add(m); return m; };
  function register(group, id, label, badgeOffset) {
    group.userData.inspectId = id;
    group.traverse(o => { if (o.isMesh) { const mats = Array.isArray(o.material) ? o.material : [o.material]; const cl = mats.map(m => { const c = m.clone(); c.userData.base = { e: c.emissive ? c.emissive.getHex() : 0, i: c.emissiveIntensity || 1 }; return c; }); o.material = Array.isArray(o.material) ? cl : cl[0]; o.userData.inspectId = id; pick.push(o); } });
    insp[id] = { group, label, badgeOffset: new THREE.Vector3(...badgeOffset), badge: null };
  }
  function palletLoad(parent, x, y, z, high = 2, lean = false) {
    const pg = new THREE.Group(); pg.position.set(x, y, z); parent.add(pg);
    box(1.2, .14, 1, M.wood, 0, .07, 0, pg);
    const st = new THREE.Group(); pg.add(st);
    for (let h = 0; h < high; h++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const m = box(.54, .38, .44, M.carton, (i - .5) * .56, .33 + h * .4, (j - .5) * .46, st); m.rotation.y = (R() - .5) * .05; }
    if (lean) { st.rotation.x = .17; st.rotation.z = -.08; st.position.set(.18, .02, .42); }
    return pg;
  }
  function truck(parent, color) {
    const g = new THREE.Group(); parent.add(g);
    box(2.4, 2.4, 6.4, color, 0, 1.5, 0, g);
    box(2.3, 1.5, 1.8, M.navy, 0, 1.15, 3.7, g);
    box(2.1, .7, .08, M.glass, 0, 1.45, 4.55, g);
    [[-1.05, 2.2], [1.05, 2.2], [-1.05, -2.2], [1.05, -2.2], [-1.05, -0.4], [1.05, -0.4]].forEach(([x, z]) => { const w = mesh(geo.wheel, M.tyre, x, .42, z, g, .42, .28, .42); w.rotation.z = Math.PI / 2; });
    return g;
  }
  function forkliftMesh(parent) {
    const g = new THREE.Group(); parent.add(g);
    box(1.1, .55, 1.6, M.hivis, 0, .55, .1, g); box(1.1, .7, .55, M.hivis, 0, .62, .85, g);
    box(.5, .14, .5, M.black, 0, .95, .35, g);
    [[-.5, -.55], [.5, -.55], [-.5, .7], [.5, .7]].forEach(([x, z]) => box(.06, 1.35, .06, M.black, x, 1.5, z, g));
    box(1.1, .06, 1.4, M.black, 0, 2.15, .07, g);
    [-.36, .36].forEach(x => box(.09, 2.5, .12, M.darkSteel, x, 1.25, -.95, g));
    [-.26, .26].forEach(x => box(.12, .05, 1.1, M.grey, x, .08, -1.6, g));
    [[-.6, -.6], [.6, -.6], [-.6, .7], [.6, .7]].forEach(([x, z]) => { const w = mesh(geo.wheel, M.tyre, x, .3, z, g, .3, .24, .3); w.rotation.z = Math.PI / 2; });
    const beacon = mesh(geo.cyl, new THREE.MeshStandardMaterial({ color: 0xf2a33a, emissive: 0xf2a33a, emissiveIntensity: .6 }), 0, 2.25, .55, g, .08, .14, .08);
    blob(2.2, 3.4, 0, 0, g);
    return { g, beacon };
  }
  function worker(parent, x, z, shirt = M.hivis) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    mesh(geo.cyl, shirt, 0, 1.05, 0, g, .22, .7, .18);
    mesh(geo.cyl, M.navy, 0, .45, 0, g, .16, .7, .14);
    mesh(new THREE.SphereGeometry(.16, 12, 10), M.white, 0, 1.52, 0, g);
    return g;
  }
  function rackRun(x, z, rotY, bays, ids) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g);
    const bw = 2.6, n = bays;
    const uprightCount = (n + 1) * 2;
    const uprights = new THREE.InstancedMesh(geo.box, M.steel, uprightCount);
    uprights.castShadow = true; uprights.receiveShadow = true; g.add(uprights);
    const dummy = new THREE.Object3D();
    let ui = 0;
    for (let i = 0; i <= n; i++) {
      [.48, -.48].forEach(zz => { dummy.position.set(i * bw, 2.4, zz); dummy.scale.set(.1, 4.8, .1); dummy.updateMatrix(); uprights.setMatrixAt(ui++, dummy.matrix); });
    }
    uprights.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < n; i++) {
      const bg = new THREE.Group(); bg.position.set(i * bw + bw / 2, 0, 0); g.add(bg);
      [1.6, 3.2].forEach(y => { box(bw - .12, .1, .08, M.beam, 0, y, .48, bg); box(bw - .12, .1, .08, M.beam, 0, y, -.48, bg); });
      palletLoad(bg, -.6, 0, 0, 2); palletLoad(bg, .6, 0, 0, 2);
      palletLoad(bg, -.6, 1.66, 0, 2); palletLoad(bg, .6, 1.66, 0, ids && ids.leanBay === i ? 3 : 2, ids && ids.leanBay === i);
      if (ids && ids.bay === i) register(bg, ids.bayId, ids.bayLabel, [0, 5.1, .6]);
    }
    if (ids && ids.rackId) register(g, ids.rackId, ids.rackLabel, [n * bw / 2, 5.2, .7]);
    blob(n * bw + 1.2, 2.2, n * bw / 2, 0, g);
    return g;
  }

  const floor = floorPlane(78, 30, M.concrete, 0, 0, 0); floor.receiveShadow = true;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(76, 8), M.wall); back.position.set(0, 4, -14); back.receiveShadow = true; scene.add(back);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(76, 8), M.wall); front.rotation.y = Math.PI; front.position.set(0, 4, 14); scene.add(front);
  const left = new THREE.Mesh(new THREE.PlaneGeometry(28, 8), M.wall); left.rotation.y = Math.PI / 2; left.position.set(-38, 4, 0); scene.add(left);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(28, 8), M.wall); right.rotation.y = -Math.PI / 2; right.position.set(38, 4, 0); scene.add(right);
  [[0, .55, -13.98, 76, 0], [0, .55, 13.98, 76, Math.PI], [-37.98, .55, 0, 28, Math.PI / 2], [37.98, .55, 0, 28, -Math.PI / 2]].forEach(([x, y, z, w, ry]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.1), M.wallLow); m.rotation.y = ry; m.position.set(x, y, z); scene.add(m); });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(78, 30), M.ceiling); ceil.rotation.x = Math.PI / 2; ceil.position.y = 8; scene.add(ceil);
  for (let x = -30; x <= 30; x += 12) box(.22, .22, 28, M.darkSteel, x, 7.8, 0);
  for (let x = -32; x <= 32; x += 8) for (let z of [-8, 0, 8]) { box(1.6, .08, .28, M.fixture, x, 7.45, z); }

  scene.add(new THREE.HemisphereLight(0xc9d4e4, 0x2a2421, .55));
  const sun = new THREE.DirectionalLight(0xffe6c6, 2.1); sun.position.set(10, 18, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 24, bottom: -24, near: 1, far: 70 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun); scene.add(sun.target);

  floorPlane(70, 1.5, M.green, 0, 6.2);
  floorPlane(70, .08, M.yellowLine, 0, 6.95, .012); floorPlane(70, .08, M.yellowLine, 0, 5.45, .012);
  floorPlane(70, .1, M.yellowLine, 0, -2.4, .012);
  Object.entries(STAGE_X).forEach(([id, x]) => {
    floorPlane(10.5, 22, new THREE.MeshStandardMaterial({ color: 0x1a2738, transparent: true, opacity: .18, roughness: 1 }), x, 0, .008);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshStandardMaterial({ map: T.stage[id], roughness: .6 }));
    sign.position.set(x, 6.4, -13.7); scene.add(sign);
  });

  // Receiving
  { const g = new THREE.Group(); scene.add(g);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), M.slats); door.position.set(-32, 2.2, -13.95); g.add(door);
    box(.18, 4.6, .12, M.stripe, -34.3, 2.3, -13.9, g); box(.18, 4.6, .12, M.stripe, -29.7, 2.3, -13.9, g);
    register(g, 'inboundDock', 'Receiving dock', [-32, 5, -13.2]); }
  { const g = new THREE.Group(); g.position.set(-34.6, 0, -10.4); scene.add(g); truck(g, M.orange); register(g, 'inboundTruck', 'Inbound delivery truck', [0, 3.2, 0]); }
  { const g = new THREE.Group(); scene.add(g);
    box(.55, .18, .35, M.hivis, -33.8, .12, -8.3, g); box(.55, .18, .35, M.hivis, -32.4, .12, -8.3, g);
    register(g, 'chocks', 'Inbound trailer wheels', [-33.1, 1.1, -8.1]); }
  { const g = new THREE.Group(); scene.add(g); worker(g, -28.2, -6.2, M.orange); register(g, 'reverse', 'Receiving yard path', [-28.2, 2.1, -6.2]); }
  { const g = new THREE.Group(); g.position.set(-27.4, 0, -4.2); scene.add(g);
    box(.55, .12, 1.5, M.hivis, 0, .18, 0, g); box(.08, .9, .08, M.darkSteel, 0, .6, .7, g); box(.7, .08, .18, M.darkSteel, 0, 1.05, .7, g);
    palletLoad(g, 0, .24, -.2, 1); register(g, 'palletJack', 'Pallet jack', [0, 1.6, 0]); }
  palletLoad(scene, -30.2, 0, -3.4, 2); palletLoad(scene, -28.6, 0, -3.1, 1);

  // Inspection
  { const g = new THREE.Group(); g.position.set(-19.2, 0, 1.3); scene.add(g);
    box(2.4, .08, .9, M.wood, 0, .92, 0, g); [[-1.05, -.35], [1.05, -.35], [-1.05, .35], [1.05, .35]].forEach(([x, z]) => box(.07, .9, .07, M.darkSteel, x, .45, z, g));
    register(g, 'inspectBench', 'Inspection bench', [0, 2.2, 0]); }
  { const g = new THREE.Group(); g.position.set(-19.5, 0, 1.3); scene.add(g);
    const crushed = box(.56, .28, .44, M.carton, 0, 1.12, 0, g); crushed.rotation.z = .18; crushed.scale.y = .7;
    register(g, 'damage', 'Damaged inbound carton', [0, 1.8, 0]); }
  { const g = new THREE.Group(); g.position.set(-15.2, 0, -2.4); scene.add(g);
    box(1.8, .08, .8, M.wood, 0, .9, 0, g); box(1.8, .7, .08, M.navy, 0, 1.3, -.36, g); box(.4, .28, .3, M.grey, .4, 1.08, 0, g);
    register(g, 'checkinDesk', 'Check-in desk', [0, 2.1, 0]); }
  { const g = new THREE.Group(); scene.add(g);
    box(.28, .08, .16, M.black, -16.6, .08, 4.1, g); box(.9, .03, .08, M.black, -16.1, .04, 4.25, g);
    register(g, 'scanner', 'Inspection walkway', [-16.4, .9, 4.2]); }

  // Storage
  rackRun(-10.4, -6.4, 0, 4, { rackId: 'storageRack', rackLabel: 'Storage racking', bay: 2, bayId: 'rack', bayLabel: 'Rack bay 05', leanBay: 2 });
  rackRun(-10.4, 2.2, 0, 4, null);
  { const g = new THREE.Group(); scene.add(g); palletLoad(g, -4.1, 0, .3, 2); register(g, 'aisle', 'Storage aisle', [-4.1, 1.5, .3]); }
  { const wrap = new THREE.Group(); wrap.position.set(-5.6, 0, 1.8); scene.add(wrap); const f = forkliftMesh(wrap); register(wrap, 'storageForklift', 'Put-away forklift', [0, 2.8, 0]);
    anim.push((t, reduced) => { f.beacon.material.emissiveIntensity = .4 + ((Math.sin(t * 1.6) + 1) / 2) * 1.2; if (!reduced) wrap.position.x = -5.6 + Math.sin(t * .35) * 1.4; }); }

  // Picking
  rackRun(5.4, -6.2, 0, 3, null);
  { const g = new THREE.Group(); scene.add(g); const w = worker(g, 10.7, -5.1); w.position.y = 1.15; register(g, 'climb', 'Picking rack face', [10.7, 3.2, -5.1]); }
  { const g = new THREE.Group(); g.position.set(6.2, 0, 3.4); scene.add(g);
    box(1.1, .08, .7, M.grey, 0, .7, 0, g); box(1.1, .5, .08, M.grey, 0, .95, -.3, g); [[-.45, -.25], [.45, -.25], [-.45, .25], [.45, .25]].forEach(([x, z]) => { const w = mesh(geo.wheel, M.tyre, x, .16, z, g, .12, .08, .12); w.rotation.z = Math.PI / 2; });
    register(g, 'pickCart', 'Order-picking cart', [0, 1.6, 0]); }
  { const g = new THREE.Group(); scene.add(g); worker(g, 7.4, -1.2); register(g, 'picker', 'Order picker', [7.4, 2.1, -1.2]); }
  { const wrap = new THREE.Group(); wrap.position.set(8.4, 0, 2.6); scene.add(wrap); const f = forkliftMesh(wrap); register(wrap, 'forklift', 'Picking-aisle forklift', [0, 2.8, 0]);
    anim.push((t, reduced) => { f.beacon.material.emissiveIntensity = .4 + ((Math.sin(t * 1.7) + 1) / 2) * 1.2; if (!reduced) wrap.position.z = 2.6 + Math.sin(t * .42) * .85; }); }

  // Packing
  { const g = new THREE.Group(); g.position.set(18.2, 0, -2.2); scene.add(g);
    box(2.4, .08, .9, M.wood, 0, .9, 0, g); [[-1.05, -.35], [1.05, -.35], [-1.05, .35], [1.05, .35]].forEach(([x, z]) => box(.07, .88, .07, M.darkSteel, x, .44, z, g));
    box(.5, .32, .4, M.carton, -.4, 1.1, 0, g); box(.4, .2, .3, M.carton, .5, 1.04, .1, g);
    register(g, 'packBench', 'Packing bench', [0, 2.1, 0]); }
  const beltBoxes = [];
  { const g = new THREE.Group(); scene.add(g);
    box(8.4, .18, 1.1, M.darkSteel, 21, .72, .3, g); box(8.4, .08, .9, M.grey, 21, .84, .3, g);
    [-3.6, 0, 3.6].forEach(dx => box(.12, .72, .12, M.darkSteel, 21 + dx, .36, .3, g));
    for (let i = 0; i < 4; i++) { const c = box(.5, .34, .4, M.carton, 18.2 + i * 1.6, 1.05, .3, g); beltBoxes.push(c); }
    register(g, 'packConveyor', 'Consolidation conveyor', [21, 2, .3]);
    anim.push((t, reduced) => { if (reduced) return; beltBoxes.forEach((c, i) => { c.position.x = 18.2 + ((t * .7 + i * 1.6) % 6.4); }); }); }
  { const g = new THREE.Group(); scene.add(g); const jam = box(.52, .3, .42, M.carton, 21.5, 1.08, .3, g); jam.rotation.z = .35; register(g, 'conveyor', 'Packing conveyor', [21.5, 1.8, .3]); }
  { const g = new THREE.Group(); g.position.set(18.4, 0, 4.4); scene.add(g);
    [[0, 0, 1.4, .9], [.8, .4, .9, .6]].forEach(([x, z, sx, sz]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.5, 28), M.spill); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.set(x, .02, z); g.add(m); });
    register(g, 'spill', 'Packing walkway', [0, .9, 0]); }

  // Dispatch
  { const g = new THREE.Group(); scene.add(g);
    box(1.1, 2.2, .06, M.darkSteel, 28.4, 1.1, -13.9, g); box(1, 2.1, .08, M.grey, 28.4, 1.05, -13.86, g);
    const sign = box(.95, .32, .08, [M.darkSteel, M.darkSteel, M.darkSteel, M.darkSteel, new THREE.MeshStandardMaterial({ map: T.exit, emissive: 0xffffff, emissiveMap: T.exit, emissiveIntensity: 1.1, color: 0x0f9d5e }), M.darkSteel], 28.4, 2.55, -13.8, g);
    sign.castShadow = false; palletLoad(g, 28.3, 0, -12.6, 2); register(g, 'exit', 'Emergency exit', [28.4, 2.3, -12.2]); }
  { const g = new THREE.Group(); scene.add(g); palletLoad(g, 30.1, 0, -3.4, 2); palletLoad(g, 31.5, 0, -3.1, 1); palletLoad(g, 32.8, 0, -3.5, 2); register(g, 'staging', 'Outbound staging', [31.4, 1.6, -3.3]); }
  { const g = new THREE.Group(); scene.add(g);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), M.slats); door.position.set(34.6, 2.2, -13.95); g.add(door);
    box(2.2, .08, 1.6, M.grey, 34.6, .18, -12.4, g); box(.7, .06, 1.2, M.hivis, 34.9, .28, -11.7, g);
    register(g, 'outboundDock', 'Dispatch dock', [34.6, 5, -13.2]); }
  { const g = new THREE.Group(); scene.add(g); box(.7, .06, 1.2, M.hivis, 34.9, .28, -11.7, g); register(g, 'gap', 'Dispatch dock plate', [34.9, 1.1, -11.7]); }
  { const g = new THREE.Group(); g.position.set(36.4, 0, -10.4); scene.add(g); truck(g, M.navy); register(g, 'outboundTruck', 'Outbound delivery vehicle', [0, 3.2, 0]); }

  const mover = palletLoad(scene, -30, 0, 5.6, 1);
  anim.push((t, reduced) => { if (reduced) return; mover.position.x = -30 + ((t * 1.1) % 60); });

  return { scene, insp, pick, anim };
}

class Orbit {
  constructor(cam, el) {
    this.cam = cam; this.el = el; this.cur = { theta: .62, phi: .98, r: 54 }; this.goal = { ...this.cur };
    this.target = new THREE.Vector3(0, 2.6, 0); this.goalTarget = this.target.clone();
    this.limits = { rMin: 4.2, rMax: 68, phiMin: .55, phiMax: 1.48 }; this.enabled = false; this.par = { x: 0, y: 0 }; this.parGoal = { x: 0, y: 0 }; this.auto = 0; this.tween = null; this.reduced = false;
    this.mode = 'orbit'; this.fp = { x: -30, y: 1.7, z: 8, yaw: 0.2, pitch: 0 }; this.keys = new Set();
    this.ptrs = new Map(); this.pinch = 0; this.pan = false;
    el.addEventListener('pointerdown', e => { this.ptrs.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); this.pan = e.button === 2 || e.shiftKey; if (this.ptrs.size === 2) this.pinch = this.dist(); });
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointermove', e => {
      if (!this.ptrs.has(e.pointerId)) return;
      const p = this.ptrs.get(e.pointerId); const dx = e.clientX - p[0], dy = e.clientY - p[1]; this.ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (!this.enabled || this.tween) return;
      if (this.mode === 'first') { this.fp.yaw -= dx * .005; this.fp.pitch = Math.max(-1.1, Math.min(1.1, this.fp.pitch - dy * .004)); return; }
      if (this.ptrs.size === 2) { const d = this.dist(); if (this.pinch) this.zoom(Math.pow(.995, d - this.pinch)); this.pinch = d; return; }
      if (this.pan) { const s = this.goal.r * .0022; this.goalTarget.x -= Math.cos(this.goal.theta) * dx * s; this.goalTarget.z += Math.sin(this.goal.theta) * dx * s; this.goalTarget.x += Math.sin(this.goal.theta) * dy * s * .2; this.goalTarget.z += Math.cos(this.goal.theta) * dy * s * .2; this.clampTarget(); return; }
      this.goal.theta -= dx * .005; this.goal.phi = this.clampPhi(this.goal.phi - dy * .004);
    });
    const up = e => { this.ptrs.delete(e.pointerId); this.pinch = 0; this.pan = false; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { if (!this.enabled) return; e.preventDefault(); if (this.mode === 'first') { this.fp.z += Math.sign(e.deltaY) * .4; this.clampFp(); } else this.zoom(Math.pow(1.0015, e.deltaY)); }, { passive: false });
    el.addEventListener('keydown', e => {
      if (!this.enabled || this.tween) return;
      const k = e.key;
      if (this.mode === 'first') { if (['w', 'a', 's', 'd', 'W', 'A', 'S', 'D', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) { this.keys.add(k.toLowerCase()); e.preventDefault(); } return; }
      if (k === 'ArrowLeft') this.goal.theta += .12; else if (k === 'ArrowRight') this.goal.theta -= .12; else if (k === 'ArrowUp') this.goal.phi = this.clampPhi(this.goal.phi - .08); else if (k === 'ArrowDown') this.goal.phi = this.clampPhi(this.goal.phi + .08); else if (k === '+' || k === '=') this.zoom(.85); else if (k === '-' || k === '_') this.zoom(1.18); else return; e.preventDefault();
    });
    el.addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase()));
  }
  dist() { const a = [...this.ptrs.values()]; return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }
  clampPhi(p) { return Math.min(this.limits.phiMax, Math.max(this.limits.phiMin, p)); }
  clampTarget() { this.goalTarget.x = Math.max(-36, Math.min(36, this.goalTarget.x)); this.goalTarget.z = Math.max(-12, Math.min(12, this.goalTarget.z)); this.goalTarget.y = Math.max(.4, Math.min(6, this.goalTarget.y)); }
  clampFp() { this.fp.x = Math.max(-36.5, Math.min(36.5, this.fp.x)); this.fp.z = Math.max(-12.5, Math.min(12.5, this.fp.z)); }
  zoom(f) { this.goal.r = Math.min(this.limits.rMax, Math.max(this.limits.rMin, this.goal.r * f)); }
  set(p) { this.tween = null; this.cur = { theta: p.theta, phi: p.phi, r: p.r }; this.goal = { ...this.cur }; this.target.set(...p.t); this.goalTarget.copy(this.target); this.apply(); }
  tweenTo(p, ms) {
    if (this.reduced || ms <= 0) { this.set(p); return Promise.resolve(); }
    return new Promise(res => { const from = { ...this.cur, t: this.target.clone() }; let dth = p.theta - from.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth)); this.tween = { from, to: { theta: from.theta + dth, phi: p.phi, r: p.r, t: new THREE.Vector3(...p.t) }, start: performance.now(), ms, res }; });
  }
  update(dt) {
    if (this.mode === 'first') {
      const sp = (this.reduced ? 3.2 : 5.4) * dt;
      const f = (this.keys.has('w') || this.keys.has('arrowup') ? 1 : 0) - (this.keys.has('s') || this.keys.has('arrowdown') ? 1 : 0);
      const s = (this.keys.has('d') || this.keys.has('arrowright') ? 1 : 0) - (this.keys.has('a') || this.keys.has('arrowleft') ? 1 : 0);
      this.fp.x += Math.sin(this.fp.yaw) * f * sp + Math.cos(this.fp.yaw) * s * sp;
      this.fp.z += Math.cos(this.fp.yaw) * f * sp - Math.sin(this.fp.yaw) * s * sp;
      this.clampFp(); this.apply(); return;
    }
    if (this.tween) { const tw = this.tween, k = ease(Math.min(1, (performance.now() - tw.start) / tw.ms)); this.cur.theta = tw.from.theta + (tw.to.theta - tw.from.theta) * k; this.cur.phi = tw.from.phi + (tw.to.phi - tw.from.phi) * k; this.cur.r = tw.from.r + (tw.to.r - tw.from.r) * k; this.target.lerpVectors(tw.from.t, tw.to.t, k); this.goal = { ...this.cur }; this.goalTarget.copy(this.target); if (k >= 1) { this.tween = null; tw.res(); } }
    else { if (this.auto && !this.reduced) this.goal.theta += this.auto * dt; const a = 1 - Math.pow(.002, dt); this.par.x += (this.parGoal.x - this.par.x) * a; this.par.y += (this.parGoal.y - this.par.y) * a; this.cur.theta += (this.goal.theta - this.cur.theta) * a; this.cur.phi += (this.goal.phi - this.cur.phi) * a; this.cur.r += (this.goal.r - this.cur.r) * a; this.target.lerp(this.goalTarget, a); }
    this.apply();
  }
  apply() {
    if (this.mode === 'first') {
      this.cam.position.set(this.fp.x, this.fp.y, this.fp.z);
      const lx = this.fp.x + Math.sin(this.fp.yaw) * Math.cos(this.fp.pitch);
      const ly = this.fp.y + Math.sin(this.fp.pitch);
      const lz = this.fp.z + Math.cos(this.fp.yaw) * Math.cos(this.fp.pitch);
      this.cam.lookAt(lx, ly, lz); return;
    }
    const { theta, phi, r } = this.cur, t = this.target, th = theta + this.par.x, ph = this.clampPhi(phi + this.par.y); this.cam.position.set(t.x + r * Math.sin(ph) * Math.sin(th), t.y + r * Math.cos(ph), t.z + r * Math.sin(ph) * Math.cos(th)); this.cam.lookAt(t);
  }
}

class View {
  constructor(opts = {}) {
    this.opts = opts;
    const canvas = document.createElement('canvas'); canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none;border-radius:inherit';
    canvas.tabIndex = 0; canvas.setAttribute('aria-label', opts.ariaLabel || '3D warehouse scene'); canvas.setAttribute('role', 'img');
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6)); this.renderer.outputColorSpace = THREE.SRGBColorSpace; this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const b = buildScene(); Object.assign(this, b);
    this.camera = new THREE.PerspectiveCamera(46, 1, .1, 180); this.controls = new Orbit(this.camera, canvas); this.controls.set(PRESETS.hero);
    this.ray = new THREE.Raycaster(); this.ptr = new THREE.Vector2(); this.hover = null; this.focused = null; this.active = false; this.clock = new THREE.Clock(); this.t = 0; this.pulses = [];
    this.stage = 'overview';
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
  setBadge(id, kind) { const it = this.insp[id]; if (!it) return; if (it.badge) { it.group.remove(it.badge); it.badge = null; } if (!kind) return; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.badgeTex(kind), depthTest: false, transparent: true })); s.scale.set(.7, .7, 1); s.position.copy(it.badgeOffset); if (it.group.parent && it.group.parent !== this.scene) { /* local group offset already in badgeOffset world-ish */ } s.renderOrder = 10; it.group.add(s); it.badge = s; }
  clearBadges() { Object.keys(this.insp).forEach(id => this.setBadge(id, null)); this.focus(null); }
  pulseZone(id) { const it = this.insp[id]; if (!it) return; const p = new THREE.Vector3(); it.group.getWorldPosition(p); const m = new THREE.Mesh(new THREE.RingGeometry(.6, 2.6, 48), new THREE.MeshBasicMaterial({ color: 0x42ddc5, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .03, p.z); m.renderOrder = 5; this.scene.add(m); this.pulses.push({ m, t: 0 }); }
  tickPulses(dt) { this.pulses = this.pulses.filter(p => { p.t += dt; const k = p.t / 4; if (k >= 1) { this.scene.remove(p.m); return false; } const w = Math.sin(k * Math.PI * 3) * .5 + .5; p.m.material.opacity = .22 * w * (1 - k); p.m.scale.setScalar(1 + k * .6); return true; }); }
  preset(name, ms) { return this.controls.tweenTo(PRESETS[name] || PRESETS.overview, ms); }
  setPreset(name) { this.controls.set(PRESETS[name] || PRESETS.overview); }
  setReduced(v) { this.controls.reduced = v; }
  goToStage(id, ms = 1400) {
    this.stage = id || 'overview';
    if (!id || id === 'overview') { this.controls.mode = 'orbit'; return this.preset('overview', ms); }
    const key = id === 'inspection' ? 'inspectionStage' : id;
    if (this.controls.mode === 'first') {
      const x = STAGE_X[id] ?? 0;
      this.controls.fp.x = x; this.controls.fp.z = 8.2; this.controls.fp.yaw = Math.PI; this.controls.fp.pitch = 0;
      return Promise.resolve();
    }
    return this.preset(key, ms);
  }
  setMode(mode) {
    this.controls.mode = mode === 'first' ? 'first' : 'orbit';
    if (this.controls.mode === 'first') {
      const x = STAGE_X[this.stage] ?? -30;
      this.controls.fp = { x, y: 1.7, z: 8.2, yaw: Math.PI, pitch: 0 };
    } else this.goToStage(this.stage, 700);
  }
}

window.XRWarehouse = {
  createView: (opts) => { try { return new View(opts); } catch (e) { console.warn('WebGL unavailable', e); return null; } },
  PRESETS,
  STAGE_X,
};
window.dispatchEvent(new Event('xrwarehouse-ready'));
