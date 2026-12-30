import * as THREE from 'three';
import { ramp } from '../motion/math';
import { J, REST, type Limb } from '../motion/rig';
import type { Rigged } from './rigged';
import type { BodyData } from './body';

const SOLE = -0.0135, N = 26, M = 28, OUT = 0.0045;
/** But zbudowany na kształcie stopy z modelu: cholewka obejmuje stopę, podeszwa ma prawdziwą grubość pod piętą i palcami. Zgina się w palcach razem ze stopą. */
export class Shoe {
  readonly group = new THREE.Group(); private meshes: { g: THREE.BufferGeometry; rest: Float32Array; w: Float32Array }[] = [];
  constructor(body: BodyData, private side: Limb, stack: [number, number], color: string, plate = false) {
    const p = body.skin.pos, s = side === 'R' ? 1 : -1; const pts: [number, number, number][] = []; for (let i = 0; i < p.length; i += 3) { const x = p[i]! * s, y = p[i + 1]!, z = p[i + 2]!; if (x < 0 && x > -0.2 && y < 0.085) pts.push([x, y, z]); }
    const z0 = Math.min(...pts.map((q) => q[2])) - OUT, z1 = Math.max(...pts.map((q) => q[2])) + OUT; const slices: { z: number; cx: number; cy: number; r: number[]; lo: number; hi: number }[] = [];
    for (let n = 0; n < N; n++) {
      const z = z0 + (z1 - z0) * (0.5 - 0.5 * Math.cos((Math.PI * n) / (N - 1))), c = Math.min(z1 - 0.012, Math.max(z0 + 0.012, z)), cap = 0.05 + 0.02 * ramp(-c, -0.12, -0.03); const S = pts.filter((q) => Math.abs(q[2] - c) < 0.011).map((q) => [q[0], Math.min(q[1], cap)] as const);
      const lo = Math.min(...S.map((q) => q[0])), hi = Math.max(...S.map((q) => q[0])), top = Math.max(...S.map((q) => q[1])), cx = (lo + hi) / 2, cy = (SOLE + top) / 2; const h = Array.from({ length: M }, (_, k) => { const a = (2 * Math.PI * k) / M, ux = Math.cos(a), uy = Math.sin(a); return Math.max(...S.map((q) => (q[0] - cx) * ux + (q[1] - cy) * uy)) + OUT; });
      // Zaokrąglenie na końcach buta.
      const end = Math.min(1, Math.sqrt(Math.max(0, 1 - ((Math.max(0, z0 + 0.02 - z) + Math.max(0, z - z1 + 0.03)) / (z > 0.1 ? 0.03 : 0.02)) ** 2)) + 0.12); const r = h.map((_, k) => { const a = (2 * Math.PI * k) / M; let b = 1; for (let j = 0; j < M; j++) { const d = Math.cos(a - (2 * Math.PI * j) / M); if (d > 0.05) b = Math.min(b, h[j]! / d); } return b * end; });
      slices.push({ z, cx, cy, r, lo: cx - (hi - cx + OUT + 0.004) * end, hi: cx + (hi - cx + OUT + 0.004) * end });
    }
    for (let it = 0; it < 2; it++) for (let n = 1; n < N - 1; n++) { const a = slices[n - 1]!, b = slices[n]!, c = slices[n + 1]!; b.r = b.r.map((v, k) => (a.r[k]! + 2 * v + c.r[k]!) / 4); b.lo = (a.lo + 2 * b.lo + c.lo) / 4; b.hi = (a.hi + 2 * b.hi + c.hi) / 4; }
    const up: number[] = [], ui: number[] = []; slices.forEach((q) => { for (let k = 0; k < M; k++) { const a = (2 * Math.PI * k) / M; up.push(q.cx + Math.cos(a) * q.r[k]!, Math.max(SOLE - 0.001, q.cy + Math.sin(a) * q.r[k]!), q.z); } });
    for (let n = 0; n < N - 1; n++) for (let k = 0; k < M; k++) { const a = n * M + k, b = n * M + ((k + 1) % M), c = a + M, d = b + M; ui.push(a, c, b, b, c, d); } for (const [n, f] of [[0, 1], [N - 1, 0]] as const) for (let k = 1; k < M - 1; k++) ui.push(n * M, n * M + (f ? k : k + 1), n * M + (f ? k + 1 : k));
    this.add(up, ui, color, 0.75);
    // Podeszwa: pierścienie w poprzek, z podniesionym czubkiem i ściętą piętą.
    const thick = (z: number) => stack[0] + (stack[1] - stack[0]) * ramp(z, 0.03, 0.175), toe = (z: number) => 0.55 * thick(z) * ramp(z, 0.19, z1 + 0.012) + 0.3 * thick(z) * ramp(-z, -0.02, -z0 + 0.01);
    const ring = (from: number, to: number, grow: number): [number[], number[]] => { const v: number[] = [], ix: number[] = []; const K = 8; slices.forEach((q) => { const w = (q.hi - q.lo) / 2 + grow, c = (q.hi + q.lo) / 2, t = thick(q.z), bot = SOLE - t + toe(q.z), y0 = SOLE + 0.006, a = y0 + (bot - y0) * from, b = y0 + (bot - y0) * to; for (const [kx, ky] of [[-0.96, 0], [0.96, 0], [1, 0.25], [1, 0.7], [0.93, 1], [-0.93, 1], [-1, 0.7], [-1, 0.25]] as const) v.push(c + w * kx, a + (b - a) * ky, q.z); }); for (let n = 0; n < N - 1; n++) for (let k = 0; k < K; k++) { const a = n * K + k, b = n * K + ((k + 1) % K), c = a + K, d = b + K; ix.push(a, b, c, b, d, c); } for (const n of [0, N - 1]) for (let k = 1; k < K - 1; k++) ix.push(n * K, n * K + (n ? k : k + 1), n * K + (n ? k + 1 : k)); return [v, ix]; };
    const [a, b] = ring(0, 0.88, 0.003); this.add(a, b, '#f4f3ee', 0.85); const [c, d] = ring(0.88, 1, 0.0015); this.add(c, d, '#39433f', 0.9); if (plate) { const [e, f] = ring(0.42, 0.52, 0.0045); this.add(e, f, '#1e2624', 0.4); }
  }
  private add(v: number[], idx: number[], color: string, roughness: number) {
    const s = this.side === 'R' ? 1 : -1, rest = new Float32Array(v); for (let i = 0; i < rest.length; i += 3) rest[i]! *= s; const w = new Float32Array(rest.length / 3).map((_, i) => ramp(rest[i * 3 + 2]! - (0.182 - (Math.abs(rest[i * 3]!) - 0.102) * 0.35), -0.022, 0.022)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rest), 3)); g.setIndex(idx); g.computeVertexNormals();
    const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness, side: THREE.DoubleSide })); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; this.group.add(o); this.meshes.push({ g, rest, w });
  }
  update(rig: Rigged): void {
    const n = rig.now; if (!n) return; const j = [J[`stopa.${this.side}`], J[`palce-stopy.${this.side}`]].map((i) => ({ m: new THREE.Matrix4().compose(new THREE.Vector3(...n.p[i]!), new THREE.Quaternion(...n.q[i]!), new THREE.Vector3(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(-REST[i]![0], -REST[i]![1], -REST[i]![2])) })); const a = new THREE.Vector3(), b = new THREE.Vector3();
    for (const { g, rest, w } of this.meshes) { const p = g.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < w.length; i++) { a.fromArray(rest, i * 3); b.copy(a); a.applyMatrix4(j[0]!.m); if (w[i]! > 0) a.lerp(b.applyMatrix4(j[1]!.m), w[i]!); p.setXYZ(i, a.x, a.y, a.z); } p.needsUpdate = true; g.computeVertexNormals(); }
  }
}
