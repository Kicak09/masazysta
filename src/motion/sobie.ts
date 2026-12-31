import { add, len, mul, qm, rx, ry, sub, turn, unit, type V3 } from './math';
import { carry, influence, J, JOINTS, solve, type Pose } from './rig';
import { SOLE } from './gait';
import { both, both2, CHAIR, clip, clipOf, crook, fig4, MATZ, names, near, reach, shot, sit, stand, supine, tempo } from './clips';
import { forearm, TABLE } from './tests';
import { selfClip } from './self';
import { mirror } from './mirror';
import type { Help, Motion, Prop } from './types';

/**
 * Jak pracować na sobie, dla każdego mięśnia. Miejsce (`s`, `d`: skóra i kierunek w głąb, strona prawa) przychodzi z modelu,
 * więc piłka przy ścianie i własna dłoń trafiają dokładnie w ten sam punkt, który pokazuje przewodnik.
 */
type Base = 'siad' | 'przed' | 'przed-dol' | 'stopien' | 'uniesiona' | 'dol' | 'gora' | 'noga4' | 'prosta' | 'lezy' | 'pochyl' | 'kiwa';
type Way = { clip: string } | { move: string } | { sciana: true; up?: true; turn?: number } | { reka: Base; pose?: Help['pose']; both?: true; slide?: number; circle?: true; hand?: 'R'; front?: true; from?: V3; view?: [number, number, number] };
export const SELF_WAY: Record<string, Way> = {
  'trapezius-gora': { clip: 'kaptur-sobie' }, 'trapezius-srodek': { sciana: true }, 'trapezius-dol': { sciana: true }, 'levator-scapulae': { sciana: true }, suboccipitales: { clip: 'recznik' }, splenius: { reka: 'kiwa' }, 'semispinalis-capitis': { clip: 'recznik' }, scm: { move: 'obrot-glowy' }, scaleni: { clip: 'przechyl' },
  temporalis: { reka: 'siad', both: true, circle: true }, masseter: { clip: 'zwacz-sobie' }, frontalis: { reka: 'siad', both: true, circle: true }, occipitalis: { reka: 'siad', both: true, circle: true },
  infraspinatus: { sciana: true, turn: 32 }, 'teres-minor': { sciana: true }, 'teres-major': { reka: 'uniesiona', pose: 'szczypta', front: true, view: [-96, 8, 1.35] }, supraspinatus: { sciana: true }, rhomboidei: { sciana: true }, latissimus: { sciana: true, up: true }, 'serratus-anterior': { reka: 'uniesiona', slide: 0.05, front: true, view: [-52, 8, 1.35] }, 'pectoralis-major': { clip: 'klatka-sobie' }, 'pectoralis-minor': { reka: 'siad', front: true },
  deltoideus: { reka: 'siad', pose: 'dlon', from: [0.1, 0.25, 1], view: [-28, 10, 1.35] }, 'biceps-brachii': { reka: 'gora', slide: -0.05, view: [-6, 30, 1.35] }, triceps: { reka: 'uniesiona', slide: -0.05, front: true, view: [-52, 2, 1.4] }, brachioradialis: { reka: 'dol', slide: 0.04 }, 'extensor-carpi-radialis': { reka: 'dol', slide: 0.05 }, 'extensor-digitorum': { reka: 'dol', slide: 0.06 }, supinator: { clip: 'obroty-dloni' }, 'flexores-carpi': { reka: 'gora', slide: 0.05 }, 'flexores-digitorum': { reka: 'gora', slide: -0.06 }, 'pronator-teres': { reka: 'gora' }, thenar: { reka: 'przed', pose: 'kciuk', view: [-14, 46, 1] }, 'adductor-pollicis': { reka: 'przed-dol', pose: 'szczypta', view: [-14, 46, 1] },
  longissimus: { sciana: true }, iliocostalis: { sciana: true }, multifidus: { sciana: true }, 'quadratus-lumborum': { sciana: true }, 'rectus-abdominis': { reka: 'lezy', both: true }, diaphragma: { reka: 'pochyl', both: true }, iliacus: { reka: 'lezy', hand: 'R' }, psoas: { move: 'rozciaganie-zginacza' },
  'gluteus-maximus': { sciana: true, turn: 30 }, 'gluteus-medius': { sciana: true, turn: 48 }, 'gluteus-minimus': { sciana: true }, piriformis: { sciana: true, turn: 34 }, tfl: { reka: 'lezy', hand: 'R', view: [-72, 26, 1.5] }, 'rectus-femoris': { clip: 'walek-udo' }, 'vastus-lateralis': { sciana: true }, 'vastus-medialis': { reka: 'prosta', hand: 'R' }, adductores: { reka: 'noga4', view: [-20, 40, 1.4] }, sartorius: { move: 'rozciaganie-zginacza' },
  'biceps-femoris': { clip: 'walek-tyl-uda' }, semitendinosus: { clip: 'walek-tyl-uda' }, gastrocnemius: { clip: 'walek-lydka' }, soleus: { clip: 'walek-lydka' }, 'tibialis-anterior': { reka: 'stopien', hand: 'R', slide: 0.08, view: [-58, 14, 1.5] }, fibulares: { reka: 'stopien', hand: 'R', slide: 0.05, view: [-84, 12, 1.5] }, 'tibialis-posterior': { reka: 'noga4', from: [0.35, 0.85, -0.2], view: [-56, 34, 1.35] }, 'extensores-digitorum-pedis': { reka: 'stopien', hand: 'R', slide: 0.08, view: [-58, 14, 1.5] }, 'abductor-hallucis': { reka: 'noga4', hand: 'R' }, 'flexor-digitorum-brevis': { clip: 'pilka-stopa' }, 'quadratus-plantae': { clip: 'pilka-stopa' },
};
const f = new Float32Array(JOINTS.length); const jointAt = (v: V3): number => { influence(v[0], v[1], v[2], f); let b = 0; f.forEach((x, i) => { if (x > f[b]!) b = i; }); return b; };
const STEP = sit({ legs: { R: { biodro: { zgiecie: 112, bok: 4 }, kolano: 102, kostka: { grzbiet: -10 } } } }), FT = solve(STEP).p[J['stopa.R']]!;
const BASE: Record<Base, { pose(s: number): Pose; props: Prop[] }> = {
  siad: { pose: () => sit({}), props: [CHAIR] }, stopien: { pose: () => STEP, props: [CHAIR, { kind: 'stopien', at: [FT[0], SOLE, FT[2] + 0.07], size: [0.26, FT[1] - 0.056 - SOLE, 0.34] }] }, przed: { pose: () => reach(sit({}), { R: [0.02, 0.76, 0.3] }, 34, { dlon: { skret: -8 }, palce: 22 }), props: [CHAIR] }, 'przed-dol': { pose: () => reach(sit({}), { R: [0.03, 0.8, 0.3] }, 34, { dlon: { skret: 108 }, palce: 18 }), props: [CHAIR] }, uniesiona: { pose: () => sit({ arms: { R: { bark: { unies: 8 }, ramie: { zgiecie: 104, bok: 16 }, lokiec: 62, palce: 14 } } }), props: [CHAIR] }, kiwa: { pose: (s) => sit({ trunk: { szyja: [8 * s, 0, 0], glowa: [10 * s, 0, 0] } }), props: [CHAIR] }, dol: { pose: () => forearm(4, true), props: [CHAIR, TABLE] }, gora: { pose: () => forearm(4, false), props: [CHAIR, TABLE] }, noga4: { pose: () => fig4({}, 0), props: [CHAIR] },
  prosta: { pose: () => sit({ legs: { R: { biodro: { zgiecie: 80 }, kolano: 22, kostka: { grzbiet: 0 } } } }), props: [CHAIR] }, lezy: { pose: (s) => crook({ trunk: { klatka: [0.5 * s, 0, 0] } }), props: [MATZ] }, pochyl: { pose: (s) => sit({ trunk: { ledzwie: [10 + 5 * s, 0, 0], klatka: [8 + 4 * s, 0, 0], szyja: [4, 0, 0] } }), props: [CHAIR] },
};
const EXTRA: Record<string, () => Motion> = {
  'pilka-posladek': () => wall('posladek-piłka', [-0.12, 0.862, -0.022], [0, 0, 1], false, 34),
  recznik: () => clip('sobie:recznik', tempo([1, 4, 'Wdech nosem, głowa ciężka'], [0, 6, 'Długi wydech: kark opada na ręcznik'], [0, 1, 'Nie kręć głową']), (s) => supine({ trunk: { klatka: [-1.2 * s, 0, 0], glowa: [-3, 0, 0], szyja: [1, 0, 0] } }), { props: [MATZ, { kind: 'walek', at: [0, SOLE + 0.048, -0.63], r: 0.034, len: 0.34 }], views: names(['Z boku', near(-84, 8, 1.35, [0, 0.12, -0.6])], ['Cała postać', shot(-62, 20, 3.3, [0, 0.3, -0.1])]) }),
  piesc: () => ({ ...clip('sobie:piesc', tempo([1, 4, 'Wdech: osoba zaciska pięść, na pół siły'], [0, 5, 'Wydech: puszcza, a Ty tylko otaczasz'], [0, 2.5, 'Poczekaj dwa oddechy']), (s) => supine({ arms: { R: { ramie: { zgiecie: 6, bok: 20 }, lokiec: 26, dlon: { skret: -30 }, palce: 18 + 66 * s } } }), { props: [MATZ], views: names(['Z bliska', near(-96, 30, 1.05, [-0.4, 0.2, 0.02])], ['Cała postać', shot(-76, 24, 3.2, [0, 0.3, -0.1])]) }), hands: [{ pose: 'dlon', at: [-0.285, 0.75, 0.09], push: [1, 0, 0], from: [0.05, 0.4, 1], hand: 'R' }] }),
  przechyl: () => clip('sobie:przechyl', tempo([1, 3.5, 'Powoli pochyl głowę w drugą stronę'], [1, 9, 'Trzy spokojne oddechy'], [0, 3, 'Wróć'], [0, 1.2, 'Bark zostaje nisko']), (s) => sit({ trunk: { szyja: [0, -15 * s, 0], glowa: [0, -13 * s, 0] } }), { props: [CHAIR], views: names(['Z przodu', near(-6, 6, 1.6, [0, 1.06, 0])], ['Cała postać', shot(-24, 8, 3, [0, 0.8, 0])]) }),
  'obroty-dloni': () => clip('sobie:obroty-dloni', tempo([1, 3, 'Obróć dłoń do góry'], [1, 0.8, 'Łokieć zostaje przy boku'], [-1, 5, 'Teraz w dół'], [-1, 0.8, 'Łokieć zostaje przy boku'], [0, 2.4, 'Wróć']), (s) => sit({ arms: { R: { ramie: { zgiecie: 4, bok: 6 }, lokiec: 88, dlon: { skret: -4 - 70 * s }, palce: 14 } } }), { props: [CHAIR], views: names(['Z bliska', near(-34, 20, 1.3, [-0.22, 0.86, 0.18])], ['Cała postać', shot(-30, 8, 3, [0, 0.8, 0])]) }),
};
/** Piłka między ciałem a ścianą. Ciało obraca się tak, żeby wybrane miejsce było zwrócone do ściany. */
function wall(id: string, at: V3, d: V3, up: boolean, fixed?: number): Motion {
  const R = 0.034, flat = unit([-d[0], 0, -d[2] - (Math.abs(d[2]) < 0.2 ? 0.25 * Math.sign(at[2] || -1) * -1 : 0)]); let yaw = 180 - (Math.atan2(flat[0], flat[2]) * 180) / Math.PI; if (yaw > 180) yaw -= 360; if (Math.abs(yaw) < 14) yaw = 0; if (fixed) yaw = fixed;
  const j = jointAt(at), low = at[1] < 0.75, front = Math.abs(yaw) > 120; const c = Math.cos((yaw * Math.PI) / 180), arm = up ? { ramie: { zgiecie: 150, bok: 12 }, lokiec: 20, bark: { unies: 12 } } : !front && at[1] > 1.1 && Math.abs(yaw) < 60 ? { ramie: { zgiecie: 10, bok: 5 }, lokiec: 60, palce: 12 } : Math.abs(yaw) >= 40 ? { ramie: { zgiecie: Math.abs(yaw) > 64 ? 38 : 24, bok: Math.abs(yaw) > 64 ? -22 : 0, rot: Math.abs(yaw) > 64 ? 40 : 0 }, lokiec: Math.abs(yaw) > 64 ? 104 : 74, palce: 12 } : { ramie: { zgiecie: front ? -4 : 8, bok: 12 }, lokiec: 20, palce: 12 };
  const pose = (s: number): Pose => { const p = stand({ d: [0, -0.045 - (low ? 0.045 : 0.06) * s, 0], feet: both2({ z: 0.2 * c, x: 0.03 }), arms: { ...both({ ramie: { zgiecie: 6, bok: 8 }, lokiec: 16, palce: 12 }), R: arm }, trunk: { szyja: [4, 0, 0] } }); const q = ry(yaw); return { ...p, at: turn(q, p.at!), q: qm(q, p.q!) }; };
  const t = tempo([1, 4, 'Uginaj kolana, piłka powoli się toczy'], [1, 5, 'Tkliwe miejsce: zatrzymaj się i oddychaj'], [0, 4, 'Wracaj powoli'], [0, 0.8, 'Najwyżej 5 na 10']); const spot = (s: number) => carry(solve(pose(s)), j, at); const mid = spot(0.5), z = mid[2] - 2 * R + 0.012; const side = mid[0] <= 0.03 ? -1 : 1;
  return clip(`sobie:sciana:${id}`, t, pose, { props: [{ kind: 'sciana', z }, { kind: 'kulka', at: (k) => { const p = spot(t.s(k)); return [p[0], (p[1] + mid[1]) / 2, z + R]; }, r: R }], views: names(['Z boku', shot(side * (front ? 98 : Math.abs(yaw) > 64 ? 70 : 82), 8, 2.2, [0, Math.max(0.5, Math.min(1.1, mid[1])), 0])], ['Całość', shot(side * 58, 8, 3.3, [0, 0.82, 0])]) });
}
/** Druga ręka tej samej osoby na wybranym miejscu. */
function hand(id: string, at: V3, d: V3, w: Extract<Way, { reka: Base }>): Motion {
  const b = BASE[w.reka], j = jointAt(at), s = solve(b.pose(1)), p = carry(s, j, at), n = unit(sub(p, carry(s, j, add(at, mul(d, 0.02))))); const mine = w.hand === 'R' || (w.both && at[0] < 0); const lying = w.reka === 'lezy';
  const E: V3 = w.front ? [0.2, 0.98, 0.8] : lying ? [mine ? -0.36 : 0.36, 0.44, -0.16] : w.reka === 'dol' || w.reka === 'gora' ? [0.16, 0.98, 0.34] : [mine ? -0.36 : 0.3, p[1] > 1.1 ? 0.86 : 0.82, p[2] > 0.1 ? 0.12 : 0.3]; let from = unit(sub(E, p)); const dot = from[0] * n[0] + from[1] * n[1] + from[2] * n[2]; if (dot < (w.front ? -0.2 : 0.35)) from = unit(add(from, mul(n, 0.45 - dot)));
  if (w.from) from = unit(w.from);
  const t = w.slide ? tempo([1, 4, 'Jedź powoli, tkanka nadąża za palcami'], [1, 1.4, 'Tkliwe miejsce: zatrzymaj się'], [0, 3, 'Wracaj bez nacisku'], [0, 0.8, 'Jeszcze raz']) : w.circle ? tempo([1, 1.6, 'Połóż opuszki płasko'], [1, 7, 'Małe, wolne koła, skóra jedzie z palcami'], [0, 2, 'Puść'], [0, 1, 'Zęby osobno, wargi razem']) : tempo([1, 2.4, 'Dociskaj powoli do pierwszego oporu'], [1, 6, 'Trzymaj i oddychaj, aż zmięknie'], [0, 2.6, 'Puszczaj powoli'], [0, 1, 'Przesuń o szerokość palca']);
  const slide = w.slide ? (k: number): V3 => [0, -w.slide! * (t.s(k) - 0.5), 0] : w.circle ? (k: number): V3 => (Math.abs(d[0]) > 0.6 ? [0, Math.sin(k * 40) * 0.005 * t.s(k), Math.cos(k * 40) * 0.005 * t.s(k)] : [Math.cos(k * 40) * 0.005 * t.s(k), Math.sin(k * 40) * 0.005 * t.s(k), 0]) : undefined;
  const one: Help = { pose: w.pose ?? 'opuszki', at, push: d, from, hand: mine ? 'R' : 'L', own: true, ...(slide ? { slide } : {}) }; const m = (v: V3): V3 => [-v[0], v[1], v[2]];
  const two: Help[] = w.both ? [one, { ...one, at: m(at), push: m(d), from: m(from), hand: mine ? 'L' : 'R', ...(slide ? { slide: (k: number) => m(slide(k)) } : {}) }] : [one];
  const flat = len([n[0], 0, n[2]]); const az = w.view?.[0] ?? (flat > 0.4 ? (Math.atan2(n[0], n[2]) * 180) / Math.PI * (w.both && Math.abs(n[2]) < 0.5 ? 0.35 : 0.8) : lying ? -70 : -30), el = w.view?.[1] ?? Math.max(8, Math.min(46, (Math.asin(Math.max(-1, Math.min(1, n[1]))) * 180) / Math.PI + 8));
  return { ...clip(`sobie:reka:${id}`, t, b.pose, { props: b.props, views: names(['Z bliska', near(az, el, w.view?.[2] ?? 1.25, p)], ['Cała postać', shot(az * 0.8, Math.min(24, el), 3, [0, lying ? 0.3 : 0.75, 0.1])]) }), hands: two };
}
/** Ruch na sobie po nazwie: z procedur i z kart mięśni. */
export const ownClip = (id: string): Motion | null => selfClip(id) ?? extraClip(id);
const made = new Map<string, Motion | null>();
/** `id`: mięsień, `p`: punkt na modelu (strona prawa, metry). Brak ruchu oznacza, że tego miejsca się na sobie nie uciska. */
export const extraClip = (id: string): Motion | null => { if (!made.has(id)) made.set(id, EXTRA[id]?.() ?? null); return made.get(id)!; };
export function selfMotion(id: string, p: { s: V3; d: V3 }, side: 'R' | 'L' = 'R'): Motion | null {
  const key = `${id}|${p.s.map((x) => x.toFixed(2)).join()}`; if (!made.has(key)) { const w = SELF_WAY[id]; made.set(key, !w ? null : 'clip' in w ? selfClip(w.clip) ?? EXTRA[w.clip]?.() ?? null : 'move' in w ? clipOf(w.move) : 'sciana' in w ? wall(id, p.s, p.d, !!w.up, w.turn) : hand(id, p.s, p.d, w)); }
  const m = made.get(key)!; return m && side === 'L' ? mirror(m) : m;
}
void J; void rx;
