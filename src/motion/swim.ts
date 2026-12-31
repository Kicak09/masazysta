import { add, clamp, cross, curve, dot, inv, lerp, mix3, mul, qs, RAD, rx, rz, sub, turn, unit, type V3 } from './math';
import { armTo, J, REST, solve, type LimbPose, type Pose } from './rig';
import type { Motion, Prop, View } from './types';

/**
 * Kraul liczony od wody, a nie od stawów: dłoń idzie po torze zapisanym względem barków, łokieć celuje w podany kierunek,
 * a tułów kołysze się dookoła długiej osi. Głowa płynie w stronę z+, twarz w dół. Różnice między błędem a poprawką są lekko przerysowane.
 */
const TOP = 0.98, H = TOP - 0.115, SH = REST[J['ramie.R']]![1] - REST[J.miednica]![1];   // powierzchnia wody, środek miednicy, bark nad miednicą
export interface Stroke {
  roll: number;      // obrót barków w każdą stronę, stopnie
  across: number;    // gdzie dłoń wchodzi do wody w bok od środkowej linii (m); ujemne: po drugiej stronie
  high: number;      // 1 łokieć wysoko w pociągnięciu, 0 łokieć opada i prowadzi
  thumb: number;     // 0 dłoń płasko, 1 kciuk pierwszy
  head: number;      // uniesienie głowy, stopnie
  breath: boolean;   // wdech na prawą stronę
}
export const GOOD_STROKE: Stroke = { roll: 42, across: 0.17, high: 1, thumb: 0, head: 6, breath: false };
/** [część cyklu, w bok od środka, nad (+) lub pod (−) wodą, przed barkiem] dla dłoni. Wejście = 0. */
const hand = (o: Stroke): [number, number, number, number][] => { const a = o.across, h = o.high; return [[0, a, 0.02, 0.44], [0.1, a + 0.02, -0.09, 0.55], [0.24, a + 0.02, lerp(-0.2, -0.17, h), 0.53], [0.36, lerp(0.14, 0.2, h), -0.42, lerp(0.34, 0.3, h)], [0.46, 0.13, -0.5, 0.06], [0.55, 0.15, -0.42, -0.24], [0.63, 0.23, -0.12, -0.5], [0.68, 0.27, 0.05, -0.5], [0.8, 0.36, 0.13, -0.12], [0.9, lerp(0.3, a, 0.4), 0.15, 0.2], [1, a, 0.02, 0.44]]; };
const track = (keys: [number, number, number, number][]) => { const c = [1, 2, 3].map((i) => curve(keys.map((k) => [k[0], k[i]!] as [number, number]))); return (k: number): V3 => [c[0]!(k), c[1]!(k), c[2]!(k)]; };
/** Dokąd patrzy wnętrze dłoni: w dół przy wejściu, do stóp w pociągnięciu, do uda przy wyjęciu. */
const PALM = [[0, 0, -1, 0], [0.2, 0, -1, 0], [0.36, 0, -0.2, -1], [0.5, 0.1, 0, -1], [0.6, 0.9, 0, -0.5], [0.74, 0.8, -0.4, -0.5], [0.9, 0.1, -1, -0.2], [1, 0, -1, 0]] as [number, number, number, number][];
const facing = [1, 2, 3].map((i) => curve(PALM.map((k) => [k[0], k[i]!] as [number, number]))), palm = (t: number, m: number): V3 => [-m * facing[0]!(t), facing[1]!(t), facing[2]!(t)];
const mod = (x: number) => ((x % 1) + 1) % 1;
/** Kąt, o jaki trzeba obrócić łokieć dookoła linii bark–dłoń, żeby wskazywał `want`. */
const swivel = (sh: V3, elbow: V3, wrist: V3, want: V3): number => { const ax = unit(sub(wrist, sh)), flat = (v: V3): V3 => sub(v, mul(ax, dot(v, ax))), a = unit(flat(sub(elbow, sh))), b = unit(flat(want)); return Math.atan2(dot(cross(a, b), ax), dot(a, b)) / RAD; };
export function crawl(o: Stroke): (k: number) => Pose {
  const path = track(hand(o)); const out = { R: 0, L: 0 };
  return (k) => {
    // Bark idzie w dół, gdy jego ręka sięga i łapie wodę; najniżej tuż przed pociągnięciem.
    const w = Math.cos(2 * Math.PI * (k - 0.2)), sho = o.roll * w, hip = sho * 0.55; const q = qs(rz(hip), rx(90 - 2)), at: V3 = [0, H, 0]; const twist = (sho - hip) / 2;
    const turnTo = o.breath ? clamp(1.35 - Math.abs(mod(k - 0.7 + 0.5) - 0.5) * 7, 0, 1) : 0; const back = -sho * (1 - turnTo) + (o.breath ? -34 * turnTo : 0);
    const p: Pose = { at, q, ledzwie: [-2, 0, twist], klatka: [-3, 0, twist], szyja: [-o.head * 0.45, 0, back * 0.5], glowa: [-o.head * 0.55, 0, back * 0.5] };
    for (const s of ['R', 'L'] as const) {
      const m = s === 'R' ? -1 : 1, t = mod(s === 'R' ? k : k + 0.5), kick = Math.sin(2 * Math.PI * (3 * k + (s === 'R' ? 0 : 0.5))); const leg: LimbPose = { biodro: { zgiecie: 4 + 7.5 * kick, bok: -1, rot: 5 }, kolano: 11 - 9 * Math.sin(2 * Math.PI * (3 * k + (s === 'R' ? 0 : 0.5)) + 1.1), kostka: { grzbiet: -42 } };
      const h = path(t), wet = clamp((0.66 - t) / 0.04, 0, 1) * clamp(t / 0.02, 0, 1); const wrist: V3 = [m * h[0], TOP + h[1], SH + h[2]]; const girdle = t < 0.3 ? 16 : t > 0.7 ? 10 : 2; p[s] = { ...leg, bark: { unies: girdle } };
      const base = solve(p), a0 = armTo(base, s, wrist, 0), S = base.p[J[`ramie.${s}`]]!, E = add(S, turn(base.q[J[`obrecz.${s}`]]!, turn(a0.q, sub(REST[J[`przedramie.${s}`]]!, REST[J[`ramie.${s}`]]!))));
      // Łokieć: w wodzie na zewnątrz i w górę (dobrze) albo w dół i do tyłu (opada), nad wodą w górę.
      const pull: V3 = o.high > 0.5 ? [m * 0.8, 0.75, 0.1] : [m * 0.35, -0.9, -0.25], over: V3 = [m * 0.45, 1, -0.1]; const want = mix3(over, pull, wet); out[s] = m * swivel(S, E, wrist, want);
      const a = armTo(base, s, wrist, out[s]); const limb: LimbPose = { ...p[s], ramie: a.ramie, lokiec: a.lokiec }; const r = solve({ ...p, [s]: limb });
      // Dłoń: grzbietem do góry przy wejściu, w pociągnięciu odpycha wodę do stóp, nad wodą luźna.
      const fq = r.q[J[`przedramie.${s}`]]!, now = turn(inv(fq), unit(palm(t, m))), first = o.thumb * clamp(1 - Math.abs(mod(t + 0.5) - 0.5) * 6, 0, 1) * 75; const twistF = Math.atan2(now[0], now[2]) / RAD; const sk = clamp(mod((-m * twistF + 110) / 360) * 360 - 110 + first, -30, 165);
      p[s] = { ...limb, dlon: { skret: sk, zgiecie: 4 }, palce: 10 };
    }
    return p;
  };
}

const V = (az: number, el: number, d: number, at: V3 = [0, 0.86, 0.12]): View => ({ az, el, d, at });
export const SWIM_VIEWS: { name: string; view: View }[] = [{ name: 'Z boku', view: V(-90, 2, 3.5) }, { name: 'Z przodu', view: V(0, 6, 3.1, [0, 0.84, 0.35]) }, { name: 'Z góry', view: V(180, 72, 3.5, [0, 0.9, 0.42]) }, { name: 'Od spodu', view: V(-58, -34, 3.2, [0, 0.72, 0.2]) }];
const RED = '#c2362b', OK = '#0f766e';
const shoulders = (color: string): Prop => ({ kind: 'laczy', a: { on: [-0.17, 1.33, 0.02] }, b: { on: [0.17, 1.33, 0.02] }, more: 0.2, color });
/** Środkowa linia ciała, narysowana tuż nad wodą przed głową. */
const middle = (color: string): Prop => ({ kind: 'linia', a: [0, TOP + 0.012, 0.72], b: [0, TOP + 0.012, 1.42], color });
/** Kierunek przedramienia prawej ręki: pionowe pcha wodę do stóp, poziome tylko ją naciska. */
const fore = (color: string): Prop => ({ kind: 'laczy', a: { on: [-0.235, 1.03, 0.05] }, b: { on: [-0.27, 0.79, 0.1] }, more: 0.08, color });
const CUES = [{ from: 0, text: 'Prawa dłoń wchodzi do wody' }, { from: 0.1, text: 'Sięgnij daleko, bark idzie za ręką' }, { from: 0.26, text: 'Złap wodę przedramieniem' }, { from: 0.4, text: 'Pchnij wodę do stóp' }, { from: 0.62, text: 'Wyjmij łokieć pierwszy' }, { from: 0.76, text: 'Ręka wraca luźno nad wodą' }];
export function swim(id: string, o: Partial<Stroke> = {}, view = 0, more: Prop[] = [], cues = true): Motion {
  return { id: `plywanie:${id}`, dur: 2.2, pose: crawl({ ...GOOD_STROKE, ...o }), props: [{ kind: 'woda', top: TOP }, ...more], view: SWIM_VIEWS[view]!.view, views: SWIM_VIEWS, ...(cues ? { cues: CUES } : {}) };
}
interface Pair { bad: Partial<Stroke>; good?: Partial<Stroke>; view: number; badShow?: Prop[]; goodShow?: Prop[] }
export const SWIM_PAIRS: Record<string, Pair> = {
  'reka-za-srodek': { view: 2, bad: { across: -0.1, thumb: 1 }, badShow: [middle(RED)], goodShow: [middle(OK)] },
  'lokiec-opada': { view: 0, bad: { high: 0 }, badShow: [fore(RED)], goodShow: [fore(OK)] },
  'plaskie-cialo': { view: 1, bad: { roll: 9 }, badShow: [shoulders(RED)], goodShow: [shoulders(OK)] },
  'glowa-w-gorze': { view: 0, bad: { head: 46, breath: true }, good: { breath: true } },
};
export const swimPair = (id: string): { name: string; bad: boolean; move: Motion }[] => { const p = SWIM_PAIRS[id]; return p ? [{ name: 'Błąd', bad: true, move: swim(`${id}:zle`, p.bad, p.view, p.badShow, false) }, { name: 'Dobrze', bad: false, move: swim(`${id}:dobrze`, p.good ?? {}, p.view, p.goodShow, false) }] : []; };
