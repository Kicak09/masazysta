import * as THREE from 'three';
import type { Side } from '../types';
import type { Zone } from '../masaz/typy';
import { toScene, type BodyData } from './body';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Najbliższe trafienie promienia w podany zestaw trójkątów. */
function ray(p: ArrayLike<number>, tri: Uint32Array, o: THREE.Vector3, d: THREE.Vector3, max: number): number {
  let best = max; for (let i = 0; i < tri.length; i += 3) {
    const a = tri[i]! * 3, b = tri[i + 1]! * 3, c = tri[i + 2]! * 3, ax = p[a]!, ay = p[a + 1]!, az = p[a + 2]!; const e1x = p[b]! - ax, e1y = p[b + 1]! - ay, e1z = p[b + 2]! - az, e2x = p[c]! - ax, e2y = p[c + 1]! - ay, e2z = p[c + 2]! - az;
    const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (det < 1e-12 && det > -1e-12) continue; const inv = 1 / det, tx = o.x - ax, ty = o.y - ay, tz = o.z - az, u = (tx * px + ty * py + tz * pz) * inv; if (u < -1e-3 || u > 1.001) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d.x * qx + d.y * qy + d.z * qz) * inv; if (v < -1e-3 || u + v > 1.001) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 0 && t < best) best = t;
  } return best;
}
const NU = 13, NA = 19, WIDE = 126 * (Math.PI / 180);
/**
 * Płat skóry do masażu jako gładka siatka: wzdłuż drogi i dookoła jej osi. Dłoń dostaje z niego miejsce i kierunek
 * w głąb dla dowolnego położenia, więc jedzie po ciele, a nie obok niego.
 */
export class Plat {
  readonly t = V(); readonly s = V(); readonly n = V(); readonly len: number; readonly round: number; private p: THREE.Vector3[] = []; private d: THREE.Vector3[] = [];
  constructor(body: BodyData, readonly z: Zone, readonly side: Side) {
    const m = side === 'L' ? -1 : 1, pt = (q: readonly number[]) => toScene([q[0]! * m, q[1]!, q[2]!]), a = pt(z.a), b = pt(z.b), { pos, idx } = body.skin; this.t.copy(b).sub(a); this.len = this.t.length(); this.t.normalize(); this.round = z.rdzen / 1000;
    const out = z.out ? toScene([z.out[0] * m, z.out[1], z.out[2]]).multiplyScalar(1000).normalize() : V(0, 0, z.pose === 'brzuch' ? -1 : 1), mid = a.clone().lerp(b, 0.5), reach = this.len / 2 + 0.2, near: number[] = []; for (let i = 0; i < idx.length; i += 3) { const k = idx[i]! * 3; if (Math.hypot(pos[k]! - mid.x, pos[k + 1]! - mid.y, pos[k + 2]! - mid.z) < reach) near.push(idx[i]!, idx[i + 1]!, idx[i + 2]!); } const tri = Uint32Array.from(near);
    // Strona masażysty: na zewnątrz od środka ciała. Wzdłuż pleców i klatki tak samo.
    this.n.copy(out).addScaledVector(this.t, -out.dot(this.t)).normalize(); this.s.set(-m, 0, 0).addScaledVector(this.t, this.t.x * m).addScaledVector(this.n, 0); this.s.addScaledVector(this.n, -this.s.dot(this.n)).normalize(); if (Math.abs(this.t.x) > 0.7) this.s.set(0, z.stoj === 'glowa' ? 1 : -1, 0).addScaledVector(this.t, -this.t.y).addScaledVector(this.n, z.out ? -this.n.y : 0).normalize();
    const R = this.round, far = R + 0.16; const hit: number[] = []; for (let i = 0; i < NU; i++) { const u = -0.25 + (1.5 * i) / (NU - 1), c = a.clone().lerp(b, 0.5).addScaledVector(this.t, (u - 0.5) * this.len).addScaledVector(this.n, -R); for (let j = 0; j < NA; j++) { const f = -WIDE + (2 * WIDE * j) / (NA - 1), dir = this.n.clone().multiplyScalar(Math.cos(f)).addScaledVector(this.s, Math.sin(f)); const h = ray(pos, tri, c.clone().addScaledVector(dir, far), dir.clone().negate(), far); hit.push(h < far ? far - h : NaN); } }
    const at = (i: number, j: number) => hit[Math.max(0, Math.min(NU - 1, i)) * NA + Math.max(0, Math.min(NA - 1, j))]!; const flat = hit.map((_, k) => { const i = Math.floor(k / NA), j = k % NA; let s = 0, w = 0; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) { const v = at(i + x, j + y); if (Number.isNaN(v)) continue; const g = (2 - Math.abs(x)) * (2 - Math.abs(y)); s += v * g; w += g; } return w ? s / w : R; });
    for (let i = 0; i < NU; i++) for (let j = 0; j < NA; j++) { const u = -0.25 + (1.5 * i) / (NU - 1), f = -WIDE + (2 * WIDE * j) / (NA - 1); this.p.push(mid.clone().addScaledVector(this.t, (u - 0.5) * this.len).addScaledVector(this.n, -R + Math.cos(f) * flat[i * NA + j]!).addScaledVector(this.s, Math.sin(f) * flat[i * NA + j]!)); }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NA; j++) { const g = (x: number, y: number) => this.p[Math.max(0, Math.min(NU - 1, x)) * NA + Math.max(0, Math.min(NA - 1, y))]!; this.d.push(g(i + 1, j).clone().sub(g(i - 1, j)).cross(g(i, j + 1).clone().sub(g(i, j - 1))).normalize()); } const c = this.d[(NU >> 1) * NA + (NA >> 1)]!; if (c.dot(this.n) > 0) for (const x of this.d) x.negate();   // w głąb ciała
  }
  /** Miejsce na skórze i kierunek w głąb. `v`: metry po skórze w bok od środka drogi. */
  at(u: number, v: number): { p: THREE.Vector3; d: THREE.Vector3 } {
    const x = Math.max(0, Math.min(NU - 1.001, ((u + 0.25) / 1.5) * (NU - 1))), y = Math.max(0, Math.min(NA - 1.001, ((v / this.round + WIDE) / (2 * WIDE)) * (NA - 1))), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; const mix = (g: THREE.Vector3[]) => V().addScaledVector(g[i * NA + j]!, (1 - a) * (1 - b)).addScaledVector(g[(i + 1) * NA + j]!, a * (1 - b)).addScaledVector(g[i * NA + j + 1]!, (1 - a) * b).addScaledVector(g[(i + 1) * NA + j + 1]!, a * b); return { p: mix(this.p), d: mix(this.d).normalize() };
  }
  /** Kierunek opisany względem drogi, strony masażysty i skóry w tym miejscu, przeniesiony na ciało. */
  dir(q: readonly [number, number, number], d: THREE.Vector3): THREE.Vector3 { return this.t.clone().multiplyScalar(q[0]).addScaledVector(this.s, q[1]).addScaledVector(this.n.clone().lerp(d.clone().negate(), 0.15), q[2]).normalize(); }
}
