import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { CONDITIONS, MUSCLES, TESTS } from '../src/data';
import { BONES, SPINE } from '../src/data/atlas';
import { PART_OF } from '../src/data/kosci';
import { EXERCISE, EXERCISES, KITS, PLANS } from '../src/data/exercises';
import { JOINTS as STAWY } from '../src/data/joints';
import { ASK, testRoute } from '../src/data/palec';
import { after, NEW_BACK, RUNGS } from '../src/data/powrot';
import { URGENT } from '../src/data/pilne';
import { ROUTINES, total } from '../src/data/routines';
import { search } from '../src/data/szukaj';
import { checkMotion, CHECKS, MUSCLE_CHECK } from '../src/motion/checks';
import { CLIP_IDS, clipOf } from '../src/motion/clips';
import { mirror } from '../src/motion/mirror';
import { J, JOINTS, solve, type LimbPose, type Pose } from '../src/motion/rig';
import { SELF_CLIPS, selfClip } from '../src/motion/self';
import { SIDE_WAY, sideMotion } from '../src/motion/boku';
import { ownClip, SELF_WAY, selfMotion } from '../src/motion/sobie';
import { jointClip } from '../src/motion/stawy';
import { TEST_CLIPS, testClip } from '../src/motion/tests';
import type { Motion } from '../src/motion/types';
import { decode, dirToScene, nearestSkin, toScene } from '../src/scene/body';

const f = (n: string) => readFileSync(new URL(`../public/model/${n}`, import.meta.url));
const body = decode(JSON.parse(f('body.json').toString()), JSON.parse(f('points.json').toString()), new Uint8Array(inflateRawSync(f('body.bin'))));
const v3 = (v: THREE.Vector3): [number, number, number] => [v.x, v.y, v.z];
const point = (id: string) => { const p = body.marks.punkty[`${id}.R`]!; return { s: v3(toScene(p.s)), d: v3(dirToScene(p.d)) }; };
const off = (p: readonly number[]) => { const q = new THREE.Vector3(p[0], p[1], p[2]); return nearestSkin(body, q).at.distanceTo(q); };

/** Zakresy z zapasem na skrajne, ale możliwe ułożenia. Poza nimi staw wygląda na złamany. */
const limb = (l: LimbPose | undefined, bad: string[], at: string) => {
  if (!l) return; const r = (n: string, x: number | undefined, a: number, b: number) => { if (x !== undefined && (!Number.isFinite(x) || x < a || x > b)) bad.push(`${at} ${n} ${x.toFixed(0)}`); };
  r('kolano', l.kolano, -8, 155); r('łokieć', l.lokiec, -10, 150); r('biodro', l.biodro?.zgiecie, -45, 145); r('biodro bok', l.biodro?.bok, -45, 60); r('kostka', l.kostka?.grzbiet, -62, 50); r('nadgarstek', l.dlon?.zgiecie, -95, 90);
};
function audit(m: Motion): string[] {
  const bad: string[] = [], N = 48; let was: Pose | null = null, prev: number[][] | null = null;
  for (let i = 0; i <= N; i++) { const k = i / N, p = m.pose(k), s = solve(p); limb(p.R, bad, `${k.toFixed(2)} P`); limb(p.L, bad, `${k.toFixed(2)} L`); if (s.p.flat().some((x) => !Number.isFinite(x))) { bad.push(`${k}: liczba nieokreślona`); break; }
    if (s.p.some((x) => x[1] < -0.04)) bad.push(`${k.toFixed(2)}: staw pod podłogą`);
    if (prev) { const jump = Math.max(...s.p.map((x, j) => Math.hypot(x[0] - prev![j]![0]!, x[1] - prev![j]![1]!, x[2] - prev![j]![2]!))); const v = jump / (m.dur / N); if (v > 2.6 && !m.phase) bad.push(`${k.toFixed(2)}: skok ${v.toFixed(1)} m/s`); } prev = s.p; was = p; }
  void was; const a = solve(m.pose(0)).p, z = solve(m.pose(1)).p; const gap = Math.max(...a.map((x, j) => Math.hypot(x[0] - z[j]![0], x[1] - z[j]![1], x[2] - z[j]![2]))); if (gap > 0.02) bad.push(`pętla się nie zamyka: ${(gap * 100).toFixed(0)} cm`);
  for (const h of m.hands ?? []) { const d = off(h.at); if (d > 0.033) bad.push(`dłoń ${(d * 100).toFixed(1)} cm od skóry`); if (Math.hypot(...h.push) < 0.5) bad.push('dłoń bez kierunku'); }
  if (m.cues?.some((c) => c.text.length > 62)) bad.push('za długi podpis: ' + m.cues.find((c) => c.text.length > 62)!.text); return [...new Set(bad)];
}
const every = (l: string[], get: (id: string) => Motion | null) => it.each(l)('%s', (id) => { const m = get(id); expect(m, 'brak ruchu').not.toBeNull(); expect(audit(m!)).toEqual([]); });

describe('ruch ćwiczeń', () => { every(CLIP_IDS, clipOf); it('każde ćwiczenie ma ruch', () => { expect(EXERCISES.filter((e) => !clipOf(e.id)).map((e) => e.id)).toEqual([]); }); });
describe('ruch testów', () => { every(TEST_CLIPS, (id) => testClip(id)); it('każdy test pokazuje ruch, drogę palca albo jest samym pytaniem', () => { expect(TESTS.filter((t) => !testClip(t.id) && !testRoute(t) && !ASK.has(t.id)).map((t) => t.id)).toEqual([]); }); });
describe('ruch technik na stawach', () => { every(STAWY.map((j) => j.id), (id) => jointClip(id)); });
describe('praca na sobie', () => {
  every(SELF_CLIPS, selfClip); const own = MUSCLES.filter((m) => !m.look);
  it('każdy mięsień ma swój sposób', () => { expect(own.filter((m) => !SELF_WAY[m.id]).map((m) => m.id)).toEqual([]); });
  it('miejsca tylko do obejrzenia nie dostają ucisku na sobie', () => { expect(MUSCLES.filter((m) => m.look && SELF_WAY[m.id] && !('move' in SELF_WAY[m.id]!) && !['przechyl', 'obroty-dloni', 'recznik'].includes((SELF_WAY[m.id] as { clip?: string }).clip ?? '')).map((m) => m.id)).toEqual([]); });
  every(own.map((m) => m.id), (id) => selfMotion(id, point(MUSCLES.find((m) => m.id === id)!.points[0]!.id)));
});
describe('sprawdzenie ruchem', () => {
  it('każdy uczony mięsień ma ruch, który go napina', () => { expect(MUSCLES.filter((m) => !m.look && !(MUSCLE_CHECK[m.id] && CHECKS.includes(MUSCLE_CHECK[m.id]!))).map((m) => m.id)).toEqual([]); });
  every(MUSCLES.filter((m) => MUSCLE_CHECK[m.id]).map((m) => m.id), (id) => { const p = point(MUSCLES.find((m) => m.id === id)!.points[0]!.id); return checkMotion(MUSCLE_CHECK[id]!, p.s, p.d); });
});
describe('praca na boku', () => { every(MUSCLES.filter((m) => SIDE_WAY[m.id]).flatMap((m) => m.points.map((p) => p.id)), (id) => sideMotion(MUSCLES.find((m) => m.points.some((p) => p.id === id))!.id, point(id))); it('nazwy mięśni się zgadzają', () => { expect(Object.keys(SIDE_WAY).filter((x) => !MUSCLES.some((m) => m.id === x && !m.look))).toEqual([]); }); });
describe('kości pod palcem', () => {
  it.each(BONES.map((b) => [b.id, b] as const))('%s', (_, b) => {
    const m = body.marks.kosci[`${b.id}.R`]; expect(!!m || body.index.has(b.id), 'nie ma takiego miejsca na modelu').toBe(true); if (m) expect(off(v3(toScene(m.s)))).toBeLessThan(0.012);
    if (PART_OF[b.id]) expect(body.index.has(`${PART_OF[b.id]}.R`) || body.index.has(PART_OF[b.id]!), PART_OF[b.id]).toBe(true); if (b.move) expect(CHECKS).toContain(b.move[0]); expect(b.find.length).toBeGreaterThan(0); expect(b.lat.length).toBeGreaterThan(3);
  });
  it('kręgi do liczenia są na modelu, od góry w dół', () => { expect(SPINE.filter((s) => !body.index.has(s.id)).map((s) => s.id)).toEqual([]); const y = SPINE.map((s) => { const p = body.parts[body.index.get(s.id)!]!, b = body.bone.pos; let n = 0; for (let i = p.v0; i < p.v0 + p.v; i++) n += b[i * 3 + 1]!; return n / p.v; }); expect(y.every((x, i) => !i || x < y[i - 1]!)).toBe(true); });
});
describe('procedury po treningu', () => {
  it.each(ROUTINES.map((r) => [r.id, r] as const))('%s', (_, r) => {
    expect(r.ask.length).toBeGreaterThan(1); expect(total(r)).toBeGreaterThan(3 * 60); expect(total(r)).toBeLessThan(13 * 60);
    for (const s of r.steps) { expect([s.clip, s.move, s.point].filter(Boolean).length, s.name).toBe(1); if (s.clip) expect(ownClip(s.clip), s.clip).not.toBeNull(); if (s.move) expect(clipOf(s.move), s.move).not.toBeNull(); if (s.point) expect(!!s.grip && !!s.motion && !!s.pose, s.name).toBe(true); expect(s.t.length, s.name).toBeLessThan(235); if (r.who === 'sam') expect(s.point, s.name).toBeUndefined(); }
  });
  it('dłoń kończy przed pachwiną i przed dołem pod kolanem', () => {
    const groin = 800, bad: string[] = []; for (const r of ROUTINES) for (const s of r.steps) { if (!s.from || !s.to) continue; for (const p of [s.from, s.to]) { const d = off(v3(toScene(p))); if (d > 0.033) bad.push(`${r.id} ${s.name}: ${(d * 100).toFixed(1)} cm od skóry`); }
      if (/przód uda/i.test(s.name) && s.to[2] > groin - 140) bad.push(`${r.id} ${s.name}: za wysoko`); if (/łydka/i.test(s.name) && s.to[2] > 355) bad.push(`${r.id} ${s.name}: dół pod kolanem`); if (/uda: dł|łydka: dł/i.test(s.name)) expect(s.stop, s.name).toBeTruthy(); } expect(bad).toEqual([]);
  });
});
describe('odbicie na lewą stronę', () => { it.each(['wspiecia', 'most', 'mucha'].filter((x) => clipOf(x)))('%s', (id) => { const m = clipOf(id)!, w = mirror(m); for (const k of [0, 0.3, 0.6]) { const a = solve(m.pose(k)), b = solve(w.pose(k)); JOINTS.forEach((n) => { const o = n.endsWith('.R') ? n.replace('.R', '.L') : n.replace('.L', '.R'); const x = a.p[J[n]]!, y = b.p[J[o as typeof n]]!; expect(Math.abs(x[0] + y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]), n).toBeLessThan(0.01); }); } }); });
describe('plany ćwiczeń', () => {
  it('istnieją i prowadzą do ćwiczeń z ruchem', () => { const all = [...Object.values(PLANS).flatMap((s) => s.flatMap((x) => x.ex)), ...KITS.flatMap((k) => k.ex)]; expect([...new Set(all)].filter((x) => !EXERCISE[x])).toEqual([]); expect(Object.keys(PLANS).filter((c) => !CONDITIONS.some((x) => x.id === c))).toEqual([]); });
  it('groźne objawy nie dostają ćwiczeń', () => { expect(CONDITIONS.filter((c) => ['teraz', 'dzis'].includes(c.urgency) && PLANS[c.id]).map((c) => c.id)).toEqual([]); });
});
describe('powrót do biegania', () => {
  it('utykanie zatrzymuje, gorszy dzień cofa, spokój przesuwa dopiero po dwóch dobrych biegach', () => { const s = { ...NEW_BACK, step: 3 }, d = '2026-12-31T10:00:00Z'; expect(after(s, 'zle', d).hold).toBe(true); expect(after(s, 'troche', d).step).toBe(2); const a = after(s, 'dobrze', d); expect(a.step).toBe(3); expect(after(a, 'dobrze', d).step).toBe(4); expect(after({ ...NEW_BACK, step: RUNGS.length - 1, good: 1 }, 'dobrze', d).step).toBeLessThan(RUNGS.length + 1); });
});
describe('szukanie', () => {
  it.each([['strzałkowy', 'miesien', 'fibulares'], ['peroneus', 'miesien', 'fibulares'], ['C7', 'kosc', 'c7'], ['kolce biodrowe', 'kosc', 'kolec'], ['zakrzep', 'boli', 'pilne'], ['112', 'boli', 'pilne'], ['kaptur', 'miesien', 'trapezius-gora']])('%s', (q, kind, id) => { expect(search(q).some((h) => h.kind === kind && h.id.includes(id)), JSON.stringify(search(q).map((h) => h.id))).toBe(true); });
});
describe('kiedy 112', () => { it('ma cztery progi i najważniejsze objawy', () => { expect(URGENT.length).toBe(4); const t = JSON.stringify(URGENT); for (const w of ['klatce', 'krocze', 'łydka', 'bełkotliwa', 'złamanie z przeciążenia']) expect(t).toContain(w); }); });
