import { add, len, mul as scale, sub, unit, type V3 } from './math';
import { carry, influence, J, JOINTS, RIGID, solve, type JointId, type LimbPose, type Pose } from './rig';
import { CHAIR, clip, crook, fig4, MATX, MATZ, names, onSide, PILLOW_SIDE, prone, shot, sit, stand, supine, tempo } from './clips';
import { forearm, raise, TABLE } from './tests';
import { mirror } from './mirror';
import type { Help, Motion, Prop, View } from './types';

/**
 * Małe ruchy do sprawdzenia, czy palec trafił: osoba napina jeden mięsień albo porusza jednym stawem, a palec badającego leży na miejscu.
 * Każdy wpis to ułożenie zależne od `s` (0 spokój, 1 ruch), rzeczy pod ciałem i, gdy trzeba, dłoń dająca lekki opór.
 */
interface Kind { pose(s: number): Pose; props?: Prop[]; hand?: Omit<Help, 'hand'>; table?: true; still?: true; look?: [az: number, el: number, d: number] }
const STOOL: Prop = { kind: 'krzeslo', z: -0.02, low: true };
const h = (at: V3, push: V3, from: V3, pose: Help['pose'] = 'dlon'): Omit<Help, 'hand'> => ({ pose, at, push, from });
const back = (R: LimbPose, L: LimbPose = {}, more = {}): Pose => supine({ legs: { R, L }, ...more });
const belly = (R: LimbPose, more = {}): Pose => prone({ legs: { R }, at: [0, 0, -0.12], ...more });
const arm = (R: LimbPose): { arms: { R: LimbPose } } => ({ arms: { R } });
const HANG = (rot: number, elbow = 90): LimbPose => ({ ramie: { zgiecie: 0, bok: 84, rot }, lokiec: elbow, palce: 12 });
const BEHIND = (lift: number): LimbPose => ({ ramie: { zgiecie: -22 - lift, bok: 22, rot: 74 }, lokiec: 96, dlon: { skret: 30 }, palce: 8 });
const FLAT = { trunk: { glowa: [0, 0, 0] as V3, szyja: [0, 0, 0] as V3 } };
const K: Record<string, Kind> = {
  /* na plecach */
  broda: { pose: (s) => supine({ trunk: { glowa: [-9 * s, 0, 0], szyja: [2 * s, 0, 0] } }), props: [MATZ] },
  'glowa-gora': { pose: (s) => crook({ trunk: { klatka: [9 * s, 0, 0], szyja: [22 * s, 0, 0], glowa: [8 * s, 0, 0] } }), props: [MATZ] },
  spokoj: { pose: () => supine({}), props: [MATZ], still: true },
  siegnij: { pose: (s) => supine(arm({ bark: { przod: 16 * s }, ramie: { zgiecie: 88, bok: 2 }, lokiec: 3 })), props: [MATZ] },
  'do-srodka': { pose: (s) => supine(arm({ ramie: { zgiecie: 74, bok: 26 - 9 * s, rot: 10 }, lokiec: 60 })), props: [MATZ], hand: h([-0.215, 0.87, 0.105], [-1, 0, 0], [0.9, 0.5, -0.1]) },
  'dlon-od-plecow': { pose: (s) => sit(arm(BEHIND(13 * s))), props: [STOOL] },
  'ramie-bok': { pose: (s) => supine(arm({ ramie: { zgiecie: 4, bok: 24 + 7 * s }, lokiec: 60 })), props: [MATZ], hand: h([-0.262, 1.1, 0.07], [1, 0, 0], [-0.8, 0.6, -0.1]) },
  'lokiec-zgiecie': { pose: (s) => supine(arm({ ramie: { zgiecie: 2, bok: 12 }, lokiec: 72 + 10 * s, dlon: { skret: -70 }, palce: 40 })), props: [MATZ], hand: h([-0.25, 0.86, 0.135], [0, 0, -1], [-0.3, 0.6, 0.9]) },
  'lokiec-kciuk': { pose: (s) => supine(arm({ ramie: { zgiecie: 2, bok: 12 }, lokiec: 72 + 10 * s, dlon: { skret: 0 }, palce: 40 })), props: [MATZ], hand: h([-0.262, 0.86, 0.13], [0.3, 0, -1], [-0.3, 0.6, 0.9]) },
  'kolano-gora': { pose: (s) => back({ biodro: { zgiecie: 46 + 9 * s }, kolano: 88 }, { biodro: { zgiecie: 4 }, kolano: 4 }), props: [MATZ] },
  'noga-gora': { pose: (s) => back({ biodro: { zgiecie: 3 + 13 * s }, kolano: 1 }), props: [MATZ] },
  'noga-gora-srodek': { pose: (s) => back({ biodro: { zgiecie: 3 + 12 * s, rot: 24 * s }, kolano: 1 }), props: [MATZ] },
  'kolano-napnij': { pose: (s) => back({ biodro: { zgiecie: 10 - 2 * s }, kolano: 20 - 16 * s }), props: [MATZ, { kind: 'poduszka', at: [-0.09, -0.0135, 0.33], size: [0.24, 0.1, 0.14] }] },
  'kolana-razem': { pose: (s) => { const l: LimbPose = { biodro: { zgiecie: 44, bok: 12 - 7 * s }, kolano: 88 }; return back(l, l); }, props: [MATZ] },
  'stopa-gora-srodek': { pose: (s) => back({ biodro: { zgiecie: 3 }, kolano: 4, kostka: { grzbiet: -14 + 26 * s, srodek: 16 * s } }), props: [MATZ] },
  'palce-stopy-gora': { pose: (s) => back({ biodro: { zgiecie: 3 }, kolano: 4, kostka: { grzbiet: -10 }, palceStopy: 38 * s }), props: [MATZ] },
  'stopa-gora-dol': { pose: (s) => back({ biodro: { zgiecie: 3 }, kolano: 4, kostka: { grzbiet: -26 + 38 * s } }), props: [MATZ] },
  'podeszwa-srodek-plecy': { pose: (s) => back({ biodro: { zgiecie: 3 }, kolano: 4, kostka: { grzbiet: -10, srodek: 22 * s } }), props: [MATZ] },
  'podeszwa-zewn-plecy': { pose: (s) => back({ biodro: { zgiecie: 3 }, kolano: 4, kostka: { grzbiet: -8, srodek: 6 - 20 * s } }), props: [MATZ] },
  /* na brzuchu */
  'bark-ucho': { pose: (s) => prone(arm({ bark: { unies: 18 * s } })), props: [MATZ] },
  'bark-ucho-dlon': { pose: (s) => prone(arm({ ...BEHIND(0), bark: { unies: 16 * s } })), props: [MATZ] },
  'lopatka-tyl': { pose: (s) => prone(arm({ bark: { przod: -16 * s } })), props: [MATZ] },
  'lopatka-dol': { pose: (s) => prone(arm({ bark: { przod: -8 * s, unies: -12 * s } })), props: [MATZ] },
  'glowa-obrot': { pose: (s) => prone({ trunk: { glowa: [-3 * s, 0, -16 * s], szyja: [-3 * s, 0, -10 * s] } }), props: [MATZ] },
  'glowa-tyl': { pose: (s) => prone({ trunk: { glowa: [-9 * s, 0, 0], szyja: [-8 * s, 0, 0] } }), props: [MATZ] },
  'obrot-zewn': { pose: (s) => prone(arm(HANG(-90 - 24 * s))), table: true, hand: h([-0.262, 0.85, 0.085], [0.2, 0, 1], [-0.5, -0.3, -0.9]) },
  'obrot-srodek': { pose: (s) => prone(arm(HANG(-90 + 24 * s))), table: true, hand: h([-0.245, 0.85, 0.135], [0, 0, -1], [-0.5, -0.3, 0.9]) },
  'reka-bok': { pose: (s) => prone(arm({ ramie: { zgiecie: 0, bok: 12 + 16 * s, rot: 10 }, lokiec: 8 })), props: [MATZ] },
  'dlon-znad-plecow': { pose: (s) => prone(arm({ ...BEHIND(12 * s), bark: { przod: -8 * s } })), props: [MATZ] },
  'reka-do-boku': { pose: (s) => prone(arm({ ramie: { zgiecie: -2, bok: 40 - 12 * s, rot: 30 }, lokiec: 12 })), props: [MATZ], hand: h([-0.2, 0.98, 0.07], [-1, 0, 0], [0.5, 0.8, 0.3]) },
  'lokiec-prosto': { pose: (s) => prone(arm(HANG(-90, 92 - 34 * s))), table: true, hand: h([-0.265, 0.87, 0.075], [0.3, 0, 1], [-0.7, -0.1, 0.7]), look: [-140, 26, 1.3] },
  'klatka-gora': { pose: (s) => prone({ trunk: { ledzwie: [-5 * s, 0, 0], klatka: [-13 * s, 0, 0], szyja: [-8 * s, 0, 0], glowa: [-5 * s, 0, 0] } }), props: [MATZ] },
  'reka-gora': { pose: (s) => prone({ ...FLAT, arms: { L: { ramie: { zgiecie: 148 + 13 * s, bok: 12 }, lokiec: 10 } } }), props: [MATZ] },
  'biodro-zebra': { pose: (s) => onSide({ legs: { R: { biodro: { zgiecie: 48, bok: 6 + 5 * s }, kolano: 68 }, L: { biodro: { zgiecie: 34 }, kolano: 60 } }, arms: { R: { ramie: { zgiecie: 132, bok: 6, rot: 10 }, lokiec: 62, palce: 14 } }, trunk: { ledzwie: [0, 9 * s, 0] } }), props: [MATX, PILLOW_SIDE], look: [150, 34, 1.25] },
  'udo-gora': { pose: (s) => prone({ legs: { R: { biodro: { zgiecie: -11 * s }, kolano: 90, kostka: { grzbiet: 0 } } } }), props: [MATZ] },
  'noga-bok': { pose: (s) => prone({ legs: { R: { biodro: { bok: 17 * s }, kolano: 1 } } }), props: [MATZ] },
  'noga-bok-lezac': { pose: (s) => onSide({ legs: { R: { biodro: { zgiecie: -4, bok: -2 + 13 * s }, kolano: 3 }, L: { biodro: { zgiecie: 34 }, kolano: 60 } } }), props: [MATX, PILLOW_SIDE], look: [148, 34, 1.55] },
  'noga-skret': { pose: (s) => prone({ legs: { R: { biodro: { rot: 26 * s }, kolano: 1 } } }), props: [MATZ] },
  'stopa-w-dlon': { pose: (s) => prone({ legs: { R: { biodro: { rot: -13 * s }, kolano: 90, kostka: { grzbiet: 0 } } } }), props: [MATZ], hand: h([-0.046, 0.075, 0.05], [-1, 0, 0], [0.9, 0.3, 0.2]) },
  'kolano-zgiecie': { pose: (s) => prone({ legs: { R: { kolano: 24 + 12 * s, kostka: { grzbiet: -10 } } } }), props: [MATZ], hand: h([-0.08, 0.12, 0.012], [0, 0, 1], [-0.5, 0.85, -0.2]) },
  'stopa-dol': { pose: (s) => belly({ kostka: { grzbiet: -4 - 34 * s } }), table: true },
  'stopa-dol-zgiete': { pose: (s) => prone({ legs: { R: { kolano: 88, kostka: { grzbiet: 6 - 34 * s } } } }), props: [MATZ] },
  'podeszwa-zewn': { pose: (s) => belly({ kostka: { grzbiet: -8, srodek: 4 - 18 * s } }), table: true, hand: h([-0.128, 0.03, 0.12], [1, 0, 0], [-0.9, 0.3, 0.6]) },
  'podeszwa-srodek': { pose: (s) => belly({ kostka: { grzbiet: -8, srodek: -4 + 20 * s } }), table: true, hand: h([-0.055, 0.03, 0.13], [-1, 0, 0], [0.7, 0.3, 0.7]) },
  'palce-stopy-dol': { pose: (s) => belly({ kostka: { grzbiet: -8 }, palceStopy: 6 - 36 * s }), table: true },
  /* przedramię na stoliku */
  'nadgarstek-gora': { pose: (s) => forearm(4 - 32 * s, true), props: [STOOL, TABLE] },
  'palec-gora': { pose: (s) => { const p = forearm(0, true); return { ...p, R: { ...p.R!, palce: 16 - 30 * s } }; }, props: [STOOL, TABLE] },
  'nadgarstek-zgiecie': { pose: (s) => forearm(26 * s, false), props: [STOOL, TABLE], hand: h([-0.27, 0.77, 0.15], [0, 0, -1], [-0.7, 0.8, 0.3]) },
  'palce-zgiecie': { pose: (s) => { const p = forearm(0, false); return { ...p, R: { ...p.R!, palce: 8 + 66 * s } }; }, props: [STOOL, TABLE] },
  'kciuk-maly': { pose: (s) => { const p = forearm(0, false); return { ...p, R: { ...p.R!, palce: 18 + 26 * s } }; }, props: [STOOL, TABLE], look: [18, 34, 0.75] },
  'kciuk-kartka': { pose: (s) => { const p = forearm(0, true); return { ...p, R: { ...p.R!, palce: 30 + 10 * s } }; }, props: [STOOL, TABLE], look: [-20, 30, 0.75] },
  'dlon-dol': { pose: (s) => { const p = forearm(0, false); return { ...p, R: { ...p.R!, dlon: { skret: -70 + 52 * s, zgiecie: 0 } } }; }, props: [STOOL, TABLE] },
  'dlon-obrot': { pose: (s) => { const p = forearm(0, false); return { ...p, R: { ...p.R!, dlon: { skret: -70 + 140 * s, zgiecie: 0 } } }; }, props: [STOOL, TABLE] },
  'nadgarstek-boki': { pose: (s) => { const p = forearm(0, true); return { ...p, R: { ...p.R!, dlon: { ...p.R!.dlon, bok: 20 - 40 * s } } }; }, props: [STOOL, TABLE] },
  'lokiec-siad': { pose: (s) => sit(arm({ ramie: { zgiecie: 34, bok: 14 }, lokiec: 20 + 86 * s, palce: 16 })), props: [STOOL] },
  'broda-siad': { pose: (s) => sit({ trunk: { szyja: [6, 0, 0], glowa: [4 - 13 * s, 0, 0] } }), props: [STOOL], look: [-152, 6, 0.8] },
  /* siad i stanie: kości */
  'glowa-siad-tyl': { pose: (s) => sit({ trunk: { szyja: [14 - 34 * s, 0, 0], glowa: [12 - 26 * s, 0, 0] } }), props: [STOOL] },
  'glowa-siad-tak': { pose: (s) => sit({ trunk: { szyja: [4, 0, 0], glowa: [-6 + 24 * s, 0, 0] } }), props: [STOOL] },
  'glowa-siad-skret': { pose: (s) => sit({ trunk: { szyja: [0, 0, 22 * s], glowa: [0, 0, 30 * s] } }), props: [STOOL] },
  'plecy-okragle': { pose: (s) => sit({ trunk: { ledzwie: [20 * s, 0, 0], klatka: [24 * s, 0, 0], szyja: [16 * s, 0, 0], glowa: [8 * s, 0, 0] } }), props: [STOOL] },
  'bark-siad-gora': { pose: (s) => sit(arm({ bark: { unies: 20 * s }, ramie: { zgiecie: 6, bok: 8 }, lokiec: 60 })), props: [STOOL] },
  'bark-siad-przod': { pose: (s) => sit(arm({ bark: { przod: -10 + 26 * s }, ramie: { zgiecie: 6, bok: 8 }, lokiec: 60 })), props: [STOOL] },
  'reka-siad-gora': { pose: (s) => sit(arm({ bark: { unies: 3 * s, obrot: 36 * s, przod: 9 * s }, ramie: { zgiecie: 8, bok: 8 + 62 * s, rot: -16 * s }, lokiec: 14 })), props: [STOOL] },
  'obrot-siad': { pose: (s) => sit(arm({ ramie: { zgiecie: 6, bok: 6, rot: 48 - 78 * s }, lokiec: 90, palce: 20 })), props: [STOOL] },
  'dlon-na-plecach': { pose: (s) => sit(arm(s < 0.02 ? { ramie: { zgiecie: 4, bok: 8, rot: 10 }, lokiec: 60 } : { ramie: { zgiecie: 4 - 32 * s, bok: 8 + 16 * s, rot: 10 + 66 * s }, lokiec: 60 + 36 * s, bark: { przod: 6 * s } })), props: [STOOL] },
  'kolano-siad': { pose: (s) => sit({ legs: { R: { biodro: { zgiecie: 88 }, kolano: 88 - 58 * s, kostka: { grzbiet: 0 } } } }), props: [STOOL] },
  'noga-stoi-skret': { pose: (s) => stand({ d: [0.045, -0.004, 0], free: { R: { biodro: { zgiecie: 4, bok: 3, rot: 26 - 52 * s }, kolano: 4, kostka: { grzbiet: 0 } } } }) },
  'biodro-zgiecie': { pose: (s) => onSide({ legs: { R: { biodro: { zgiecie: 8 + 78 * s }, kolano: 12 + 74 * s } } }), props: [MATX, PILLOW_SIDE] },
  /* te same ułożenia, w których się szuka kości */
  'bok-skret': { pose: (s) => onSide({ legs: { R: { biodro: { zgiecie: 44, bok: 4, rot: -26 * s }, kolano: 62 }, L: { biodro: { zgiecie: 36 }, kolano: 60 } } }), props: [MATX, PILLOW_SIDE] },
  'obrot-lezac': { pose: (s) => supine(arm({ ramie: { zgiecie: 4, bok: 14, rot: 34 - 64 * s }, lokiec: 88, palce: 20 })), props: [MATZ] },
  'podeszwa-siad': { pose: (s) => fig4({ grzbiet: -12, srodek: 24 * s }), props: [CHAIR] },
  wspiecie: { pose: (s) => stand({ d: [0, 0.075 * s, 0.03 * s], feet: { R: { up: 32 * s }, L: { up: 32 * s } } }) },
};
/** Ruch robi daleka część ciała, a patrzeć trzeba na palec: kadr zostaje przy nim. */
const TIGHT = new Set(['noga-stoi-skret', 'bok-skret', 'obrot-lezac', 'obrot-siad']);
export type CheckKind = keyof typeof K; export const CHECKS = Object.keys(K);
/** Mięsień: jaki ruch go napina. Bez wpisu apka pokazuje sam mięsień (np. gdy skurczu nie da się wyczuć). */
export const MUSCLE_CHECK: Record<string, string> = {
  'trapezius-gora': 'bark-ucho', 'trapezius-srodek': 'lopatka-tyl', 'trapezius-dol': 'lopatka-dol', 'levator-scapulae': 'bark-ucho-dlon', suboccipitales: 'broda-siad', splenius: 'glowa-obrot', 'semispinalis-capitis': 'glowa-tyl', temporalis: 'spokoj', masseter: 'spokoj', frontalis: 'spokoj', occipitalis: 'spokoj',
  infraspinatus: 'obrot-zewn', 'teres-minor': 'obrot-zewn', 'teres-major': 'obrot-srodek', supraspinatus: 'reka-bok', rhomboidei: 'dlon-znad-plecow', latissimus: 'reka-do-boku', 'serratus-anterior': 'siegnij', 'pectoralis-major': 'do-srodka', 'pectoralis-minor': 'dlon-od-plecow', deltoideus: 'ramie-bok', 'biceps-brachii': 'lokiec-zgiecie', triceps: 'lokiec-prosto', brachioradialis: 'lokiec-kciuk',
  'extensor-carpi-radialis': 'nadgarstek-gora', 'extensor-digitorum': 'palec-gora', 'flexores-carpi': 'nadgarstek-zgiecie', 'flexores-digitorum': 'palce-zgiecie', 'pronator-teres': 'dlon-dol', thenar: 'kciuk-maly', 'adductor-pollicis': 'kciuk-kartka',
  longissimus: 'klatka-gora', iliocostalis: 'klatka-gora', multifidus: 'reka-gora', 'quadratus-lumborum': 'biodro-zebra', 'rectus-abdominis': 'glowa-gora', diaphragma: 'spokoj', iliacus: 'kolano-gora', 'gluteus-maximus': 'udo-gora', 'gluteus-medius': 'noga-bok-lezac', 'gluteus-minimus': 'noga-skret', piriformis: 'stopa-w-dlon', tfl: 'noga-gora-srodek',
  'rectus-femoris': 'noga-gora', 'vastus-lateralis': 'kolano-napnij', 'vastus-medialis': 'kolano-napnij', adductores: 'kolana-razem', 'biceps-femoris': 'kolano-zgiecie', semitendinosus: 'kolano-zgiecie', gastrocnemius: 'stopa-dol', soleus: 'stopa-dol-zgiete', 'tibialis-anterior': 'stopa-gora-srodek', fibulares: 'podeszwa-zewn', 'tibialis-posterior': 'podeszwa-srodek', 'extensores-digitorum-pedis': 'palce-stopy-gora', 'abductor-hallucis': 'palce-stopy-dol', 'flexor-digitorum-brevis': 'palce-stopy-dol', 'quadratus-plantae': 'palce-stopy-dol',
};
const f = new Float32Array(JOINTS.length); const jointAt = (v: V3): number => { influence(v[0], v[1], v[2], f); let b = 0; f.forEach((x, i) => { if (x > f[b]!) b = i; }); return b; };
/** Staw, z którym jedzie ta kość. */
const ofBone = (part: string): number => { const r = RIGID[part.replace(/\.[LR]$/, '')]!; return J[(['miednica', 'glowa', 'klatka'].includes(r) ? r : r + part.slice(-2)) as JointId]; };
/** Miejsca na końcach kończyn i głowy: po nich widać, która część ciała rusza się najbardziej. */
const TIPS: V3[] = [[-0.33, 0.7, 0.06], [-0.27, 1, 0], [0.33, 0.7, 0.06], [-0.1, 0.03, 0.2], [-0.09, 0.05, -0.04], [-0.09, 0.45, 0.06], [0.09, 0.45, 0.06], [0, 1.55, 0.09], [-0.17, 1.33, 0], [0, 1.25, 0.11]];
/** Kadr obejmuje palec i to, co się rusza. */
function both(m: Motion, p: V3, d: number, extra?: V3): { at: V3; d: number } {
  const a = solve(m.pose(0)), b = solve(m.pose(0.36)); let top = 0.022, far: V3 | null = null; for (const q of TIPS) { const j = jointAt(q), u = carry(a, j, q), v = carry(b, j, q), l = len(sub(v, u)); if (l > top) { top = l; far = scale(add(u, v), 0.5); } }
  if (extra) { const e = carry(b, jointAt(extra), extra); if (!far || len(sub(e, p)) > len(sub(far, p))) far = e; } if (!far) return { at: p, d }; const l = len(sub(far, p)); return l < 0.16 ? { at: p, d } : { at: add(p, scale(sub(far, p), 0.46)), d: Math.min(2, Math.max(d, 0.42 + l * 1.75)) };
}
/** Ruch z palcem na miejscu. `at` i `push`: miejsce na skórze i kierunek nacisku w staniu, strona prawa. */
export function checkMotion(kind: string, at: V3, push: V3, o: { finger?: Help['pose']; from?: V3; d?: number; say?: [string, string]; side?: 'R' | 'L'; part?: string } = {}): Motion {
  const k = K[kind]!, j = o.part ? ofBone(o.part) : jointAt(at), t = tempo([1, 1.6, o.say?.[0] ?? 'Teraz ruch: napina się'], [1, 1.4, o.say?.[0] ?? 'Teraz ruch: napina się'], [0, 1.4, o.say?.[1] ?? 'Rozluźnij: mięknie'], [0, 1.2, o.say?.[1] ?? 'Rozluźnij: mięknie']); let m = clip(`spr:${kind}:${o.finger ?? ''}:${at.map((x) => x.toFixed(2)).join()}`, t, (s) => k.pose(s), { props: k.props ?? [] });
  if (k.table) m = raise(m, 0.62); const s = solve(m.pose(0.36)), p = carry(s, j, at), n = unit(sub(p, carry(s, j, add(at, scale(push, 0.02)))));
  const flat = len([n[0], 0, n[2]]); const inner = p[1] < 0.75 && n[0] * p[0] < 0 && Math.abs(n[0]) > 0.45; const el = inner ? 46 : Math.max(k.table ? 4 : 8, Math.min(52, (Math.asin(Math.max(-1, Math.min(1, n[1]))) * 180) / Math.PI)); const az = flat > 0.55 && !(k.props?.includes(STOOL) && n[1] > 0.45) ? (Math.atan2(n[0], n[2]) * 180) / Math.PI : p[0] < 0.02 ? -112 : 112; const near: View = k.look ? { az: k.look[0], el: k.look[1], d: k.look[2], at: p } : { az: az - 24, el: el + 6, d: o.d ?? 0.95, at: p };
  const bone = !!o.finger && o.finger !== 'opuszki' || !!o.from; if (!k.look) { near.d = bone ? 0.52 : 0.7; if (!k.still) { const w = both(m, p, near.d, k.hand?.at), l = len(sub(w.at, p)); near.at = add(p, scale(sub(w.at, p), bone ? (TIGHT.has(kind) ? 0.12 : 0.45) : 0.95)); near.d = bone ? Math.min(TIGHT.has(kind) ? 0.78 : 0.95, near.d + l * 0.9) : Math.min(1.45, Math.max(near.d, w.d)); } near.at = add(near.at, [0, near.d * 0.03, 0]); if (bone && Math.abs(at[0]) < 0.02) near.az += o.from ? -44 : 78; }
  const head = s.p[J.glowa]!, foot = s.p[J['stopa.R']]!, mid = scale(add(head, foot), 0.5), wide = shot(az - 34, Math.min(30, el), Math.min(3.9, 1.5 + len(sub(head, foot)) * 1.15), [mid[0] * 0.5, Math.max(0.35, mid[1]), mid[2]]); const from = unit(add(scale(n, 0.75), add([p[0] < -0.02 ? -0.35 : 0.3, 0.55, 0], flat > 0.8 ? [0, 0.1, 0] : [0, 0, 0.35])));
  const views = names(['Z bliska', near], ['Cała postać', wide]); const hands: Help[] = [{ pose: o.finger ?? 'opuszki', at, push, ...(o.part ? { part: o.part } : {}), from: o.from ? unit(sub(carry(s, j, add(at, scale(o.from, 0.02))), p)) : from, hand: 'R', ...(o.from ? { fix: true as const } : {}) }, ...(k.hand ? [{ ...k.hand, hand: 'L' as const }] : [])]; const out: Motion = { ...m, hands, flex: (x) => t.s(x), views, view: near, ...(k.look ? {} : { probe: true as const }) }; return o.side === 'L' ? mirror(out) : out;
}
void J;
