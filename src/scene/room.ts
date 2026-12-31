import * as THREE from 'three';
import { towel as rolled } from './props';

const std = (color: string, roughness = 0.8, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...more });
const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, r = 0) => { const o = new THREE.Mesh(r ? rounded(w, h, d, r) : new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
/** Miękka poduszka: prostopadłościan z zaokrąglonymi krawędziami. */
function rounded(w: number, h: number, d: number, r: number): THREE.BufferGeometry {
  const s = new THREE.Shape(), a = w / 2 - r, b = d / 2 - r, c = Math.min(r, 0.07); void c;
  s.moveTo(-a, -b - r); s.lineTo(a, -b - r); s.quadraticCurveTo(a + r, -b - r, a + r, -b); s.lineTo(a + r, b); s.quadraticCurveTo(a + r, b + r, a, b + r); s.lineTo(-a, b + r); s.quadraticCurveTo(-a - r, b + r, -a - r, b); s.lineTo(-a - r, -b); s.quadraticCurveTo(-a - r, -b - r, -a, -b - r);
  const bev = Math.min(h * 0.32, 0.022); const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bev, bevelEnabled: true, bevelSize: bev * 0.8, bevelThickness: bev, bevelOffset: -bev * 0.8, bevelSegments: 4, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, -h / 2 + bev, 0); return g;
}
function canvasTex(w: number, h: number, f: (c: CanvasRenderingContext2D) => void, rx = 1, ry = 1): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const planks = () => canvasTex(1024, 1024, (c) => {
  for (let i = 0; i < 8; i++) { let y = -rnd() * 500; while (y < 1024) { const l = 380 + rnd() * 320, k = 0.97 + rnd() * 0.06; c.fillStyle = `rgb(${205 * k},${180 * k},${148 * k})`; c.fillRect(i * 128, y, 128, l); c.strokeStyle = 'rgba(120,88,58,.16)'; for (let n = 0; n < 9; n++) { c.beginPath(); const x = i * 128 + rnd() * 128; c.moveTo(x, y); c.bezierCurveTo(x + 10 * rnd(), y + l / 3, x - 10 * rnd(), y + l / 1.5, x + 6 * rnd(), y + l); c.stroke(); } c.fillStyle = 'rgba(90,64,42,.28)'; c.fillRect(i * 128, y, 128, 2); c.fillRect(i * 128, y, 2, l); y += l; } }
}, 3, 4);

export const TOP = 0.74;                                     // wysokość blatu
export interface Room { group: THREE.Group; table: THREE.Group; foot: THREE.Group; head: THREE.Object3D; end: THREE.Object3D; pillow: THREE.Object3D; knees: THREE.Object3D; ankles: THREE.Object3D; extras: THREE.Object3D[] }
/** Jasny gabinet: stół z opuszczaną częścią pod stopy, okno, szafka z ręcznikami, roślina. */
export function buildRoom(): Room {
  const g = new THREE.Group(); const W = 5, L = 7, H = 2.75;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, L), std('#ffffff', 0.55, { map: planks() })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const wall = std('#e6e9e2', 0.95), sage = std('#a9bcae', 0.95), white = std('#f7f6f1', 0.7), wood = std('#c69c6d', 0.55), dark = std('#51615b', 0.7);
  const plane = (w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry: number) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; g.add(o); return o; };
  plane(W, H, wall, 0, H / 2, -L / 2, 0); plane(L, H, wall, -W / 2, H / 2, 0, Math.PI / 2); plane(L, H, wall, W / 2, H / 2, 0, -Math.PI / 2); plane(W, H, wall, 0, H / 2, L / 2, Math.PI);
  plane(W, 1.05, sage, 0, 0.525, -L / 2 + 0.006, 0); plane(L, 1.05, sage, -W / 2 + 0.006, 0.525, 0, Math.PI / 2); plane(L, 1.05, sage, W / 2 - 0.006, 0.525, 0, -Math.PI / 2); plane(W, 1.05, sage, 0, 0.525, L / 2 - 0.006, Math.PI);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, L), std('#f4f4ef', 1)); ceil.rotation.x = Math.PI / 2; ceil.position.y = H; g.add(ceil);
  // Okno za głową: widok w jasnej mgle i drzewa.
  const view = canvasTex(256, 256, (c) => { const s = c.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, '#e8f4fb'); s.addColorStop(0.6, '#f6fbf6'); s.addColorStop(1, '#dbe8d4'); c.fillStyle = s; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${120 + rnd() * 50},${160 + rnd() * 40},${125 + rnd() * 30},.35)`; c.beginPath(); c.arc(rnd() * 256, 200 + rnd() * 60 - 20 * Math.sin(i), 10 + rnd() * 24, 0, 7); c.fill(); } });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.35), new THREE.MeshBasicMaterial({ map: view, toneMapped: false })); win.position.set(0.55, 1.62, -L / 2 + 0.012); g.add(win);
  for (const [w, h, x, y] of [[2.0, 0.06, 0.55, 2.32], [2.0, 0.06, 0.55, 0.92], [0.06, 1.46, -0.42, 1.62], [0.06, 1.46, 1.52, 1.62], [0.035, 1.35, 0.55, 1.62]] as const) g.add(box(w, h, 0.05, white, x, y, -L / 2 + 0.03));
  g.add(box(2.1, 0.03, 0.2, white, 0.55, 0.9, -L / 2 + 0.1));
  // Szafka z ręcznikami i olejkami.
  const cab = new THREE.Group(); cab.add(box(1.2, 0.78, 0.42, wood, 0, 0.45, 0, 0.012), box(1.24, 0.03, 0.46, white, 0, 0.86, 0)); for (const x of [-0.3, 0.3]) cab.add(box(0.56, 0.68, 0.012, std('#d8b385', 0.5), x, 0.46, 0.215), box(0.02, 0.12, 0.02, dark, x + (x < 0 ? 0.2 : -0.2), 0.5, 0.23));
  const towel = (c: string, y: number, x = -0.36) => { const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.26, 6, 18), std(c, 1)); t.rotation.x = Math.PI / 2; t.position.set(x, y, 0); t.castShadow = true; return t; };
  cab.add(towel('#f3efe6', 0.93, -0.44), towel('#b9cdbf', 0.93, -0.33), towel('#f3efe6', 1.022, -0.385));
  for (const [x, c, h] of [[0.1, '#8a5a2b', 0.13], [0.2, '#8a5a2b', 0.1], [0.3, '#51615b', 0.15]] as const) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, h, 20), std(c, 0.25)); b.position.set(x, 0.875 + h / 2, 0.02); b.castShadow = true; const n = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 12), dark); n.position.set(x, 0.89 + h, 0.02); cab.add(b, n); }
  cab.position.set(-W / 2 + 0.24, 0, 0.5); cab.rotation.y = Math.PI / 2; g.add(cab);
  // Roślina.
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 28), std('#e9e4d8', 0.8)); pot.position.set(-1.75, 0.16, -2.95); pot.castShadow = true; g.add(pot); const leaf = new THREE.SphereGeometry(1, 10, 8); leaf.scale(0.055, 0.24, 0.012); leaf.translate(0, 0.24, 0); const lm = std('#6f9a78', 0.7, { side: THREE.DoubleSide });
  for (let i = 0; i < 20; i++) { const o = new THREE.Mesh(leaf, lm); o.position.set(-1.75, 0.3 + rnd() * 0.42, -2.95); o.rotation.set(0.25 + rnd() * 0.65, rnd() * 6.28, 0, 'YXZ'); o.scale.setScalar(0.8 + rnd() * 0.7); o.castShadow = true; g.add(o); }
  // Taboret i mata.
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.07, 32), std('#4f7a72', 0.6)); seat.position.set(1.35, 0.5, -1.35); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 12), std('#c8ccca', 0.3, { metalness: 0.8 })); leg.position.set(1.35, 0.26, -1.35); const feet = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 5), dark); feet.position.set(1.35, 0.035, -1.35); [seat, leg, feet].forEach((o) => { o.castShadow = true; g.add(o); });
  const extras = [cab, seat, ceil, ...g.children.slice(g.children.indexOf(cab) + 1)];
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.35, 64), std('#dfe3d8', 1)); rug.rotation.x = -Math.PI / 2; rug.position.y = 0.004; rug.scale.set(0.95, 1.2, 1); rug.receiveShadow = true; g.add(rug);
  // Stół.
  const table = new THREE.Group(), pad = std('#5f8a80', 0.62), under = std('#d2ab7c', 0.5); const T = 0.075;
  table.add(box(0.74, T, 1.22, pad, 0, TOP - T / 2, 0.05, 0.045), box(0.66, 0.05, 1.16, under, 0, TOP - T - 0.025, 0.05));
  const foot = new THREE.Group(); foot.position.set(0, TOP - T / 2, 0.665); foot.add(box(0.74, T, 0.27, pad, 0, 0, 0.14, 0.045)); table.add(foot);
  // Zagłówek z otworem na twarz.
  const s = new THREE.Shape(); s.absellipse(0, 0, 0.165, 0.185, 0, Math.PI * 2, false, 0); const hole = new THREE.Path(); hole.absellipse(0, 0.005, 0.066, 0.095, 0, Math.PI * 2, true, 0); s.holes.push(hole);
  const hg = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 5, curveSegments: 40 }); hg.rotateX(-Math.PI / 2); const head = new THREE.Mesh(hg, pad); head.position.set(0, TOP - 0.052, -0.765); head.castShadow = head.receiveShadow = true; table.add(head);
  /* Podparcie głowy opuszczone o kilka centymetrów: mieszczą się na nim dłonie i przedramiona osoby siedzącej za głową. */
  const end = box(0.74, 0.05, 0.56, pad, 0, TOP - 0.075, -0.83, 0.03); table.add(end);
  const pillow = box(0.3, 0.062, 0.24, std('#f1ede3', 0.95), 0, TOP + 0.012, -0.72, 0.05); table.add(pillow);
  /* Zwinięty ręcznik: na plecach pod kolanami, na brzuchu pod kostkami. */
  const roll = (r: number, len: number, z: number) => { const o = new THREE.Group(); o.add(...rolled(r, len)); o.rotation.z = Math.PI / 2; o.position.set(0, TOP + r, z); table.add(o); return o; }; const knees = roll(0.022, 0.52, 0.372), ankles = roll(0.047, 0.5, 0.6);
  for (const z of [-0.42, 0.5]) for (const x of [-0.28, 0.28]) { const l = box(0.05, TOP - T - 0.05, 0.05, under, x, (TOP - T - 0.05) / 2, z); table.add(l); } for (const z of [-0.42, 0.5]) table.add(box(0.56, 0.04, 0.03, under, 0, 0.22, z)); table.add(box(0.03, 0.04, 0.92, under, -0.28, 0.22, 0.04), box(0.03, 0.04, 0.92, under, 0.28, 0.22, 0.04)); g.add(table);
  return { group: g, table, foot, head, end, pillow, knees, ankles, extras: [...new Set(extras)] };
}
export function makeEnvironment(r: THREE.WebGLRenderer): THREE.Texture {
  const s = new THREE.Scene(); const m = (c: string, i: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide });
  s.add(new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({ color: '#b9beb6', side: THREE.BackSide })));
  const p = (w: number, h: number, x: number, y: number, z: number, c: string, i: number) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m(c, i)); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); };
  p(5, 3.4, 1.4, 1.2, -4.8, '#f3faff', 5); p(4, 4, 0, 2.95, 0.5, '#fffaf0', 2.4); p(3, 2, -4.8, 1, 1, '#ffeedd', 1.2); const f = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), m('#b99f80', 0.8)); f.rotation.x = -Math.PI / 2; f.position.y = -2.9; s.add(f);
  const g = new THREE.PMREMGenerator(r), t = g.fromScene(s, 0.05).texture; g.dispose(); return t;
}
