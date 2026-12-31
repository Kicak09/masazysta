import type { Side } from '../types';
import type { Field, P3 } from '../data/przyczepy';
import type { BodyData } from './body';

/** Pole przyczepu do pokolorowania: 1 to koniec mięśnia (zielony), −1 początek (pomarańczowy). */
export interface Patch { f: Field; side: Side; tone: 1 | -1 }
/** Zaznacza osobny kawałek siatki mięśnia: wszystko, co trójkątami łączy się z podanymi wierzchołkami. Zwraca środek obu części. */
export function split(b: BodyData, out: Float32Array, id: string, seed: number[]): [P3, P3] | null {
  const i = b.index.get(id); if (i === undefined) return null; const p = b.parts[i]!, m = b.muscle, par = Array.from({ length: p.v }, (_, k) => k), at = new Map<string, number>(); const f = (x: number): number => { while (par[x] !== x) x = par[x] = par[par[x]!]!; return x; };
  for (let v = 0; v < p.v; v++) { const k = [0, 1, 2].map((c) => m.pos[(p.v0 + v) * 3 + c]!.toFixed(5)).join(), was = at.get(k); if (was === undefined) at.set(k, v); else par[f(v)] = f(was); }
  for (let t = p.f0 * 3; t < (p.f0 + p.f) * 3; t += 3) { const x = f(m.idx[t]! - p.v0); par[x] = f(m.idx[t + 1]! - p.v0); par[f(m.idx[t + 1]! - p.v0)] = f(m.idx[t + 2]! - p.v0); }
  const own = new Set(seed.map(f)), sum = [[0, 0, 0, 0], [0, 0, 0, 0]]; for (let v = 0; v < p.v; v++) { const k = own.has(f(v)) ? 1 : 0; if (k) out[p.v0 + v] = 1; const s = sum[k]!; for (let c = 0; c < 3; c++) s[c]! += m.pos[(p.v0 + v) * 3 + c]!; s[3]!++; }
  return sum.map((s) => [s[0]! / (s[3] || 1), s[1]! / (s[3] || 1), s[2]! / (s[3] || 1)]) as [P3, P3];
}
const gap = (p: P3, a: P3, b: P3): number => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0]! ** 2 + d[1]! ** 2 + d[2]! ** 2, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0]! + (p[1] - a[1]) * d[1]! + (p[2] - a[2]) * d[2]!) / l)) : 0; return Math.hypot(p[0] - a[0] - d[0]! * t, p[1] - a[1] - d[1]! * t, p[2] - a[2] - d[2]! * t); };
/** Wpisuje pola do atrybutu kości. Zwraca, ile wierzchołków trafiło do każdego pola. */
export function paint(b: BodyData, out: Float32Array, list: Patch[]): number[] {
  out.fill(0); return list.map(({ f, side, tone }) => {
    const m = side === 'L' ? -1 : 1, i = b.index.get(`${f.part}.${side}`) ?? b.index.get(f.part); if (i === undefined) return 0; const p = b.parts[i]!, all: { i: number; at: P3 }[] = [], { pos, nor } = b.bone;
    for (let v = p.v0; v < p.v0 + p.v; v++) { const at: P3 = [pos[v * 3]! * 1000 * m, -pos[v * 3 + 2]! * 1000, pos[v * 3 + 1]! * 1000]; if (f.box?.some((r, k) => r && (at[k]! < r[0] || at[k]! > r[1]))) continue; if (f.n) { const l = Math.hypot(f.n[0], f.n[1], f.n[2]); if ((nor[v * 3]! * m * f.n[0] - nor[v * 3 + 2]! * f.n[1] + nor[v * 3 + 1]! * f.n[2]) / l < f.n[3]) continue; } all.push({ i: v, at }); }
    if (f.touch) { const j = b.index.get(`${f.touch}.${side}`) ?? b.index.get(f.touch), r = f.r ?? 7; let k = 0; if (j !== undefined) { const q = b.parts[j]!, mp = b.muscle.pos, cells = new Map<string, P3[]>(), cell = (x: P3) => x.map((c) => Math.floor(c / r)); for (let v = q.v0; v < q.v0 + q.v; v++) { const at: P3 = [mp[v * 3]! * 1000 * m, -mp[v * 3 + 2]! * 1000, mp[v * 3 + 1]! * 1000], key = cell(at).join(); const l = cells.get(key); if (l) l.push(at); else cells.set(key, [at]); }
      for (const v of all) { const [x, y, z] = cell(v.at) as P3; let hit = false; for (let dx = -1; dx < 2 && !hit; dx++) for (let dy = -1; dy < 2 && !hit; dy++) for (let dz = -1; dz < 2 && !hit; dz++) hit = !!cells.get(`${x + dx},${y + dy},${z + dz}`)?.some((a) => (a[0] - v.at[0]) ** 2 + (a[1] - v.at[1]) ** 2 + (a[2] - v.at[2]) ** 2 < r * r); if (hit) { out[v.i] = tone; k++; } } }
      if (!k) for (const v of all) out[v.i] = tone; return k; }
    // Linia z danych bywa kilka milimetrów obok kości, więc najpierw przykleja się do jej powierzchni.
    const line = f.near?.map((q) => all.reduce((x, y) => (gap(y.at, q, q) < gap(x.at, q, q) ? y : x), all[0]!)?.at).filter((x): x is P3 => !!x); let n = 0;
    for (const v of all) { if (line) { let d = Infinity; for (let k = 0; k < line.length; k++) d = Math.min(d, gap(v.at, line[k]!, line[k + 1] ?? line[k]!)); if (d > (f.r ?? 12)) continue; } out[v.i] = tone; n++; }
    return n;
  });
}
