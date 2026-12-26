// Shared procedural industrial geometry for the reconstructed end-to-end scenes.
// Custom models authored for XR SkillLab. Three.js is MIT (jsDelivr CDN).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export { THREE };

export function std(p) {
  return new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.72, metalness: 0.08 }, p));
}

export function mesh(geo, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}

export function box(w, h, d, mat, x, y, z, parent) {
  return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);
}

export function cyl(rt, rb, h, mat, x, y, z, parent, seg = 20) {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, parent);
}

export function noiseTexture(hex, seed = 3) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const color = new THREE.Color(hex);
  g.fillStyle = '#' + color.getHexString();
  g.fillRect(0, 0, 256, 256);
  let s = seed;
  const rnd = () => { s = Math.imul(s ^ s >>> 15, s | 1); s ^= s + Math.imul(s ^ s >>> 7, 61 | s); return ((s ^ s >>> 14) >>> 0) / 4294967296; };
  for (let i = 0; i < 5000; i++) {
    const v = rnd() < 0.5 ? 0 : 255;
    g.fillStyle = `rgba(${v},${v},${v},${0.03 + rnd() * 0.07})`;
    g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 1 + rnd() * 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export function pipeBetween(parent, ax, ay, az, bx, by, bz, mat, r = 0.09) {
  const a = new THREE.Vector3(ax, ay, az);
  const b = new THREE.Vector3(bx, by, bz);
  const dir = b.clone().sub(a);
  const len = dir.length();
  if (len < 0.02) return null;
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const m = cyl(r, r, len, mat, mid.x, mid.y, mid.z, parent, 12);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

export function flange(parent, x, y, z, mat, axis = 'x') {
  const f = cyl(0.16, 0.16, 0.06, mat, x, y, z, parent, 14);
  if (axis === 'x') f.rotation.z = Math.PI / 2;
  if (axis === 'z') f.rotation.x = Math.PI / 2;
  return f;
}

export function lampPost(parent, x, z, M, h = 4.2) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(0.06, 0.08, h, M.dark, 0, h / 2, 0, g, 10);
  box(0.7, 0.08, 0.18, M.dark, 0.28, h, 0, g);
  const bulb = mesh(new THREE.SphereGeometry(0.1, 10, 8), M.lamp || M.yellow, 0.55, h - 0.08, 0, g);
  bulb.castShadow = false;
  const pl = new THREE.PointLight(0xffe2b0, 8, 14, 2); pl.position.set(0.55, h - 0.1, 0); g.add(pl);
  return g;
}

export function worker(parent, x, z, M, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  cyl(0.12, 0.14, 0.7, M.navy || M.dark, 0, 0.55, 0, g, 10);
  box(0.38, 0.42, 0.22, M.hivis || M.yellow, 0, 1.05, 0, g);
  mesh(new THREE.SphereGeometry(0.13, 10, 8), M.skin || std({ color: 0xc68642, roughness: 0.7 }), 0, 1.4, 0, g);
  box(0.28, 0.08, 0.28, M.yellow, 0, 1.52, 0, g);
  return g;
}

export function pallet(parent, x, y, z, M) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  box(1.15, 0.08, 0.95, M.wood, 0, 0.08, 0, g);
  [-0.42, 0, 0.42].forEach((px) => box(0.12, 0.08, 0.95, M.wood, px, 0.02, 0, g));
  return g;
}

export function carton(parent, x, y, z, M, s = 1) {
  return box(0.42 * s, 0.34 * s, 0.36 * s, M.carton, x, y, z, parent);
}

export function cartonStack(parent, x, z, M, n = 4) {
  const g = pallet(parent, x, 0, z, M);
  for (let i = 0; i < n; i++) {
    const col = i % 2, row = Math.floor(i / 2) % 2, layer = Math.floor(i / 4);
    carton(g, -0.22 + col * 0.44, 0.3 + layer * 0.36, -0.18 + row * 0.38, M);
  }
  return g;
}

export function rackBay(parent, x, z, M, levels = 4, lean = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const h = levels * 1.15 + 0.3;
  [-0.7, 0.7].forEach((px) => {
    box(0.08, h, 0.08, M.steel, px, h / 2, -0.45, g);
    box(0.08, h, 0.08, M.steel, px, h / 2, 0.45, g);
  });
  for (let i = 0; i < levels; i++) {
    const y = 0.35 + i * 1.15;
    box(1.5, 0.07, 0.08, M.beam, 0, y, -0.45, g);
    box(1.5, 0.07, 0.08, M.beam, 0, y, 0.45, g);
    box(1.5, 0.04, 0.95, M.dark, 0, y + 0.04, 0, g);
    if (i < levels - 1 || !lean) {
      carton(g, -0.28, y + 0.24, 0, M, 1.05);
      carton(g, 0.28, y + 0.24, 0.05, M, 1.0);
    } else {
      const c = carton(g, 0.18, y + 0.28, 0.12, M, 1.1);
      c.rotation.z = 0.28;
    }
  }
  return g;
}

export function forklift(parent, x, z, M, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  box(1.15, 0.38, 1.7, M.fork || M.orange, 0, 0.42, 0.05, g);
  box(0.95, 0.55, 0.7, M.fork || M.orange, 0, 0.85, 0.35, g);
  box(0.7, 0.08, 0.55, M.dark, 0, 1.15, 0.28, g);
  box(0.08, 1.7, 0.08, M.dark, -0.38, 1.15, -0.72, g);
  box(0.08, 1.7, 0.08, M.dark, 0.38, 1.15, -0.72, g);
  box(0.84, 0.08, 0.08, M.dark, 0, 1.95, -0.72, g);
  box(0.08, 0.08, 0.7, M.steel, -0.22, 0.28, -1.15, g);
  box(0.08, 0.08, 0.7, M.steel, 0.22, 0.28, -1.15, g);
  box(0.9, 0.06, 0.9, M.dark, 0, 2.05, 0.15, g);
  [[-0.48, 0.55], [0.48, 0.55], [-0.48, -0.55], [0.48, -0.55]].forEach(([wx, wz]) => {
    const w = cyl(0.22, 0.22, 0.16, M.tyre || M.dark, wx, 0.22, wz, g, 14);
    w.rotation.z = Math.PI / 2;
  });
  const beacon = cyl(0.07, 0.08, 0.12, M.orange, 0, 2.16, 0.15, g, 10);
  beacon.castShadow = false;
  return g;
}

export function boxTruck(parent, x, z, M, rot = 0, color) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  const body = color || M.blue;
  box(2.2, 0.35, 5.4, M.dark, 0, 0.55, 0, g);
  box(2.15, 2.1, 3.6, body, 0, 1.7, -0.6, g);
  box(2.05, 1.35, 1.5, body, 0, 1.35, 2.15, g);
  box(1.7, 0.55, 0.08, M.glass || M.dark, 0, 1.55, 2.88, g);
  [[-0.95, 1.7], [0.95, 1.7], [-0.95, -1.6], [0.95, -1.6], [-0.95, -0.4], [0.95, -0.4]].forEach(([wx, wz]) => {
    const w = cyl(0.38, 0.38, 0.28, M.tyre || M.dark, wx, 0.38, wz, g, 14);
    w.rotation.z = Math.PI / 2;
  });
  return g;
}

export function tanker(parent, x, z, M, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  box(2.1, 0.3, 6.2, M.dark, 0, 0.5, 0, g);
  const tank = cyl(0.85, 0.85, 4.4, M.steel, 0, 1.45, -0.4, g, 22);
  tank.rotation.x = Math.PI / 2;
  box(2.0, 1.3, 1.45, M.white, 0, 1.3, 2.35, g);
  box(1.6, 0.5, 0.08, M.glass || M.dark, 0, 1.5, 3.05, g);
  [[-0.9, 2.1], [0.9, 2.1], [-0.9, -1.8], [0.9, -1.8]].forEach(([wx, wz]) => {
    const w = cyl(0.36, 0.36, 0.26, M.dark, wx, 0.36, wz, g, 14);
    w.rotation.z = Math.PI / 2;
  });
  return g;
}

export function conveyor(parent, x, y, z, len, M, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot; parent.add(g);
  box(0.12, 0.7, 0.12, M.steel, -len / 2, 0.35, 0.38, g);
  box(0.12, 0.7, 0.12, M.steel, len / 2, 0.35, 0.38, g);
  box(0.12, 0.7, 0.12, M.steel, -len / 2, 0.35, -0.38, g);
  box(0.12, 0.7, 0.12, M.steel, len / 2, 0.35, -0.38, g);
  box(len, 0.08, 0.82, M.dark, 0, 0.72, 0, g);
  const belt = box(len - 0.1, 0.05, 0.62, M.belt || M.orange, 0, 0.78, 0, g);
  for (let i = -len / 2 + 0.4; i < len / 2; i += 0.7) {
    const r = cyl(0.08, 0.08, 0.7, M.steel, i, 0.68, 0, g, 10);
    r.rotation.x = Math.PI / 2;
  }
  g.userData.belt = belt;
  return g;
}

export function vesselH(parent, x, y, z, M, len = 4.2, r = 0.7) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const body = cyl(r, r, len, M.steel, 0, 0, 0, g, 22);
  body.rotation.z = Math.PI / 2;
  cyl(r * 0.35, r * 0.35, 0.35, M.dark, -len / 2 - 0.1, 0, 0, g, 12).rotation.z = Math.PI / 2;
  cyl(r * 0.35, r * 0.35, 0.35, M.dark, len / 2 + 0.1, 0, 0, g, 12).rotation.z = Math.PI / 2;
  box(0.18, y, 0.18, M.dark, -len / 3, -y / 2, 0, g);
  box(0.18, y, 0.18, M.dark, len / 3, -y / 2, 0, g);
  return g;
}

export function tankV(parent, x, z, M, r = 1.1, h = 3.4, mat) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(r, r, h, mat || M.steel, 0, h / 2 + 0.15, 0, g, 24);
  cyl(r * 1.02, r * 1.02, 0.12, M.dark, 0, h + 0.2, 0, g, 24);
  cyl(0.18, 0.18, 0.35, M.dark, 0, h + 0.4, 0, g, 12);
  box(0.12, 0.7, 0.5, M.yellow, r + 0.05, 0.7, 0, g);
  return g;
}

export function column(parent, x, z, M, h = 8, r = 0.55) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(r, r, h, M.steel, 0, h / 2, 0, g, 22);
  cyl(r * 1.08, r * 1.08, 0.16, M.dark, 0, h, 0, g, 18);
  for (let y = 1.2; y < h - 0.6; y += 1.3) {
    const ring = mesh(new THREE.TorusGeometry(r + 0.04, 0.04, 8, 18), M.dark, 0, y, 0, g);
    ring.rotation.x = Math.PI / 2;
  }
  box(0.7, 0.08, 0.7, M.steel, r + 0.2, h * 0.55, 0, g);
  return g;
}

export function pump(parent, x, z, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(1.3, 0.18, 0.8, M.dark, 0, 0.1, 0, g);
  cyl(0.28, 0.28, 0.55, M.steel, -0.2, 0.5, 0, g, 16);
  box(0.5, 0.4, 0.4, M.blue || M.steel, 0.4, 0.42, 0, g);
  cyl(0.07, 0.07, 0.45, M.steel, -0.55, 0.5, 0, g, 10).rotation.z = Math.PI / 2;
  return g;
}

export function wellhead(parent, x, z, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(1.4, 0.12, 1.4, M.dark, 0, 0.06, 0, g);
  cyl(0.16, 0.16, 1.3, M.steel, 0, 0.75, 0, g, 12);
  cyl(0.38, 0.38, 0.22, M.dark, 0, 1.4, 0, g, 14);
  box(0.12, 0.12, 0.7, M.red, 0.32, 1.15, 0, g);
  box(0.12, 0.12, 0.7, M.green, -0.32, 1.15, 0, g);
  cyl(0.07, 0.07, 0.55, M.yellow, 0.55, 1.15, 0, g, 10).rotation.z = Math.PI / 2;
  return g;
}

export function flareStack(parent, x, z, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(0.28, 0.48, 9.2, M.steel, 0, 4.6, 0, g, 16);
  cyl(0.8, 1.0, 0.35, M.dark, 0, 0.2, 0, g, 14);
  const flame = mesh(new THREE.ConeGeometry(0.55, 1.8, 12), M.flame, 0, 10.2, 0, g);
  flame.castShadow = false;
  const core = mesh(new THREE.ConeGeometry(0.22, 1.0, 10), new THREE.MeshBasicMaterial({ color: 0xfff1c2 }), 0, 10.25, 0, g);
  core.castShadow = false;
  const fl = new THREE.PointLight(0xff8a2a, 18, 28, 2); fl.position.set(0, 9.6, 0); g.add(fl);
  g.userData.flame = flame; g.userData.core = core; g.userData.light = fl;
  return g;
}

export function pipeRack(parent, x, z, M, len = 12, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  for (let i = -len / 2; i <= len / 2; i += 2.4) {
    box(0.14, 3.1, 0.14, M.dark, i, 1.55, -0.7, g);
    box(0.14, 3.1, 0.14, M.dark, i, 1.55, 0.7, g);
    box(0.14, 0.1, 1.5, M.dark, i, 3.1, 0, g);
  }
  [-0.35, 0, 0.35].forEach((pz, i) => {
    const p = cyl(0.1, 0.1, len + 0.4, i === 1 ? (M.cyan || M.yellow) : M.pipe, 0, 2.15 + i * 0.28, pz, g, 12);
    p.rotation.z = Math.PI / 2;
  });
  return g;
}

export function building(parent, x, z, M, w, h, d, wall) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(w, h, d, wall || M.wall, 0, h / 2, 0, g);
  box(w + 0.2, 0.14, d + 0.2, M.dark, 0, h + 0.05, 0, g);
  box(0.9, 1.6, 0.08, M.dark, -w * 0.2, 0.85, d / 2 + 0.02, g);
  box(1.1, 0.7, 0.06, M.glass || M.cyan, w * 0.22, h * 0.55, d / 2 + 0.02, g);
  return g;
}

export function haulTruck(parent, x, z, M, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  box(2.5, 0.35, 4.4, M.dark, 0, 0.85, 0.1, g);
  box(2.4, 0.12, 2.7, M.yellow, 0, 1.7, -0.45, g);
  box(2.4, 1.05, 0.12, M.yellow, 0, 2.15, -1.75, g);
  box(0.12, 1.05, 2.7, M.yellow, -1.15, 2.15, -0.45, g);
  box(0.12, 1.05, 2.7, M.yellow, 1.15, 2.15, -0.45, g);
  box(2.15, 1.25, 1.3, M.yellow, 0, 1.7, 2.05, g);
  box(1.5, 0.5, 0.08, M.dark, 0, 1.85, 2.68, g);
  [[-1.2, -1.4], [1.2, -1.4], [-1.2, 0.4], [1.2, 0.4], [-1.2, 1.9], [1.2, 1.9]].forEach(([wx, wz]) => {
    const w = cyl(0.62, 0.62, 0.48, M.dark, wx, 0.62, wz, g, 14);
    w.rotation.z = Math.PI / 2;
  });
  return g;
}

export function excavator(parent, x, z, M, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  box(1.8, 0.35, 2.6, M.dark, 0, 0.4, 0, g);
  box(1.5, 0.9, 1.4, M.yellow, 0, 1.05, 0.2, g);
  box(0.9, 0.7, 0.9, M.glass || M.dark, 0.15, 1.7, 0.35, g);
  const boom = box(0.22, 0.22, 2.4, M.yellow, 0.2, 1.7, -1.1, g); boom.rotation.x = -0.5;
  const stick = box(0.18, 0.18, 1.6, M.yellow, 0.2, 1.15, -2.3, g); stick.rotation.x = 0.7;
  box(0.7, 0.35, 0.55, M.dark, 0.2, 0.45, -2.9, g);
  return g;
}

export function drillRig(parent, x, z, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(1.6, 0.4, 2.4, M.dark, 0, 0.4, 0, g);
  box(0.18, 5.2, 0.18, M.steel, -0.35, 2.8, 0, g);
  box(0.18, 5.2, 0.18, M.steel, 0.35, 2.8, 0, g);
  box(0.9, 0.16, 0.16, M.steel, 0, 5.3, 0, g);
  cyl(0.08, 0.08, 4.4, M.yellow, 0, 2.4, 0, g, 10);
  return g;
}

export function crusher(parent, x, z, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(2.8, 1.8, 2.5, M.dark, 0, 0.95, 0, g);
  box(3.1, 0.16, 2.8, M.orange, 0, 2.05, 0, g);
  box(2.7, 0.9, 0.12, M.orange, 0, 2.5, 1.3, g);
  box(2.7, 0.9, 0.12, M.orange, 0, 2.5, -1.3, g);
  box(0.12, 0.9, 2.5, M.orange, -1.35, 2.5, 0, g);
  box(0.12, 0.9, 2.5, M.orange, 1.35, 2.5, 0, g);
  return g;
}

export function stockpile(parent, x, z, M, r = 2.2, h = 1.8, mat) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  mesh(new THREE.ConeGeometry(r, h, 12), mat || M.rock, 0, h / 2, 0, g);
  mesh(new THREE.ConeGeometry(r * 0.55, h * 0.5, 10), mat || M.rock, r * 0.45, h * 0.25, r * 0.2, g);
  return g;
}

export function railCar(parent, x, z, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(1.5, 0.9, 3.2, M.dark, 0, 0.85, 0, g);
  box(1.4, 0.12, 3.0, M.orange, 0, 1.35, 0, g);
  [[-0.6, 1.1], [0.6, 1.1], [-0.6, -1.1], [0.6, -1.1]].forEach(([wx, wz]) => {
    const w = cyl(0.22, 0.22, 0.16, M.steel, wx, 0.22, wz, g, 12);
    w.rotation.z = Math.PI / 2;
  });
  return g;
}

export function ship(parent, x, z, M, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  box(3.2, 1.1, 10, M.dark, 0, 0.4, 0, g);
  box(2.8, 0.7, 8.4, M.red || M.orange, 0, 1.15, -0.2, g);
  box(2.2, 1.6, 2.2, M.white, 0, 2.1, 3.2, g);
  box(0.3, 2.4, 0.3, M.steel, 0.8, 2.4, -1.5, g);
  return g;
}

export function reactor(parent, x, z, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(1.05, 1.05, 3.0, M.steel, 0, 1.7, 0, g, 24);
  cyl(0.95, 0.95, 0.18, M.dark, 0, 0.2, 0, g, 18);
  cyl(0.32, 0.5, 0.45, M.steel, 0, 3.35, 0, g, 14);
  cyl(0.07, 0.07, 0.7, M.dark, 0, 3.85, 0, g, 10);
  box(0.28, 0.08, 0.5, M.dark, 0, 4.15, 0, g);
  box(2.3, 0.08, 1.0, M.dark, 0, 2.25, 0, g);
  box(0.08, 2.1, 0.7, M.yellow, 1.15, 1.1, 0, g);
  return g;
}

export function drum(parent, x, z, mat, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(0.3, 0.3, 0.78, mat, 0, 0.4, 0, g, 14);
  cyl(0.26, 0.26, 0.04, M.dark, 0, 0.8, 0, g, 12);
  return g;
}

export function ibc(parent, x, z, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(1.05, 1.05, 1.05, M.white, 0, 0.62, 0, g);
  box(1.12, 0.08, 1.12, M.steel, 0, 0.08, 0, g);
  box(1.12, 0.08, 1.12, M.steel, 0, 1.16, 0, g);
  return g;
}

export function tree(parent, x, z, M) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  cyl(0.12, 0.16, 1.1, M.wood, 0, 0.55, 0, g, 8);
  mesh(new THREE.SphereGeometry(0.7, 10, 8), M.leaf, 0, 1.5, 0, g);
  return g;
}

export function registerFactory(insp, pick) {
  return function register(group, id, label, offset) {
    group.userData.inspectId = id;
    group.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const cl = mats.map((m) => {
        const c = m.clone();
        if (c.emissive) c.userData.base = { e: c.emissive.getHex(), i: c.emissiveIntensity || 1 };
        return c;
      });
      o.material = Array.isArray(o.material) ? cl : cl[0];
      o.userData.inspectId = id;
      pick.push(o);
    });
    insp[id] = { group, label, badgeOffset: new THREE.Vector3(...offset), badge: null };
  };
}

export function flowArrow(parent, x, z, rot, color = 0x42ddc5) {
  const m = mesh(new THREE.ConeGeometry(0.28, 0.7, 3), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7 }), x, 0.06, z, parent);
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = rot;
  m.castShadow = false;
  return m;
}
