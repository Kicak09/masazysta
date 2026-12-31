import { expect, test } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { decode } from '../src/scene/body';
import { NAMES, underSkin } from '../src/data/podskora';

/** Który mięsień leży pierwszy pod każdym wierzchołkiem skóry. `GEN=1 npx vitest run tests/podskora.test.ts` liczy plik od nowa po zmianie modelu. */
const j = (f: string) => JSON.parse(readFileSync('public/model/' + f, 'utf8')), b = decode(j('body.json'), j('points.json'), new Uint8Array(inflateRawSync(readFileSync('public/model/body.bin'))));
test.runIf(process.env.GEN)('liczy, co jest pod skórą', { timeout: 300000 }, () => {
  const { pos: p, idx, part } = b.muscle, C = 0.02, grid = new Map<string, number[]>(), key = (x: number, y: number, z: number) => `${Math.floor(x / C)},${Math.floor(y / C)},${Math.floor(z / C)}`;
  for (let i = 0; i < idx.length; i += 3) { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let e = 0; e < 3; e++) for (let c = 0; c < 3; c++) { const v = p[idx[i + e]! * 3 + c]!; lo[c] = Math.min(lo[c]!, v); hi[c] = Math.max(hi[c]!, v); } for (let x = Math.floor(lo[0]! / C); x <= Math.floor(hi[0]! / C); x++) for (let y = Math.floor(lo[1]! / C); y <= Math.floor(hi[1]! / C); y++) for (let z = Math.floor(lo[2]! / C); z <= Math.floor(hi[2]! / C); z++) { const k = `${x},${y},${z}`, l = grid.get(k); if (l) l.push(i); else grid.set(k, [i]); } }
  const base = (i: number) => b.parts[i]!.id.replace(/\.[LR]$/, ''), names = [...new Set(b.parts.filter((x) => x.kind === 'muscle').map((x) => x.id.replace(/\.[LR]$/, '')))].sort(), n = b.skin.pos.length / 3, out = new Uint8Array(n);
  for (let v = 0; v < n; v++) {
    const o = [0, 1, 2].map((c) => b.skin.pos[v * 3 + c]! + b.skin.nor[v * 3 + c]! * 0.004), d = [0, 1, 2].map((c) => -b.skin.nor[v * 3 + c]!); const seen = new Set<number>(); for (let s = 0; s < 0.05; s += 0.005) for (const i of grid.get(key(o[0]! + d[0]! * s, o[1]! + d[1]! * s, o[2]! + d[2]! * s)) ?? []) seen.add(i);
    let best = 0.05, id = 0; for (const i of seen) { const a = idx[i]! * 3, B = idx[i + 1]! * 3, c = idx[i + 2]! * 3, e1 = [0, 1, 2].map((q) => p[B + q]! - p[a + q]!), e2 = [0, 1, 2].map((q) => p[c + q]! - p[a + q]!), P = [d[1]! * e2[2]! - d[2]! * e2[1]!, d[2]! * e2[0]! - d[0]! * e2[2]!, d[0]! * e2[1]! - d[1]! * e2[0]!], det = e1[0]! * P[0]! + e1[1]! * P[1]! + e1[2]! * P[2]!; if (Math.abs(det) < 1e-12) continue; const T = [0, 1, 2].map((q) => o[q]! - p[a + q]!), u = (T[0]! * P[0]! + T[1]! * P[1]! + T[2]! * P[2]!) / det; if (u < 0 || u > 1) continue; const Q = [T[1]! * e1[2]! - T[2]! * e1[1]!, T[2]! * e1[0]! - T[0]! * e1[2]!, T[0]! * e1[1]! - T[1]! * e1[0]!], w = (d[0]! * Q[0]! + d[1]! * Q[1]! + d[2]! * Q[2]!) / det; if (w < 0 || u + w > 1) continue; const t = (e2[0]! * Q[0]! + e2[1]! * Q[1]! + e2[2]! * Q[2]!) / det; if (t > 0 && t < best) { best = t; id = names.indexOf(base(part[idx[i]!]!)) + 1; } } out[v] = id;
  }
  // Ciąg powtórzeń: numer i liczba, zapisane jako base64.
  const rle: number[] = []; for (let i = 0; i < n; ) { let k = 1; while (i + k < n && k < 255 && out[i + k] === out[i]) k++; rle.push(out[i]!, k); i += k; }
  writeFileSync('src/data/podskora.ts', `/** Pierwszy mięsień pod każdym wierzchołkiem skóry. Plik liczy tests/podskora.test.ts (GEN=1), nie zmieniać ręcznie. */\nexport const NAMES = '${names.join(' ')}'.split(' ');\nconst RLE = '${Buffer.from(rle).toString('base64')}';\n/** Numer nazwy plus jeden, zero to nic. */\nexport const underSkin = (): Uint8Array => { const s = atob(RLE), o: number[] = []; for (let i = 0; i < s.length; i += 2) for (let k = s.charCodeAt(i + 1); k > 0; k--) o.push(s.charCodeAt(i)); return Uint8Array.from(o); };\n`);
});
test('mapa mięśni pod skórą pasuje do modelu', () => {
  const u = underSkin(); expect(u.length).toBe(b.skin.pos.length / 3); const share = (m: string) => { const k = NAMES.indexOf(m) + 1; let n = 0; for (const x of u) if (x === k) n++; return n; };
  for (const m of ['rectus-femoris', 'gastrocnemius', 'vastus-lateralis', 'biceps-femoris', 'gluteus-maximus', 'latissimus', 'trapezius-gora', 'pectoralis-major']) expect(share(m), m).toBeGreaterThan(40);
});
