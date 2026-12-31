/** Dopisuje do points.json guzki kostne, których nie było w pierwszym eksporcie, i poprawia te źle postawione.
 *  Uruchom: npx esbuild scripts/anatomia/guzki.ts --bundle --format=esm --platform=node --outfile=scripts/anatomia/guzki.mjs && node scripts/anatomia/guzki.mjs  (liczy z gotowej siatki body.bin) */
import { readFileSync, writeFileSync } from 'node:fs'; import { inflateRawSync } from 'node:zlib'; import { Vector3 } from 'three'; import { decode, through, toScene, dirToScene } from '../../src/scene/body';
const R = new URL('../../public/model/', import.meta.url).pathname; const M = JSON.parse(readFileSync(R + 'points.json', 'utf8')), b = decode(JSON.parse(readFileSync(R + 'body.json', 'utf8')), M, new Uint8Array(inflateRawSync(readFileSync(R + 'body.bin'))));
type P = [number, number, number]; const A: [number, number] = [-9999, 9999];
/** Skrajny punkt kości w kierunku `d`, w pudełku (mm atlasu, strona prawa: x−, przód: y−). */
const ext = (id: string, d: P, box: [number, number][] = [A, A, A]): P => { const p = b.parts[b.index.get(id)!]!; let best: P | null = null, bv = -Infinity; for (let i = p.v0; i < p.v0 + p.v; i++) { const v: P = [b.bone.pos[i * 3]! * 1000, -b.bone.pos[i * 3 + 2]! * 1000, b.bone.pos[i * 3 + 1]! * 1000]; if (v.some((x, k) => x < box[k]![0] || x > box[k]![1])) continue; const s = v[0] * d[0] + v[1] * d[1] + v[2] * d[2]; if (s > bv) { bv = s; best = v; } } if (!best) throw new Error(id); return best; };
const T: P = [0, -1, 0], F: P = [0, 1, 0], B: P = [1, 0, 0], M_: P = [-1, 0, 0];
const LOW = ext('promieniowa.R', [0, 0, -1])[2];
const L: Record<string, [P, P]> = {
  'kat-gorny': [ext('lopatka.R', [0.1, 0, 1], [[-95, -59], A, A]), T],
  'brzeg-krzyzowej': [ext('krzyzowa', [-1, 0.3, 0], [A, A, [852, 864]]), T],
  'szczyt-kretarza': [ext('udowa.R', [-0.35, 0.2, 1], [[-150, -114], A, A]), [0.9, -0.2, -0.35]],
  'wciecie-mostka': [ext('mostek', [0, -0.2, 1], [[-7, 7], A, A]), [0, 0.8, -0.5]],
  'kat-mostka': [ext('mostek', [0, -1, 0], [[-8, 8], A, [1288, 1306]]), F],
  'guzek-wiekszy': [ext('ramienna.R', [-1, 0, 0.35], [A, A, [1290, 1360]]), B],
  'guzek-gerdyego': [ext('piszczel.R', [-0.8, -1, 0.2], [A, A, [372, 398]]), [0.6, 0.8, 0]],
  'gesia-stopka': [ext('piszczel.R', [1, -0.75, 0], [A, A, [350, 362]]), [-0.8, 0.6, 0]],
  'podporka-skokowa': [ext('pietowa.R', [1, -0.25, 0.1], [A, [-95, -50], A]), M_],
  'guzek-listera': [ext('promieniowa.R', [0, 1, 0], [A, A, [LOW + 6, LOW + 16]]), T],
  lodkowata: [ext('step.R', [1, -0.4, 0], [A, [-125, -80], A]), M_],
  'podstawa-piatej': [ext('stopa.R', [-1, 0.9, 0], [[-150, -105], A, A]), B],
  'wyrostek-promieniowy': [ext('promieniowa.R', [-0.4, 0, -1]), B],
  'kolec-przedni-dolny': [[-98, -128, 868], F],
  'guzek-mniejszy': [ext('ramienna.R', [0.35, -1, 0], [A, A, [1312, 1332]]), F],
  'glowa-promieniowa': [ext('promieniowa.R', [-1, 0.5, 0], [A, A, [1030, 1047]]), [0.9, -0.44, 0]],
  grochowata: [ext('nadgarstek.R', [1, -0.8, 0]), F],
  'wyrostek-lokciowy-dol': [ext('lokciowa.R', [0.1, 0.4, -1]), T],
  'rowek-miedzyguzkowy': [[-178, -91, 1328], [0.45, 0.9, 0]],
  lodeczkowata: [[-280, -121, 808], [0.95, -0.2, 0]],
  'tetno-promieniowa': [ext('promieniowa.R', [-0.3, -1, 0], [A, A, [LOW + 12, LOW + 22]]), F],
  'tetno-ramienna': [[-212, -98, 1052], F],
  'tetno-szyjna': [[-27, -96, 1422], F],
  'tetno-podkolanowa': [[-86, -44, 422], T],
  'tetno-piszczelowa': [[-60, -45, 52], [-1, -0.2, 0]],
  'tetno-grzbietowa': [ext('step.R', [0, 0, 1], [[-90, -76], [-135, -112], A]), [0, 0.3, -1]],
};
/** TYLKO=a,b: policz same wymienione guzki, resztę pliku zostaw bez zmian. */
const ONLY = process.env.TYLKO?.split(',');
for (const [id, [p, d]] of Object.entries(L).filter(([k]) => !ONLY || ONLY.includes(k))) for (const side of ['R', 'L'] as const) {
  const m = side === 'L' ? -1 : 1, dd = dirToScene([d[0] * m, d[1], d[2]]), at = toScene([p[0] * m, p[1], p[2]]); const hit = through(b, at.clone().addScaledVector(dd, -0.075), dd, ['skin'], 0.08); // najdalsza skóra przed kością
  let s: Vector3 | null = hit[0]?.at ?? null; if (s && id === 'szczyt-kretarza') { const near = through(b, at.clone().addScaledVector(dd, -0.05), dd, ['skin'], 0.055)[0]; if (near) s = near.at; } if (!s) throw new Error(`Brak skóry nad ${id}.${side}`);
  const r1 = (x: number) => Math.round(x * 10) / 10; const n = Math.hypot(...d); M.kosci[`${id}.${side}`] = { s: [r1(s.x * 1000), r1(-s.z * 1000), r1(s.y * 1000)], d: [d[0] * m / n, d[1] / n, d[2] / n].map((x) => Math.round(x * 1000) / 1000) }; if (side === 'R') console.log(id, 'kość', p.map(Math.round).join(','), 'skóra', M.kosci[`${id}.R`].s.join(','), 'mm', (s.distanceTo(at) * 1000).toFixed(0));
}
/** Punkty pracy przesunięte po uwagach: cel w mięśniu i kierunek nacisku. */
const PKT: Record<string, { m: string; q: P; d: P }> = { 'nadgrzebieniowy-1': { m: 'supraspinatus', q: [-97, -31, 1344], d: [0, -0.447, -0.894] }, 'biodrowy-1': { m: 'iliacus', q: [-105.3, -124.3, 918], d: [-0.287, 0.958, 0] }, 'naprezacz-1': { m: 'tfl', q: [-136.7, -134.7, 850], d: [0.707, 0.707, 0] } };
for (const [id, { m: mus, q, d }] of Object.entries(PKT).filter(([k]) => !ONLY || ONLY.includes(k))) for (const side of ['R', 'L'] as const) {
  const k = side === 'L' ? -1 : 1, dd = dirToScene([d[0] * k, d[1], d[2]]), at = toScene([q[0] * k, q[1], q[2]]); const all = through(b, at.clone().addScaledVector(dd, -0.09), dd, ['skin', 'muscle', 'vessel', 'bone'], 0.11).map((h) => ({ id: b.parts[h.part]!.id, kind: b.parts[h.part]!.kind, at: h.at, dist: h.dist })); const s = all.find((h) => h.kind === 'skin')!, hit = all.find((h) => h.id === `${mus}.${side}`)!; if (!hit) throw new Error(`${id}: ${all.map((x) => x.id)}`);
  const r1 = (x: number) => Math.round(x * 10) / 10; M.punkty[`${id}.${side}`] = { m: `${mus}.${side}`, s: [r1(s.at.x * 1000), r1(-s.at.z * 1000), r1(s.at.y * 1000)], q: [r1(hit.at.x * 1000), r1(-hit.at.z * 1000), r1(hit.at.y * 1000)], d: [d[0] * k, d[1], d[2]], g: r1((hit.dist - s.dist) * 1000), nad: all.filter((h) => h.kind === 'muscle' && h.dist < hit.dist).map((h) => h.id) }; if (side === 'R') console.log(id, JSON.stringify(M.punkty[`${id}.R`]), all.map((x) => `${x.id} ${((x.dist - s.dist) * 1000).toFixed(0)}`).join(', '));
}
writeFileSync(R + 'points.json', JSON.stringify(M));
