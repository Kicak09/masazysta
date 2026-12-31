import { influence, J, JOINTS } from '../motion/rig';
import type { Chunk } from './body';

/**
 * W modelu ręka zwisa i skóra ramienia jest zrośnięta ze skórą boku klatki. Gdy ręka się unosi, zrost ciągnie się jak skrzydło.
 * Tu skóra zostaje rozcięta wzdłuż rowka aż do właściwej pachy, a powstałe otwory dostają po ściance:
 * jedna jedzie z ręką, druga zostaje na klatce. W spoczynku ścianki leżą w środku ciała i nie są rysowane.
 */
const TOP = 1.216, LOW = 0.95;
/** Wygładza udział ręki w fałdach pachy, żeby skóra rozciągała się na kilku centymetrach, a nie na jednym trójkącie. */
function blend(c: Chunk, w: Float32Array, armness: (i: number) => number, n0: number): void {
  const p = c.pos, near = (i: number) => { const x = Math.abs(p[i * 3]!), y = p[i * 3 + 1]!; return x > 0.09 && x < 0.26 && y > 1.15 && y < 1.36; }; const link = new Map<number, Set<number>>(); const join = (a: number, b: number) => { (link.get(a) ?? link.set(a, new Set()).get(a)!).add(b); };
  const idx = c.idx; for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) { const a = idx[t + e]!, b = idx[t + (e + 1) % 3]!; if (near(a) && near(b)) { join(a, b); join(b, a); } }
  for (const i of link.keys()) if (w[i]! < 0 && i < n0) w[i] = armness(i); const ids = [...link.keys()], next = new Float32Array(ids.length);
  for (let it = 0; it < 30; it++) { ids.forEach((i, k) => { const y = p[i * 3 + 1]!, x = Math.abs(p[i * 3]!), f = 0.65 * Math.min(1, Math.max(0, (y - 1.165) / 0.03)) * Math.min(1, Math.max(0, (1.34 - y) / 0.03)) * Math.min(1, Math.max(0, (x - 0.1) / 0.02)) * Math.min(1, Math.max(0, (0.25 - x) / 0.02)); let s = 0; const l = link.get(i)!; for (const j of l) s += w[j]!; next[k] = w[i]! + f * (s / l.size - w[i]!); }); ids.forEach((i, k) => { w[i] = next[k]!; }); }
}
interface Wall { own: 0 | 1; rim: number[]; grid: number[][] }      // rim: wierzchołki skóry na brzegu cięcia, grid[i][0] leży dokładnie na nich
/**
 * Skóra wokół cięcia wybrzusza się w stronę dawnego zrostu, a ścianka jest płaska, więc po uniesieniu ręki zostawałaby kieszonka z ostrym brzegiem.
 * Tu ścianka i kilka centymetrów skóry wygładzają się razem: bok klatki i spód ramienia przechodzą w pachę jedną gładką powierzchnią.
 */
function relax(c: Chunk, walls: Wall[]): void {
  const p = c.pos, idx = c.idx, patch = c.patch!; const weld = new Map<number, number>(), f = new Map<number, number>();
  const link = new Map<number, Set<number>>(), join = (a: number, b: number) => { (link.get(a) ?? link.set(a, new Set()).get(a)!).add(b); }; const near = (i: number) => { const x = Math.abs(p[i * 3]!), y = p[i * 3 + 1]!; return x > 0.06 && x < 0.27 && y > 0.98 && y < 1.32; };
  for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) { const a = idx[t + e]!, b = idx[t + (e + 1) % 3]!; if (near(a) && near(b)) { join(a, b); join(b, a); } }
  const gap = (a: number, b: number) => Math.hypot(p[a * 3]! - p[b * 3]!, p[a * 3 + 1]! - p[b * 3 + 1]!, p[a * 3 + 2]! - p[b * 3 + 2]!);
  for (const { own, rim, grid } of walls) {
    const F = rim[0]!, B = rim[rim.length - 1]!, reach = own ? 0.034 : 0.055; const ends = (v: number) => smooth(Math.min(gap(v, F), gap(v, B)) / 0.03); const far = new Map<number, number>(); let edge = rim.slice(1, -1); for (const v of edge) far.set(v, 0);
    while (edge.length) { const next: number[] = []; for (const a of edge) for (const b of link.get(a) ?? []) { const d = far.get(a)! + gap(a, b); if (b !== F && b !== B && d < reach && d < (far.get(b) ?? 9)) { far.set(b, d); next.push(b); } } edge = next; }
    for (const [v, d] of far) f.set(v, Math.max(f.get(v) ?? 0, smooth(1.25 * (1 - d / reach)) * ends(v)));
    grid.forEach((col, i) => { weld.set(col[0]!, rim[i]!); if (i && i + 1 < grid.length) for (let r = 1; r + 1 < col.length; r++) f.set(col[r]!, 1); });
  }
  const last = (g: number[]) => g[g.length - 1]!, peak: number[] = []; for (const a of walls) for (const b of walls) if (a.own && !b.own && a.rim[0] === b.rim[0]) a.grid.forEach((g, i) => { if (i && i + 1 < a.grid.length) { weld.set(last(b.grid[i]!), last(g)); peak.push(last(g)); } });   // szczyt pachy jest wspólny dla obu ścianek
  const id = (v: number) => weld.get(v) ?? v; for (let t = 0; t < patch.length; t += 3) for (let e = 0; e < 3; e++) { const a = id(patch[t + e]!), b = id(patch[t + (e + 1) % 3]!); if (a !== b) { join(a, b); join(b, a); } }
  const ids = [...f.keys()].filter((v) => f.get(v)! > 0.001), out = new Float32Array((ids.length + peak.length) * 3); const run = (arr: Float32Array | Uint8Array, times: number, list: number[], k: (v: number) => number) => { for (let it = 0; it < times; it++) { list.forEach((v, n) => { const l = link.get(v)!, w = 0.7 * k(v); for (let j = 0; j < 3; j++) { let s = 0; for (const u of l) s += arr[u * 3 + j]!; out[n * 3 + j] = arr[v * 3 + j]! * (1 - w) + (s / l.size) * w; } }); list.forEach((v, n) => { for (let j = 0; j < 3; j++) arr[v * 3 + j] = out[n * 3 + j]!; }); } };
  run(p, 160, ids, (v) => f.get(v)!); if (c.col) { const col = new Float32Array(c.col); const all = [...ids, ...peak]; run(col, 260, all, (v) => f.get(v) ?? 1); for (const v of all) for (let j = 0; j < 3; j++) c.col[v * 3 + j] = col[v * 3 + j]!; }
  // Normalne liczone od nowa wspólnie dla skóry i ścianki, żeby światło nie zdradzało szwu.
  const sum = new Map<number, [number, number, number]>(); const face = (a: number, b: number, d: number) => { const u = [0, 1, 2].map((j) => p[b * 3 + j]! - p[a * 3 + j]!), w = [0, 1, 2].map((j) => p[d * 3 + j]! - p[a * 3 + j]!), n = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!]; for (const v of [a, b, d]) { const s = sum.get(v) ?? sum.set(v, [0, 0, 0]).get(v)!; for (let j = 0; j < 3; j++) s[j]! += n[j]!; } };
  for (let t = 0; t < idx.length; t += 3) if (near(idx[t]!)) face(idx[t]!, idx[t + 1]!, idx[t + 2]!); const top = new Set(peak);
  for (let t = 0; t < patch.length; t += 3) face(id(patch[t]!), id(patch[t + 1]!), id(patch[t + 2]!));
  // Na szczycie obie ścianki patrzą na siebie, a po uniesieniu ręki pacha patrzy w dół: normalna przechodzi tam płynnie z boku ku dołowi.
  const down = new Map<number, number>(); for (const w of walls) for (const g of w.grid) g.forEach((v, r) => down.set(id(v), (r / (g.length - 1)) ** 2));
  for (const v of [...ids, ...top]) { const s = sum.get(v); if (!s) continue; const q = Math.hypot(...s) || 1, dn = down.get(v) ?? 0; for (let j = 0; j < 3; j++) s[j] = (s[j]! / q) * (1 - dn) - (j === 1 ? dn : 0); const l = Math.hypot(...s) || 1, k = top.has(v) ? 1 : Math.min(1, f.get(v)! * 3), n = [0, 1, 2].map((j) => c.nor[v * 3 + j]! * (1 - k) + (s[j]! / l) * k), m = Math.hypot(...n) || 1; for (let j = 0; j < 3; j++) c.nor[v * 3 + j] = n[j]! / m; }
  for (const [v, r] of weld) for (let j = 0; j < 3; j++) { p[v * 3 + j] = p[r * 3 + j]!; c.nor[v * 3 + j] = c.nor[r * 3 + j]!; if (c.col) c.col[v * 3 + j] = c.col[r * 3 + j]!; }
}
const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
export function openArmpits(c: Chunk): void {
  const f = new Float32Array(JOINTS.length), p = c.pos, n0 = p.length / 3, idx = c.idx; const arm = new Float32Array(n0).fill(-1);
  let tone = 0; { let d = 9; for (let i = 0; i < n0; i++) { const q = Math.hypot(p[i * 3]! + 0.14, p[i * 3 + 1]! - 1.03, p[i * 3 + 2]! - 0.08); if (q < d) { d = q; tone = i; } } }
  const armness = (i: number) => { influence(p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!, f); const s = p[i * 3]! < 0 ? 'R' : 'L'; return f[J[`ramie.${s}`]]! + f[J[`ramie-pol.${s}`]]! + f[J[`przedramie.${s}`]]! + f[J[`lokiec-pol.${s}`]]!; };
  const inZone = (i: number) => { const x = Math.abs(p[i * 3]!), y = p[i * 3 + 1]!; return x > 0.12 && x < 0.22 && y > LOW && y < TOP; };
  for (let i = 0; i < n0; i++) if (inZone(i)) arm[i] = armness(i);
  const side = new Int8Array(idx.length / 3).fill(-1); for (let t = 0; t < side.length; t++) { const a = arm[idx[t * 3]!]!, b = arm[idx[t * 3 + 1]!]!, d = arm[idx[t * 3 + 2]!]!; if (a >= 0 && b >= 0 && d >= 0) side[t] = a + b + d > 1.5 ? 1 : 0; }
  const edge = new Map<number, [number, number, number]>(); const cut: [number, number, number][] = [];                // krawędź: od, do (w kierunku trójkąta ręki), trójkąt
  for (let t = 0; t < side.length; t++) if (side[t]! >= 0) for (let e = 0; e < 3; e++) { const a = idx[t * 3 + e]!, b = idx[t * 3 + (e + 1) % 3]!, k = Math.min(a, b) * n0 + Math.max(a, b), o = edge.get(k); if (!o) edge.set(k, [a, b, t]); else if (side[o[2]] !== side[t]) cut.push(side[t] === 1 ? [a, b, t] : o); }
  const walls: Wall[] = []; const X: number[] = [], N: number[] = [], C: number[] = [], A: { i: number; v: number }[] = [], patch: number[] = []; const from: [number, number][] = []; let n = n0;
  const add = (x: number, y: number, z: number, nx: number, ny: number, nz: number, like: number, w: number, k = 0) => { X.push(x, y, z); N.push(nx, ny, nz); from.push([like, k]); A.push({ i: n, v: w }); return n++; };
  const nrm = (v: number, x: number, k: number): [number, number, number] => { const a = [c.nor[v * 3]! * (1 - k) + x * k, c.nor[v * 3 + 1]! * (1 - k) - 0.28 * k, c.nor[v * 3 + 2]! * (1 - k)], l = Math.hypot(...a) || 1; return [a[0]! / l, a[1]! / l, a[2]! / l]; };
  for (const s of [-1, 1]) {
    const next = new Map<number, number>(); for (const [a, b] of cut) if (p[a * 3]! * s > 0) next.set(a, b); if (next.size < 6) continue;
    // Najdłuższy łańcuch krawędzi to rowek między ręką a klatką.
    const ends = new Set(next.values()); let best: number[] = []; for (const a of next.keys()) { if (ends.has(a)) continue; const l = [a]; let q = next.get(a); while (q !== undefined && l.length < 4000) { l.push(q); q = next.get(q); } if (l.length > best.length) best = l; }
    if (best.length < 6) continue;
    // Brzeg cięcia idzie po krawędziach trójkątów, więc jest zębaty. W rowku tego nie widać, a po uniesieniu ręki tak, dlatego jest wyrównany.
    for (let it = 0; it < 26; it++) for (const arr of [p, c.nor]) { const old = best.map((v) => [arr[v * 3]!, arr[v * 3 + 1]!, arr[v * 3 + 2]!]); for (let i = 1; i + 1 < best.length; i++) for (let k = 0; k < 3; k++) arr[best[i]! * 3 + k] = old[i]![k]! * 0.4 + (old[i - 1]![k]! + old[i + 1]![k]!) * 0.3; }
    const F = best[0]!, B = best[best.length - 1]!; const copy = new Map<number, number>(); for (const v of best.slice(1, -1)) copy.set(v, add(p[v * 3]!, p[v * 3 + 1]!, p[v * 3 + 2]!, c.nor[v * 3]!, c.nor[v * 3 + 1]!, c.nor[v * 3 + 2]!, v, 1));
    for (let t = 0; t < side.length; t++) if (side[t] === 1) for (let e = 0; e < 3; e++) { const m = copy.get(idx[t * 3 + e]!); if (m !== undefined) idx[t * 3 + e] = m; }
    for (const v of best.slice(1, -1)) arm[v] = 0;
    for (let t = 0; t < side.length; t++) if (side[t]! >= 0) for (let e = 0; e < 3; e++) { const v = idx[t * 3 + e]!; if (v < n0 && v !== F && v !== B && p[v * 3]! * s > 0 && p[v * 3 + 1]! < 1.185) arm[v] = side[t]!; }
    // Wypieczony cień rowka zostałby na uniesionej ręce jako ciemna plama, więc jest tu jaśniejszy.
    if (c.col) { const near = best.filter((_, i) => i % 3 === 0); for (let i = 0; i < n0; i++) { if (p[i * 3]! * s < 0.11 || p[i * 3 + 1]! < 0.98 || p[i * 3 + 1]! > 1.3) continue; let d = 1; for (const v of near) d = Math.min(d, Math.hypot(p[v * 3]! - p[i * 3]!, p[v * 3 + 1]! - p[i * 3 + 1]!, p[v * 3 + 2]! - p[i * 3 + 2]!)); const k = 0.8 * Math.min(1, Math.max(0, 1.35 - d / 0.03)); if (k > 0) for (let j = 0; j < 3; j++) { const own = c.col[i * 3 + j]!, t = c.col[tone * 3 + j]! * 1.06; if (own < t) c.col[i * 3 + j] = own + (t - own) * k; } } }
    const P = (v: number, k: number) => p[v * 3 + k]!; const zF = P(F, 2), zB = P(B, 2), ROWS = 6;
    for (const own of [1, 0]) {                                // 1: ścianka ramienia, 0: ścianka klatki
      const grid = best.map((v) => { const t = Math.min(1, Math.max(0, (P(v, 2) - zF) / (zB - zF || 1))); const top = [P(F, 0) + (P(B, 0) - P(F, 0)) * t, Math.max(P(F, 1) + (P(B, 1) - P(F, 1)) * t, P(v, 1)), P(v, 2)] as const; return Array.from({ length: ROWS + 1 }, (_, r) => { const k = r / ROWS, bulge = Math.sin(k * Math.PI) * 0.006 * s * (own ? -1 : 1); const end = v === F || v === B; return add(P(v, 0) + (top[0] - P(v, 0)) * k + (end ? 0 : bulge), P(v, 1) + (top[1] - P(v, 1)) * k, P(v, 2), ...nrm(v, s * (own ? -0.96 : 0.96), Math.min(1, k * 2.2)), v, end ? 0.5 : own ? 1 - 0.5 * k ** 3 : 0.5 * k ** 3, Math.min(1, k * 2.5)); }); });
      walls.push({ own: own as 0 | 1, rim: own ? best.map((v) => copy.get(v) ?? v) : best, grid });
      for (let i = 0; i + 1 < grid.length; i++) for (let r = 0; r < ROWS; r++) { const a = grid[i]![r]!, b = grid[i + 1]![r]!, d = grid[i]![r + 1]!, e = grid[i + 1]![r + 1]!; patch.push(...(own ? [b, a, d, b, d, e] : [a, b, d, b, e, d])); }
    }
  }
  if (!patch.length) return; const grow = <T extends Float32Array | Uint8Array | Uint16Array>(a: T, k: number, b: ArrayLike<number>): T => { const o = new (a.constructor as new (n: number) => T)(n * k); o.set(a); o.set(b as never, a.length); return o; };
  c.pos = grow(p, 3, X); c.nor = grow(c.nor, 3, N); const skin = [0, 0, 0];
  if (c.col) { for (let i = 0; i < n0 * 3; i++) skin[i % 3]! += c.col[i]! / n0; }        // średni kolor skóry: ścianki nie są ciemniejsze od reszty
  for (const [v, m] of from) for (let k = 0; k < 3; k++) C.push(c.col ? c.col[v * 3 + k]! * (1 - m) + skin[k]! * m : 0); if (c.col) c.col = grow(c.col, 3, C); c.part = grow(c.part, 1, from.map(([v]) => c.part[v]!));
  const w = new Float32Array(n).fill(-1); w.set(arm); for (const a of A) w[a.i] = a.v; c.patch = new Uint32Array(patch); c.arm = w; relax(c, walls); blend(c, w, armness, n0);
  // Ścianka zaczyna się dokładnie tam, gdzie skóra, i ku górze oddaje połowę ruchu ręce, a połowę klatce.
  for (const { rim, grid } of walls) { const a = w[rim[0]!]!, b = w[rim[rim.length - 1]!]!; grid.forEach((col, i) => { const t = i / (grid.length - 1), up = a + (b - a) * t, w0 = w[rim[i]!]!; col.forEach((v, r) => { w[v] = w0 + (up - w0) * (r / (col.length - 1)) ** 2; }); }); }
}
