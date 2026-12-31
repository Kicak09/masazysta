import { add, cross, dot, mul as scale, ramp, sub, unit, type V3 } from './math';
import { carry, influence, J, JOINTS, solve, type LimbPose, type Pose } from './rig';
import { CHAIR, clip, near, names, onSide, both, prone, reach, shot, sit, supine, tempo } from './clips';
import { SOLE } from './gait';
import { mirror } from './mirror';
import type { Help, Motion, Prop } from './types';

/** Praca na kimś w ułożeniu, w którym dany mięsień jest najłatwiej dostępny: na boku, przy stole albo na brzuchu ze zgiętym kolanem. */
const H = 0.66, f = new Float32Array(JOINTS.length); const jointAt = (v: V3): number => { influence(v[0], v[1], v[2], f); let b = 0; f.forEach((x, i) => { if (x > f[b]!) b = i; }); return b; };
interface Way { palm?: true; base?: 'siedzi' | 'kolano' | 'walek' | 'zaba'; arm?: LimbPose; hip?: number; knee?: number; pose: Help['pose']; thumbs?: true; over?: true; from: V3; view: [number, number, number]; slide?: number; push?: V3; deep?: number; say?: string; go?: string }
const OVER: V3 = [0.045, 0.012, 0.05];
const REACH: LimbPose = { ramie: { zgiecie: 132, bok: 6, rot: 10 }, lokiec: 62, palce: 14 };
export const SIDE_WAY: Record<string, Way> = {
  'gluteus-medius': { pose: 'kciuk', thumbs: true, from: [0.12, 0.75, -0.65], view: [28, 38, 0.95], say: 'Pochyl się i powoli oprzyj ciężar' },
  'gluteus-minimus': { pose: 'kciuk', thumbs: true, from: [0.12, 0.75, -0.65], view: [28, 38, 0.95], say: 'Pochyl się i powoli oprzyj ciężar' },
  /* Na plecach dłoń leżącej osoby spoczywa dokładnie na tym miejscu, a na boku całe udo jest odsłonięte. */
  'vastus-lateralis': { pose: 'nasada', from: [-0.55, 0.8, 0.3], view: [-24, 40, 1.35], hip: 40, knee: 52, slide: -0.11, say: 'Oprzyj nasadę dłoni i powoli dodaj ciężar', go: 'Jedź wolno w stronę biodra' },
  fibulares: { pose: 'opuszki', from: [0.1, 0.8, 0.6], view: [-24, 36, 1.2], hip: 34, knee: 48 },
  'serratus-anterior': { pose: 'opuszki', from: [-0.55, 0.8, 0.25], view: [30, 34, 1.25], arm: REACH, slide: 0.05, say: 'Połóż opuszki płasko i lekko' },
  'quadratus-lumborum': { pose: 'opuszki', from: [0.1, 0.7, -0.75], view: [150, 34, 1.35], arm: REACH, say: 'Zanurzaj się lekko, na wydechu' },
  'extensor-carpi-radialis': { base: 'siedzi', pose: 'kciuk', from: [-0.15, 0.55, 0.85], view: [-82, 26, 1.2], slide: -0.05 },
  'extensor-digitorum': { base: 'siedzi', pose: 'kciuk', from: [-0.15, 0.55, 0.85], view: [-82, 26, 1.2], slide: -0.05 },
  'adductor-pollicis': { base: 'siedzi', pose: 'szczypta', from: [0.1, 0.45, 0.9], view: [-66, 34, 0.95] },
  'flexores-carpi': { base: 'siedzi', palm: true, pose: 'kciuk', from: [-0.15, 0.55, 0.85], view: [40, 34, 1.2], slide: -0.05 },
  'flexores-digitorum': { base: 'siedzi', palm: true, pose: 'kciuk', from: [-0.15, 0.55, 0.85], view: [40, 34, 1.2], slide: -0.05 },
  'pronator-teres': { base: 'siedzi', palm: true, pose: 'opuszki', from: [-0.15, 0.55, 0.85], view: [40, 34, 1.2] },
  iliacus: { base: 'walek', pose: 'wglab', over: true, push: [-0.45, 0, 0], from: [0.62, 0.66, 0.25], view: [-58, 40, 1.05], deep: 0.03, say: 'Zanurzaj się lekko, na wydechu' },
  /* Zgięte kolano odłożone na bok, na poduszkę: dopiero wtedy jest miejsce na dłoń. */
  adductores: { base: 'zaba', pose: 'opuszki', from: [0.5, 0.8, 0.3], view: [38, 46, 1.25] },
  soleus: { base: 'kolano', pose: 'kciuk', from: [-0.75, 0.6, -0.1], view: [-118, 34, 1.3] },
};
const LEGS: Prop[] = [-0.86, 0.86].flatMap((x) => [-0.28, 0.28].map((z): Prop => ({ kind: 'stopien', at: [x, SOLE, z], size: [0.06, H - SOLE - 0.08, 0.06] })));
const TABLE: Prop[] = [...LEGS, { kind: 'poduszka', at: [0, H - 0.09, 0], size: [1.98, 0.09, 0.74], color: '#4f9d8c' }, { kind: 'poduszka', at: [0.66, H, 0.05], size: [0.3, 0.1, 0.42] }];
const LONG: Prop[] = [...[-0.28, 0.28].flatMap((x) => [-0.86, 0.86].map((z): Prop => ({ kind: 'stopien', at: [x, SOLE, z], size: [0.06, H - SOLE - 0.08, 0.06] }))), { kind: 'poduszka', at: [0, H - 0.09, 0], size: [0.74, 0.09, 1.98], color: '#4f9d8c' }];
/** Osoba siedzi przy stole, całe przedramię leży na blacie. */
const DESK = 0.76, WOOD: Prop[] = [{ kind: 'stopien', at: [-0.12, DESK - 0.03, 0.42], size: [0.92, 0.03, 0.56] }, ...[-0.52, 0.28].flatMap((x) => [0.2, 0.64].map((z): Prop => ({ kind: 'stopien', at: [x, SOLE, z], size: [0.05, DESK - SOLE - 0.03, 0.05] })))];
const palmUp = (): Pose => reach(sit({ trunk: { ledzwie: [8, 0, 0], klatka: [8, 0, 0], szyja: [6, 0, 0] } }), { R: [-0.34, DESK + 0.045, 0.44], L: [0.24, DESK + 0.045, 0.36] }, 24, { dlon: { zgiecie: 4, skret: -76 }, palce: 22 });
const atDesk = (): Pose => reach(sit({ trunk: { ledzwie: [8, 0, 0], klatka: [8, 0, 0], szyja: [6, 0, 0] } }), { R: [-0.3, DESK + 0.045, 0.44], L: [0.24, DESK + 0.045, 0.36] }, 42, { dlon: { zgiecie: -38, skret: 96 }, palce: 4 });
const lift = (p: Pose): Pose => ({ ...p, at: add(p.at!, [0, H, 0]) });
const made = new Map<string, Motion>();
export function sideMotion(id: string, p: { s: V3; d: V3 }, side: 'R' | 'L' = 'R'): Motion | null {
  const w = SIDE_WAY[id]; if (!w) return null; const key = `${id}|${p.s.map((x) => x.toFixed(2)).join()}`; let m = made.get(key);
  if (!m) {
    const hip = w.hip ?? 48, knee = w.knee ?? 68; const body = w.base === 'siedzi' ? (w.palm ? palmUp() : atDesk()) : w.base === 'walek' ? lift(supine({ legs: both({ biodro: { zgiecie: 27, bok: 3 }, kolano: 52, kostka: { grzbiet: -10 } }) })) : w.base === 'zaba' ? lift(supine({ legs: { R: { biodro: { zgiecie: 36, bok: 44, rot: -56 }, kolano: 84, kostka: { grzbiet: -14 } }, L: { biodro: { bok: 5 }, kolano: 4 } } })) : w.base === 'kolano' ? lift(prone({ legs: { R: { kolano: 42, kostka: { grzbiet: -18 } } } })) : lift(onSide({ legs: { R: { biodro: { zgiecie: hip, bok: 6 }, kolano: knee }, L: { biodro: { zgiecie: hip - 14 }, kolano: knee - 8 } }, ...(w.arm ? { arms: { R: w.arm } } : {}) }));
    const s = solve(body), j = jointAt(p.s), at = carry(s, j, p.s), d0 = w.push ? unit(add(p.d, w.push)) : p.d, n = unit(sub(at, carry(s, j, add(p.s, scale(p.d, 0.02))))); const kn = s.p[J['podudzie.R']]!, lo = s.p[J['podudzie.L']]!, y = lo[1] + 0.05;
    let from = unit(w.from); const k = dot(from, n); if (k < 0.3) from = unit(add(from, scale(n, 0.45 - k)));
    const t = tempo([1, 2.6, w.say ?? 'Naciskaj powoli'], [1, 6, w.slide ? w.go ?? (w.base ? 'Jedź wolno w stronę łokcia' : 'Jedź wolno wzdłuż żebra') : 'Trzymaj i czekaj, aż zmięknie'], [0, 2.4, 'Puszczaj powoli'], [0, 1, 'Przesuń o szerokość palca']);
    const slide = w.slide ? { slide: (q: number): V3 => [0, w.slide! * (0.5 - ramp(q, 0.2, 0.75)), 0] } : {}; const one: Help = { pose: w.pose, at: p.s, push: d0, from, hand: 'R', ...slide, dent: (q) => (w.deep ?? 0.008) * t.s(q), ...(w.deep ? { wide: 0.055 } : {}) };
    const c = unit(cross(n, from)), turned = unit(add(scale(from, 0.6), scale(c, -0.8))); const hands: Help[] = w.thumbs ? [one, { ...one, at: sub(p.s, scale(p.d, 0.0165)), from: turned, hand: 'L' }] : w.over ? [{ ...one, say: 'leży luźno i czuje' }, { ...one, say: 'naciska z góry', pose: 'dlon', at: add(p.s, OVER), push: unit(add(d0, [0, 0, 0])), from: unit(add(from, scale(c, -0.9))), hand: 'L', lies: true }] : [one];
    const an = s.p[J['stopa.R']]!, props: Prop[] = w.base === 'walek' ? [...LONG, { kind: 'poduszka', at: [0, H, -0.82], size: [0.42, 0.06, 0.26] }, { kind: 'walek', at: [0, H + (kn[1] - H - 0.055) / 2, kn[2] - 0.02], r: (kn[1] - H - 0.055) / 2, len: 0.56 }] : w.base === 'siedzi' ? [CHAIR, ...WOOD] : w.base === 'zaba' ? [...LONG, { kind: 'poduszka', at: [0, H, -0.82], size: [0.42, 0.06, 0.26] }, { kind: 'poduszka', at: [kn[0] + 0.02, H, kn[2]], size: [0.26, Math.max(0.05, kn[1] - H - 0.05), 0.3], color: '#e9efe9' }] : w.base === 'kolano' ? [...LONG, { kind: 'poduszka', at: [an[0], H, (an[2] + kn[2]) / 2 + (an[2] - kn[2]) * 0.3], size: [0.2, Math.max(0.05, (an[1] + kn[1]) / 2 + (an[1] - kn[1]) * 0.3 - H - 0.055), 0.17], color: '#e9efe9' }] : [...TABLE, { kind: 'poduszka', at: [(kn[0] + lo[0]) / 2 - 0.1, y, (kn[2] + lo[2]) / 2 - 0.02], size: [0.46, Math.max(0.05, kn[1] - y - 0.05), 0.24], color: '#e9efe9' }];
    m = { ...clip(`bok:${id}:${p.s.map((x) => x.toFixed(2)).join()}`, t, () => body, { props, views: names(['Z bliska', near(n[2] < -0.35 && w.thumbs ? (n[2] < -0.85 ? 172 : 148) : w.base === 'kolano' && n[0] > 0 ? 122 : w.view[0], n[2] < -0.85 && w.thumbs ? 62 : w.base === 'kolano' && n[0] > 0 ? 40 : w.view[1], w.view[2], at)], ['Cała postać', shot(w.view[0] * 0.8, w.base === 'siedzi' ? 12 : 20, w.base === 'siedzi' ? 2.9 : 3.4, [0, 0.72, w.base === 'siedzi' ? 0.15 : 0])]) }), hands, place: w.base === 'siedzi' ? 'krzeslo' : 'stol' }; made.set(key, m);
  }
  return side === 'L' ? mirror(m) : m;
}
/** Mięśnie po dłoniowej stronie: szuka się ich na ręce odsuniętej od tułowia, z kamerą od wewnątrz. */
export const PALM = (id: string): boolean => !!SIDE_WAY[id]?.palm;
/** Co powiedzieć o ułożeniu. */
export const LIE = (id: string): { t: string; p: string } | null => { const w = SIDE_WAY[id]; return !w ? null : w.base === 'siedzi' ? { t: 'Posadź osobę przy stole', p: w.palm ? 'Przedramię leży na stole, dłoń do góry, palce luźne.' : 'Przedramię leży na stole, dłoń w dół, bark luźny.' } : w.base === 'walek' ? { t: 'Ułóż osobę, podłóż wałek', p: 'Leży na plecach, gruby wałek albo zwinięty koc pod kolanami. Wtedy brzuch mięknie.' } : w.base === 'kolano' ? { t: 'Ułóż osobę, zegnij kolano', p: 'Leży na brzuchu, goleń oparta na poduszce.' } : w.base === 'zaba' ? { t: 'Zegnij kolano i odłóż je na bok', p: 'Leży na plecach, kolano oparte na poduszce, więc mięśnie uda puszczają.' } : { t: 'Ułóż osobę na boku', p: 'Bolącą stroną do góry, poduszka pod głową i między kolanami.' }; };
/** Samo ułożenie, widziane w całości, jeszcze bez dłoni. */
export const wide = (m: Motion): Motion => { const { hands: _h, cues: _c, ...rest } = m; void _h; void _c; return { ...rest, id: `${m.id}:uloz`, still: true, view: m.views![1]!.view, views: [...m.views!].reverse() }; };
