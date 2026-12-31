import { add, between, clamp, dot, euler, ID, inv, len, mul, qm, qs, RAD, ramp, rx, ry, rz, slerp, sub, turn, unit, type Q4, type V3 } from './math';

/**
 * Szkielet do poruszania ciałem. Układ sceny: metry, x w lewo, y w górę, z do przodu; ciało stoi prosto.
 * Środki stawów zmierzone na kościach modelu (kula w głowie kości udowej i ramiennej, środek kłykci, kostek i kręgów).
 */
export type Limb = 'L' | 'R';
const CORE = ['miednica', 'ledzwie', 'klatka', 'szyja', 'glowa'] as const;
const SIDE = ['obrecz', 'ramie', 'ramie-pol', 'przedramie', 'lokiec-pol', 'dlon', 'palce', 'udo', 'udo-pol', 'podudzie', 'kolano-pol', 'stopa', 'palce-stopy'] as const;
export type Core = (typeof CORE)[number]; export type SideJoint = (typeof SIDE)[number]; export type JointId = Core | `${SideJoint}.${Limb}`;
export const JOINTS: JointId[] = [...CORE, ...(['R', 'L'] as const).flatMap((s) => SIDE.map((j) => `${j}.${s}` as JointId))];
export const J = Object.fromEntries(JOINTS.map((j, i) => [j, i])) as Record<JointId, number>;
const CORE_AT: Record<Core, V3> = { miednica: [0, 0.87, 0.07], ledzwie: [0, 0.955, 0.062], klatka: [0, 1.1, 0.058], szyja: [0, 1.385, 0.062], glowa: [0, 1.478, 0.075] };
const SIDE_AT: Record<SideJoint, V3> = { obrecz: [-0.03, 1.345, 0.1], ramie: [-0.162, 1.325, 0.071], 'ramie-pol': [-0.162, 1.325, 0.071], przedramie: [-0.222, 1.053, 0.068], 'lokiec-pol': [-0.222, 1.053, 0.068], dlon: [-0.253, 0.815, 0.112], palce: [-0.283, 0.735, 0.15], udo: [-0.09, 0.8, 0.088], 'udo-pol': [-0.09, 0.8, 0.088], podudzie: [-0.082, 0.413, 0.062], 'kolano-pol': [-0.082, 0.413, 0.062], stopa: [-0.08, 0.056, 0.056], 'palce-stopy': [-0.102, 0.004, 0.182] };
const UP: Record<Core, JointId | null> = { miednica: null, ledzwie: 'miednica', klatka: 'ledzwie', szyja: 'klatka', glowa: 'szyja' };
const UP_SIDE: Record<SideJoint, string> = { obrecz: 'klatka', ramie: 'obrecz.', 'ramie-pol': 'obrecz.', przedramie: 'ramie.', 'lokiec-pol': 'ramie.', dlon: 'przedramie.', palce: 'dlon.', udo: 'miednica', 'udo-pol': 'miednica', podudzie: 'udo.', 'kolano-pol': 'udo.', stopa: 'podudzie.', 'palce-stopy': 'stopa.' };
export const REST: V3[] = JOINTS.map((j) => { const [n, s] = j.split('.') as [string, Limb | undefined]; if (!s) return CORE_AT[n as Core]; const p = SIDE_AT[n as SideJoint]; return [s === 'R' ? p[0] : -p[0], p[1], p[2]]; });
export const PARENT: number[] = JOINTS.map((j) => { const [n, s] = j.split('.') as [string, Limb | undefined]; if (!s) { const u = UP[n as Core]; return u ? J[u] : -1; } const u = UP_SIDE[n as SideJoint]; return J[(u.endsWith('.') ? u + s : u) as JointId]; });
/** Stawy pomocnicze: połowa obrotu sąsiada. Dzięki nim kolano, biodro i łokieć nie zapadają się przy zgięciu. */
const HALF: [string, string][] = [['ramie-pol', 'ramie'], ['lokiec-pol', 'przedramie'], ['udo-pol', 'udo'], ['kolano-pol', 'podudzie']];

/* ---------- ułożenie ---------- */
/** Ułożenie ciała w stopniach, językiem fizjoterapii. Brak wartości = zero, czyli pozycja stojąca. */
export interface LimbPose {
  bark?: { unies?: number; przod?: number; obrot?: number };                        // cały bark: w górę, do przodu, obrót łopatki
  ramie?: { zgiecie?: number; bok?: number; rot?: number };                         // do przodu, w bok, rotacja do środka
  lokiec?: number; dlon?: { zgiecie?: number; bok?: number; skret?: number; raw?: { arm: Q4; hand: Q4 } }; palce?: number;
  biodro?: { zgiecie?: number; bok?: number; rot?: number };                        // do przodu, w bok (odwiedzenie), rotacja do środka
  kolano?: number; kostka?: { grzbiet?: number; srodek?: number; skret?: number }; palceStopy?: number; // w górę, podeszwa do środka, palce w górę
}
export interface Pose {
  /** Gdzie jest środek miednicy i jak jest obrócona względem stania. */
  at?: V3; q?: Q4;
  ledzwie?: V3; klatka?: V3; szyja?: V3; glowa?: V3;                                // [w przód, w bok (w prawo +), skręt (w lewo +)]
  R?: LimbPose; L?: LimbPose;
}
const bend = (v: V3 | undefined): Q4 => (v ? qs(rx(v[0]), rz(v[1]), ry(v[2])) : ID);
export interface Solved { q: Q4[]; p: V3[] }
/** Kąty stawów po kolei: obrót lokalny każdego stawu. `m` odbija strony, bo x rośnie w lewo. */
export function locals(o: Pose): Q4[] {
  const l: Q4[] = JOINTS.map(() => ID); l[J.miednica] = o.q ?? ID; l[J.ledzwie] = bend(o.ledzwie); l[J.klatka] = bend(o.klatka); l[J.szyja] = bend(o.szyja); l[J.glowa] = bend(o.glowa);
  for (const s of ['R', 'L'] as const) {
    const b = o[s] ?? {}, m = s === 'R' ? -1 : 1, set = (n: SideJoint, q: Q4) => { l[J[`${n}.${s}`]] = q; };
    set('obrecz', qs(rz(m * ((b.bark?.unies ?? 0) + (b.bark?.obrot ?? 0))), ry(-m * (b.bark?.przod ?? 0))));
    set('ramie', qs(rx(-(b.ramie?.zgiecie ?? 0)), rz(m * (b.ramie?.bok ?? 0)), ry(-m * (b.ramie?.rot ?? 0)))); set('przedramie', qs(rx(-(b.lokiec ?? 0)), b.dlon?.raw?.arm ?? ry((-m * (b.dlon?.skret ?? 0)) / 2)));   // nawracanie: połowa w przedramieniu, połowa w nadgarstku
    set('dlon', b.dlon?.raw?.hand ?? qs(ry((-m * (b.dlon?.skret ?? 0)) / 2), rx(-(b.dlon?.zgiecie ?? 0)), rz(m * (b.dlon?.bok ?? 0)))); set('palce', rx(-(b.palce ?? 0)));
    set('udo', qs(rx(-(b.biodro?.zgiecie ?? 0)), rz(m * (b.biodro?.bok ?? 0)), ry(-m * (b.biodro?.rot ?? 0)))); set('podudzie', rx(b.kolano ?? 0));
    set('stopa', qs(rx(-(b.kostka?.grzbiet ?? 0)), rz(-m * (b.kostka?.srodek ?? 0)), ry(-m * (b.kostka?.skret ?? 0)))); set('palce-stopy', rx(-(b.palceStopy ?? 0)));
    for (const [h, of] of HALF) set(h as SideJoint, slerp(ID, l[J[`${of}.${s}` as JointId]]!, 0.5));
  }
  return l;
}
/** Łopatka obraca się wokół swojego środka, a nie wokół mostka: dolny róg jedzie w bok po żebrach, prawie nie w górę. */
const BLADE: V3 = [-0.108, 1.325, 0.01];
const glide = (o: Pose, s: Limb): V3 => { const a = o[s]?.bark?.obrot ?? 0, m = s === 'R' ? -1 : 1, P = REST[J[`obrecz.${s}`]]!, c = sub([BLADE[0] * -m, BLADE[1], BLADE[2]], P); return a ? turn(rz(m * (o[s]?.bark?.unies ?? 0)), sub(c, turn(rz(m * a), c))) : [0, 0, 0]; };
export function solve(o: Pose): Solved {
  const l = locals(o), q: Q4[] = [], p: V3[] = []; JOINTS.forEach((_, i) => { const u = PARENT[i]!; if (u < 0) { q[i] = l[i]!; p[i] = o.at ?? REST[i]!; return; } q[i] = qm(q[u]!, l[i]!); p[i] = add(p[u]!, turn(q[u]!, sub(REST[i]!, REST[u]!))); if (i === J['obrecz.R'] || i === J['obrecz.L']) p[i] = add(p[i]!, turn(q[u]!, glide(o, i === J['obrecz.R'] ? 'R' : 'L'))); }); return { q, p };
}
/** Gdzie jest punkt ciała (ze stania) po ułożeniu, gdy należy do jednego stawu. */
export const carry = (s: Solved, j: number, v: V3): V3 => add(s.p[j]!, turn(s.q[j]!, sub(v, REST[j]!)));
/** Macierze dla shadera: 12 liczb na staw, wierszami. */
export function matrices(s: Solved, out: Float32Array): void {
  JOINTS.forEach((_, i) => { const [x, y, z, w] = s.q[i]!, r = REST[i]!, p = s.p[i]!, o = i * 12; const m = [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]; for (let k = 0; k < 3; k++) { out[o + k * 4] = m[k * 3]!; out[o + k * 4 + 1] = m[k * 3 + 1]!; out[o + k * 4 + 2] = m[k * 3 + 2]!; out[o + k * 4 + 3] = p[k]! - m[k * 3]! * r[0] - m[k * 3 + 1]! * r[1] - m[k * 3 + 2]! * r[2]; } });
}

/* ---------- noga sięga do podłoża ---------- */
const hipAt = (s: Limb) => REST[J[`udo.${s}`]]!, kneeAt = (s: Limb) => REST[J[`podudzie.${s}`]]!, ankleAt = (s: Limb) => REST[J[`stopa.${s}`]]!;
/** Odległość biodro–kostka dla kąta kolana i odwrotnie. */
export function kneeFor(s: Limb, d: number): number { const a = sub(kneeAt(s), hipAt(s)), b = sub(ankleAt(s), kneeAt(s)); let lo = 0, hi = 150; for (let i = 0; i < 26; i++) { const k = (lo + hi) / 2; if (len(add(a, turn(rx(k), b))) > d) lo = k; else hi = k; } return (lo + hi) / 2; }
export const legLength = (s: Limb, knee: number): number => len(add(sub(kneeAt(s), hipAt(s)), turn(rx(knee), sub(ankleAt(s), kneeAt(s)))));
/** Ustawia biodro i kolano tak, żeby kostka była w `ankle` (świat), a stopa miała obrót `foot` (świat). `rotIn`: rotacja uda do środka. */
export function legTo(pelvis: { at: V3; q: Q4 }, s: Limb, ankle: V3, foot: Q4, rotIn = 0): LimbPose {
  const m = s === 'R' ? -1 : 1, root = J.miednica, hip = add(pelvis.at, turn(pelvis.q, sub(hipAt(s), REST[root]!))), d = turn(inv(pelvis.q), sub(ankle, hip)); const k = kneeFor(s, len(d));
  const u = turn(ry(-m * rotIn), add(sub(kneeAt(s), hipAt(s)), turn(rx(k), sub(ankleAt(s), kneeAt(s))))); const r = Math.hypot(u[0], u[1]), a0 = Math.atan2(u[1], u[0]); const a = -Math.acos(clamp(d[0] / r, -1, 1)) - a0, v = [u[0] * Math.cos(a) - u[1] * Math.sin(a), u[0] * Math.sin(a) + u[1] * Math.cos(a), u[2]] as V3;
  let f = (Math.atan2(d[2], d[1]) - Math.atan2(v[2], v[1])) / RAD; f = ((((f + 180) % 360) + 360) % 360) - 180; const hipQ = qs(rx(f), rz(a / RAD), ry(-m * rotIn)); const shin = qs(pelvis.q, hipQ, rx(k)), e = euler(qm(inv(shin), foot));
  return { biodro: { zgiecie: -f, bok: (m * a) / RAD, rot: rotIn }, kolano: k, kostka: { grzbiet: -e[0], srodek: -m * e[1], skret: -m * e[2] } };
}
/** Ramię sięga dłonią do punktu `hand` (świat). `out`: o ile łokieć odchodzi w bok, w stopniach. */
export function armTo(base: Solved, s: Limb, hand: V3, out = 25): Pick<LimbPose, 'ramie' | 'lokiec'> & { q: Q4 } {
  const sh = base.p[J[`ramie.${s}`]]!, up = base.q[J[`obrecz.${s}`]]!, S = REST[J[`ramie.${s}`]]!, E = REST[J[`przedramie.${s}`]]!, W = REST[J[`dlon.${s}`]]!; const a = sub(E, S), b = sub(W, E), d = turn(inv(up), sub(hand, sh)), D = clamp(len(d), 0.12, len(add(a, b)) * 0.999);
  let lo = 0, hi = 150; for (let i = 0; i < 24; i++) { const k = (lo + hi) / 2; if (len(add(a, turn(rx(-k), b))) > D) lo = k; else hi = k; } const e = (lo + hi) / 2, tip = add(a, turn(rx(-e), b)); const q0 = between(tip, d), m = s === 'R' ? -1 : 1; const ax = unit(d), h = (m * out * RAD) / 2; const spin: Q4 = [ax[0] * Math.sin(h), ax[1] * Math.sin(h), ax[2] * Math.sin(h), Math.cos(h)]; const q = qm(spin, q0), r = euler(q);
  return { ramie: { zgiecie: -r[0], bok: m * r[1], rot: -m * r[2] }, lokiec: e, q };
}

/* ---------- które miejsce ciała idzie za którym stawem ---------- */
/** Środek szczeliny między ręką a tułowiem na danej wysokości, zmierzony na skórze. */
const GAP: [number, number][] = [[0.84, 0.2], [0.9, 0.182], [0.96, 0.167], [1, 0.162], [1.09, 0.161], [1.13, 0.163], [1.16, 0.167], [1.21, 0.176]];
function gap(y: number): number { if (y <= GAP[0]![0]) return GAP[0]![1]; let i = 0; while (i < GAP.length - 2 && y > GAP[i + 1]![0]) i++; const [a, u] = GAP[i]!, [b, v] = GAP[i + 1]!; return u + ((v - u) * (y - a)) / (b - a); }
/** Najwyżej cztery stawy i ich udział. Funkcja jest ciągła, więc skóra i mięśnie zginają się tak samo i bez szwów. */
export function influence(x: number, y: number, z: number, out: Float32Array, own = -1): void {   // own: z góry znany udział ręki (skóra przy pachy)
  out.fill(0); const s: Limb = x < 0 ? 'R' : 'L', ax = Math.abs(x), at = (j: SideJoint) => J[`${j}.${s}`]; const w = (j: number, v: number) => { out[j]! += v; };
  // Ręka: od pachy w dół dzieli ją od tułowia szczelina, wyżej przejście jest coraz szersze.
  const edge = y < 1.21 ? gap(y) : 0.176 - ((y - 1.21) / 0.16) * 0.034, half = 0.004 + 0.046 * ramp(y, 1.2, 1.28);
  const arm = own >= 0 ? own : y > 0.6 && y < 1.42 ? ramp(ax, edge - half, edge + half) : 0; let rest = 1;
  if (arm > 0) {
    const across = (y - 1.053) - (z - 0.068) * 0.1, fore = ramp(-across, -0.038, 0.038), hand = ramp(-(y - 0.815) + (z - 0.112) * 0.25, -0.022, 0.022), fin = ramp(-(y - 0.735) + (ax - 0.283) * 0.2, -0.014, 0.014);
    const a = arm * (1 - fore), b = arm * fore * (1 - hand), c = arm * hand * fore; const mid = 2 * Math.min(1 - fore, fore) * arm * 0.9; w(at('ramie'), a - mid / 2); w(at('lokiec-pol'), mid); w(at('przedramie'), b - mid / 2); w(at('dlon'), c * (1 - fin)); w(at('palce'), c * fin); rest = 1 - arm;
    const h = 2 * Math.min(arm, 1 - arm) * ramp(y, 1.2, 1.26) * 0.8; if (h > 0) { w(at('ramie'), -h / 2); w(at('ramie-pol'), h); rest -= h / 2; }
  }
  if (rest <= 0) return;
  // Noga: granica idzie pachwiną z przodu, nad krętarzem z boku i fałdem pośladka z tyłu.
  const front = ramp(z, 0.02, 0.15), line = (0.775 + 0.075 * ramp(ax, 0.03, 0.14)) * front + (0.755 + 0.06 * ramp(ax, 0.09, 0.17)) * (1 - front), wide = 0.05 + 0.022 * (1 - front); const leg = y < 1 ? ramp(-(y - line), -wide, wide) * (y > 0.7 ? Math.max(ramp(ax, 0, 0.035), ramp(-y, -0.75, -0.7)) : 1) : 0;
  if (leg > 0) {
    const shin = ramp(-(y - 0.413) - (z - 0.062) * 0.12, -0.05, 0.05), foot = ramp(-(y - 0.066) + (z - 0.056) * 0.55, -0.024, 0.024), toe = foot * ramp(z - (0.182 - (ax - 0.102) * 0.35), -0.016, 0.016); const k = rest * leg, mid = 2 * Math.min(1 - shin, shin) * k;
    w(at('udo'), k * (1 - shin) - mid / 2); w(at('kolano-pol'), mid); w(at('podudzie'), k * shin * (1 - foot) - mid / 2); w(at('stopa'), k * shin * (foot - toe)); w(at('palce-stopy'), k * shin * toe); const h = 2 * Math.min(leg, 1 - leg) * rest * 0.8; w(at('udo'), -h / 2); w(at('udo-pol'), h); rest = rest * (1 - leg) - h / 2;
  }
  if (rest <= 0) return;
  const lum = ramp(y, 0.9, 1.01), tho = ramp(y, 1.03, 1.17), neck = ramp(y + z * 0.32 + ramp(ax, 0.05, 0.11) * -0.09, 1.375, 1.435), head = ramp(y + (z - 0.07) * 0.32, 1.445, 1.5) * neck; const gird = ramp(ax, 0.045, 0.12) * ramp(y, 1.17, 1.3) * (1 - neck) * 0.9;
  w(J.miednica, rest * (1 - lum)); w(J.ledzwie, rest * lum * (1 - tho)); w(J.klatka, rest * tho * (1 - neck) * (1 - gird)); w(at('obrecz'), rest * tho * gird * (1 - neck)); w(J.szyja, rest * tho * neck * (1 - head)); w(J.glowa, rest * tho * head);
}
/** Kości długie są sztywne: cała kość idzie za jednym stawem. Kręgi i żebra wyginają się z tułowiem. */
export const RIGID: Record<string, SideJoint | Core> = { biodrowa: 'miednica', krzyzowa: 'miednica', udowa: 'udo', rzepka: 'kolano-pol', piszczel: 'podudzie', strzalka: 'podudzie', step: 'stopa', pietowa: 'stopa', ramienna: 'ramie', lokciowa: 'przedramie', promieniowa: 'przedramie', nadgarstek: 'dlon', lopatka: 'obrecz', obojczyk: 'obrecz', czaszka: 'glowa', zuchwa: 'glowa', zeby: 'glowa', mostek: 'klatka', 'wyrostek-mieczykowaty': 'klatka' };
/** Cztery największe udziały, znormalizowane, jako bajty. */
export function top4(f: Float32Array, idx: Uint8Array, wgt: Uint8Array, o: number): void {
  let sum = 0; for (let n = 0; n < 4; n++) { let b = 0, v = 0; for (let j = 0; j < f.length; j++) if (f[j]! > v) { v = f[j]!; b = j; } idx[o + n] = b; wgt[o + n] = Math.round(v * 255); sum += wgt[o + n]!; if (v) f[b] = 0; } let left = 255; for (let n = 1; n < 4; n++) { wgt[o + n] = Math.round((wgt[o + n]! / sum) * 255); left -= wgt[o + n]!; } wgt[o] = left;
}
export const along = (a: V3, b: V3, v: V3): number => clamp(dot(sub(v, a), sub(b, a)) / (dot(sub(b, a), sub(b, a)) || 1), 0, 1);
export { mul };
