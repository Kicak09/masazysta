import * as THREE from 'three';
import type { Side } from '../types';
import { openArmpits } from './armpit';

export type LayerKind = 'skin' | 'muscle' | 'bone' | 'nerw' | 'tetnica' | 'zyla' | 'nerka' | 'hand';
export interface Part { id: string; kind: LayerKind; layer: number; v0: number; v: number; f0: number; f: number }
interface Meta { q: number; lo: number[]; raw: number; toc: Record<string, [number, number, number]>; parts: [string, LayerKind, number, number, number][]; hand: HandRig }
export interface HandRig { names: string[]; parent: number[]; head: number[][]; tail: number[][]; axis: number[][]; pads: Record<string, number[]> }
export interface PointPos { m: string; s: [number, number, number]; q: [number, number, number]; d: [number, number, number]; g: number; nad: string[] }
export interface Marks { punkty: Record<string, PointPos>; kosci: Record<string, { s: [number, number, number]; d: [number, number, number] }>; strefy: Record<string, { c: [number, number, number]; r: number }> }
export interface Chunk { pos: Float32Array; nor: Float32Array; idx: Uint32Array; part: Uint16Array; u?: Float32Array; t?: Uint8Array; ao?: Uint8Array; col?: Uint8Array; arm?: Float32Array; patch?: Uint32Array }   // arm: ile wierzchołek należy do ręki (−1: licz z położenia), patch: ścianki pachy
export interface BodyData { parts: Part[]; index: Map<string, number>; skin: Chunk; muscle: Chunk; bone: Chunk; vessel: Chunk; hand: { pos: Float32Array; nor: Float32Array; idx: Uint32Array; wi: Uint8Array; ww: Uint8Array; rig: HandRig }; marks: Marks }

/** Milimetry atlasu (x lewo+, y tył+, z góra+) na metry sceny (x lewo+, y głowa+, z przód+). */
export const toScene = (p: ArrayLike<number>): THREE.Vector3 => new THREE.Vector3(p[0]! / 1000, p[2]! / 1000, -p[1]! / 1000);
export const dirToScene = (p: ArrayLike<number>): THREE.Vector3 => new THREE.Vector3(p[0]!, p[2]!, -p[1]!).normalize();
export const sided = (id: string, s: Side): string => `${id}.${s}`;
export const base = (id: string): string => id.replace(/\.[LR]$/, '');

async function inflate(res: Response): Promise<Uint8Array> {
  const buf = await res.arrayBuffer();
  return new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
}
export async function loadBody(root = './model/'): Promise<BodyData> {
  const get = async (n: string) => { const r = await fetch(root + n); if (!r.ok) throw new Error(`Nie udało się wczytać ${n} (${r.status})`); return r; };
  const [meta, marks, raw] = await Promise.all([get('body.json').then((r) => r.json() as Promise<Meta>), get('points.json').then((r) => r.json() as Promise<Marks>), get('body.bin').then(inflate)]);
  return decode(meta, marks, raw);
}

export function decode(meta: Meta, marks: Marks, raw: Uint8Array): BodyData {
  if (raw.length !== meta.raw) throw new Error('Plik modelu jest niekompletny');
  const cur: Record<string, number> = {}; const zz = (n: number) => (n >>> 1) ^ -(n & 1);
  const u16 = (k: string, n: number): Uint16Array => { const [o, len] = meta.toc[k]!, a = cur[k] ?? 0, out = new Uint16Array(n); for (let i = 0; i < n; i++) out[i] = raw[o + a + i]! | (raw[o + len + a + i]! << 8); cur[k] = a + n; return out; };
  const u8 = (k: string, n: number, hi = false): Uint8Array => { const [o, len] = meta.toc[k]!, kk = k + (hi ? 'h' : ''), a = cur[kk] ?? 0; cur[kk] = a + n; return raw.subarray(o + (hi ? len : 0) + a, o + (hi ? len : 0) + a + n); };
  const parts: Part[] = [], index = new Map<string, number>(); const kindOf = (k: LayerKind) => (k === 'skin' || k === 'muscle' || k === 'bone' || k === 'hand' ? k : 'vessel');
  const total: Record<string, { v: number; f: number }> = {}; for (const [, k, , v, f] of meta.parts) { const t = (total[kindOf(k)] ??= { v: 0, f: 0 }); t.v += v; t.f += f; }
  const mk = (k: string): Chunk => { const t = total[k]!; return { pos: new Float32Array(t.v * 3), nor: new Float32Array(t.v * 3), idx: new Uint32Array(t.f * 3), part: new Uint16Array(t.v) }; };
  const out: Record<string, Chunk> = { skin: mk('skin'), muscle: mk('muscle'), bone: mk('bone'), vessel: mk('vessel'), hand: mk('hand') }; const at: Record<string, { v: number; f: number }> = { skin: { v: 0, f: 0 }, muscle: { v: 0, f: 0 }, bone: { v: 0, f: 0 }, vessel: { v: 0, f: 0 }, hand: { v: 0, f: 0 } };
  out.skin!.col = new Uint8Array(total.skin!.v * 3); out.muscle!.u = new Float32Array(total.muscle!.v); out.muscle!.t = new Uint8Array(total.muscle!.v); out.muscle!.ao = new Uint8Array(total.muscle!.v); out.bone!.ao = new Uint8Array(total.bone!.v); let wi = new Uint8Array(0), ww = new Uint8Array(0);
  meta.parts.forEach(([id, kind, layer, nv, nf], pi) => {
    const k = kindOf(kind), c = out[k]!, a = at[k]!; const d = [u16('p', nv), u16('p', nv), u16('p', nv)]; const q = [0, 0, 0], b = a.v * 3;
    for (let i = 0; i < nv; i++) {
      for (let j = 0; j < 3; j++) q[j] = (q[j]! + zz(d[j]![i]!)) & 65535;
      const x = q[0]! * meta.q + meta.lo[0]! , y = q[1]! * meta.q + meta.lo[1]!, z = q[2]! * meta.q + meta.lo[2]!;
      if (k === 'hand') { c.pos[b + i * 3] = ((q[0]! - 32768) * meta.q) / 1000; c.pos[b + i * 3 + 1] = ((q[1]! - 32768) * meta.q) / 1000; c.pos[b + i * 3 + 2] = ((q[2]! - 32768) * meta.q) / 1000; }
      else { c.pos[b + i * 3] = x / 1000; c.pos[b + i * 3 + 1] = z / 1000; c.pos[b + i * 3 + 2] = -y / 1000; }
      c.part[a.v + i] = pi;
    }
    const code = u16('i', nf * 3); let hw = 0; for (let i = 0; i < nf * 3; i++) { const idx = hw - code[i]!; c.idx[a.f * 3 + i] = idx + a.v; if (idx === hw) hw++; }
    if (kind === 'muscle') { const du = u16('u', nv); let u = 0; for (let i = 0; i < nv; i++) { u = (u + zz(du[i]!)) & 65535; c.u![a.v + i] = u / 10000; } c.t!.set(u8('t', nv), a.v); }
    if (c.ao) { const e = u8('a', nv); let s = 0; for (let i = 0; i < nv; i++) { s = (s + e[i]!) & 255; c.ao[a.v + i] = s; } }
    if (kind === 'skin') for (let j = 0; j < 3; j++) { const e = u8('c', nv); let s = 0; for (let i = 0; i < nv; i++) { s = (s + e[i]!) & 255; c.col![(a.v + i) * 3 + j] = s; } }
    if (kind === 'hand') { const A = u8('w', nv * 4), W = u8('w', nv * 4, true); wi = new Uint8Array(nv * 4); ww = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) for (let j = 0; j < 4; j++) { wi[i * 4 + j] = A[j * nv + i]!; ww[i * 4 + j] = W[j * nv + i]!; } }
    parts.push({ id, kind, layer, v0: a.v, v: nv, f0: a.f, f: nf }); index.set(id, pi); a.v += nv; a.f += nf;
  });
  even(out.skin!); for (const c of Object.values(out)) normals(c.pos, c.idx, c.nor);
  soften(out.skin!); openArmpits(out.skin!); { const s = parts.find((x) => x.kind === 'skin')!; s.v = out.skin!.pos.length / 3 - s.v0; }
  const h = out.hand!; return { parts, index, skin: out.skin!, muscle: out.muscle!, bone: out.bone!, vessel: out.vessel!, hand: { pos: h.pos, nor: h.nor, idx: h.idx, wi, ww, rig: meta.hand }, marks };
}
/** Pozyskany model ma jedno wgłębienie po prawej stronie krzyża, które wygląda jak dołeczek nad kolcem biodrowym, a nim nie jest. Wygładzamy tylko to miejsce. */
function even({ pos: p, idx }: Chunk): void {
  const w = new Map<number, number>(); for (let i = 0; i < p.length; i += 3) { const d = Math.hypot(p[i]! + .033, p[i + 1]! - .87); if (d < .036 && p[i + 2]! < 0) w.set(i, Math.min(1, (.036 - d) / .016)); }
  const near = new Map<number, Set<number>>(); for (let i = 0; i < idx.length; i += 3) { const t = [idx[i]! * 3, idx[i + 1]! * 3, idx[i + 2]! * 3]; for (const a of t) if (w.has(a)) { const s = near.get(a) ?? new Set<number>(); near.set(a, s); for (const b of t) if (b !== a) s.add(b); } }
  for (let n = 0; n < 60; n++) { const z = new Map<number, number>(); for (const [a, s] of near) { let m = 0; for (const b of s) m += p[b + 2]!; z.set(a, m / s.size); } for (const [a, m] of z) p[a + 2]! += (m - p[a + 2]!) * w.get(a)! * .6; }
}
/** Manekin: ścianka między udami dostaje oświetlenie takie jak uda obok, żeby nie robił się tam ciemny kształt. */
function soften({ pos: p, nor: n }: Chunk): void {
  const s = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; const near = (i: number) => s(-Math.abs(p[i]!), -.14, -.07) * s(p[i + 1]!, .6, .68) * s(-p[i + 1]!, -.88, -.8);
  let z = 0, m = 0; for (let i = 0; i < p.length; i += 3) if (n[i + 1]! < -.6 && near(i) > .5) { z += p[i + 2]!; m++; }
  if (!m) return; z /= m;
  for (let i = 0; i < p.length; i += 3) {
    const k = near(i) * s(p[i + 2]!, z - .02, z + .03) * s(n[i + 2]!, -.35, 0); if (!k || n[i + 1]! >= 0) continue;
    const down = -n[i + 1]! * k * .85; n[i + 1]! += down; n[i + 2]! += down; const l = Math.hypot(n[i]!, n[i + 1]!, n[i + 2]!) || 1; n[i]! /= l; n[i + 1]! /= l; n[i + 2]! /= l;
  }
}
export function normals(p: Float32Array, idx: Uint32Array, n: Float32Array): void {
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i]! * 3, b = idx[i + 1]! * 3, c = idx[i + 2]! * 3; const ux = p[b]! - p[a]!, uy = p[b + 1]! - p[a + 1]!, uz = p[b + 2]! - p[a + 2]!, vx = p[c]! - p[a]!, vy = p[c + 1]! - p[a + 1]!, vz = p[c + 2]! - p[a + 2]!;
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { n[k]! += x; n[k + 1]! += y; n[k + 2]! += z; }
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i]!, n[i + 1]!, n[i + 2]!) || 1; n[i]! /= l; n[i + 1]! /= l; n[i + 2]! /= l; }
}

export interface Hit { part: number; dist: number; at: THREE.Vector3 }
/** Zapas na brzegu trójkąta. Bez niego promień trafiony dokładnie w róg siatki przelatuje na drugą stronę ciała. */
const EDGE = 1e-4;
/** Promień przez całe ciało (w układzie ciała): trafienia od najbliższego, po jednym na strukturę. Służy do „co mam pod palcem”. */
export function through(body: BodyData, o: THREE.Vector3, d: THREE.Vector3, layers: ('skin' | 'muscle' | 'bone' | 'vessel')[], max = 0.3): Hit[] {
  const best = new Map<number, number>();
  for (const k of layers) {
    const { pos: p, idx, part } = body[k];
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i]! * 3, b = idx[i + 1]! * 3, c = idx[i + 2]! * 3; const e1x = p[b]! - p[a]!, e1y = p[b + 1]! - p[a + 1]!, e1z = p[b + 2]! - p[a + 2]!, e2x = p[c]! - p[a]!, e2y = p[c + 1]! - p[a + 1]!, e2z = p[c + 2]! - p[a + 2]!;
      const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x; const det = e1x * px + e1y * py + e1z * pz; if (det < 1e-12 && det > -1e-12) continue;
      const inv = 1 / det, tx = o.x - p[a]!, ty = o.y - p[a + 1]!, tz = o.z - p[a + 2]!; const u = (tx * px + ty * py + tz * pz) * inv; if (u < -EDGE || u > 1 + EDGE) continue;
      const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x; const v = (d.x * qx + d.y * qy + d.z * qz) * inv; if (v < -EDGE || u + v > 1 + EDGE) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t < 0 || t > max) continue; const id = part[idx[i]!]!; const w = best.get(id); if (w === undefined || t < w) best.set(id, t);
    }
  }
  return [...best].map(([part, dist]) => ({ part, dist, at: o.clone().addScaledVector(d, dist) })).sort((a, b) => a.dist - b.dist);
}
/** Czy coś zasłania promień od `o` w kierunku `d` na długości `max`. */
export function blocked(p: ArrayLike<number>, idx: ArrayLike<number>, o: THREE.Vector3, d: THREE.Vector3, max: number): boolean {
  const { x: dx, y: dy, z: dz } = d, { x: ox, y: oy, z: oz } = o;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i]! * 3, ax = p[a]!, ay = p[a + 1]!, az = p[a + 2]!, rx = ax - ox, ry = ay - oy, rz = az - oz, al = rx * dx + ry * dy + rz * dz; if (al < -0.05 || al > max + 0.05 || rx * rx + ry * ry + rz * rz - al * al > 0.0025) continue;
    const b = idx[i + 1]! * 3, c = idx[i + 2]! * 3, e1x = p[b]! - ax, e1y = p[b + 1]! - ay, e1z = p[b + 2]! - az, e2x = p[c]! - ax, e2y = p[c + 1]! - ay, e2z = p[c + 2]! - az; const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det < 1e-12 && det > -1e-12) continue;
    const inv = 1 / det, u = (-rx * px - ry * py - rz * pz) * inv; if (u < 0 || u > 1) continue; const qx = -ry * e1z + rz * e1y, qy = -rz * e1x + rx * e1z, qz = -rx * e1y + ry * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > 0 && t < max) return true;
  }
  return false;
}
/** Najbliższy punkt skóry i normalna. */
export function nearestSkin(body: BodyData, p: THREE.Vector3): { at: THREE.Vector3; n: THREE.Vector3 } {
  const { pos, nor } = body.skin; let bi = 0, bd = Infinity; for (let i = 0; i < pos.length; i += 3) { const x = pos[i]! - p.x, y = pos[i + 1]! - p.y, z = pos[i + 2]! - p.z, q = x * x + y * y + z * z; if (q < bd) { bd = q; bi = i; } }
  return { at: new THREE.Vector3(pos[bi]!, pos[bi + 1]!, pos[bi + 2]!), n: new THREE.Vector3(nor[bi]!, nor[bi + 1]!, nor[bi + 2]!) };
}
/** Kolec kręgu ma z tyłu pionowy grzbiet, a nie jeden punkt. Pod palcem jest jego środek, więc bierzemy środek najbardziej wysuniętych 3 mm. */
export function spineTip(pos: ArrayLike<number>, v0: number, n: number): THREE.Vector3 {
  let z = 9; const mid = (i: number) => Math.abs(pos[i * 3]!) < 0.012; for (let i = v0; i < v0 + n; i++) if (mid(i)) z = Math.min(z, pos[i * 3 + 2]!);
  let lo = 9, hi = -9, x = 0, k = 0; for (let i = v0; i < v0 + n; i++) if (mid(i) && pos[i * 3 + 2]! < z + 0.003) { lo = Math.min(lo, pos[i * 3 + 1]!); hi = Math.max(hi, pos[i * 3 + 1]!); x += pos[i * 3]!; k++; }
  return new THREE.Vector3(x / k, (lo + hi) / 2, z);
}
