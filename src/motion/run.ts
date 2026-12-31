import { GOOD, stride, type Gait } from './gait';
import type { Motion, Prop, View } from './types';

const V = (az: number, el = 4, d = 3.4): View => ({ az, el, d, at: [0, 0.84, 0.03] });
export const RUN_VIEWS: { name: string; view: View }[] = [{ name: 'Z boku', view: V(-90) }, { name: 'Z tyłu', view: V(180, 5, 3.3) }, { name: 'Z przodu', view: V(0, 5, 3.3) }, { name: 'Stopy', view: { az: -78, el: 6, d: 1.5, at: [0, 0.24, 0.02] } }];
/** Buty do pokazania w ruchu: wysokość podeszwy pod piętą i pod palcami w metrach. */
export const SHOES_3D: Record<string, { stack: [number, number]; color: string; plate?: boolean }> = {
  treningowy: { stack: [0.032, 0.022], color: '#4d7f95' }, amortyzowany: { stack: [0.0415, 0.0335], color: '#e08a4a' }, stabilizujacy: { stack: [0.034, 0.024], color: '#56709b' }, 'startowy-plytka': { stack: [0.0395, 0.0315], color: '#d8483f', plate: true }, minimalistyczny: { stack: [0.009, 0.009], color: '#8a6f4d' }, zuzyty: { stack: [0.026, 0.017], color: '#8b8d88' }, terenowy: { stack: [0.031, 0.025], color: '#6c7d4a' },
  'novablast-5': { stack: [0.0415, 0.0335], color: '#4f86c6' }, 'novablast-6': { stack: [0.0415, 0.0335], color: '#e0703a' },
};
export function run(id: string, o: Partial<Gait> = {}, shoe: string | null = 'treningowy', view = 0, more: Prop[] = []): Motion {
  const b = shoe ? SHOES_3D[shoe]! : null, g: Gait = { ...GOOD, ...(b ? { stack: b.stack } : {}), ...o }, s = stride(g); const props: Prop[] = [{ kind: 'bieznia', slope: g.slope, camber: g.camber }, ...more]; if (b) props.push({ kind: 'buty', ...b });
  return { id, dur: s.period, pose: (k) => s.pose(k), phase: (k, side) => s.phase(k, side), lift: 0.14, belt: g.speed, props, view: RUN_VIEWS[view]!.view, views: RUN_VIEWS };
}
const RED = '#c2362b', OK = '#0f766e', HIP = { on: [-0.175, 0.86, 0.07] as [number, number, number] };
/** Kolce biodrowe z przodu i z tyłu oraz ich odpowiedniki po lewej: linia pokazuje, czy miednica jest równo. */
const pelvisLine = (color: string, back = true): Prop => ({ kind: 'laczy', a: { on: back ? [-0.09, 0.93, -0.02] : [-0.118, 0.905, 0.17] }, b: { on: back ? [0.09, 0.93, -0.02] : [0.118, 0.905, 0.17] }, more: 0.14, color });
interface Pair { bad: Partial<Gait>; good?: Partial<Gait>; view: number; badShow?: Prop[]; goodShow?: Prop[]; shoe?: [string, string]; badName?: string; goodName?: string; also?: { name: string; gait: Partial<Gait> }; hold?: 'R' | 'both' }
/** Jak wygląda błąd i jak wygląda poprawiony krok. Różnice są lekko przerysowane, żeby było je widać. */
export const FAULT_PAIRS: Record<string, Pair> = {
  nadkrok: { view: 0, bad: { ahead: 0.35, land: 24, knee: 6, tempo: 152, bounce: 0.085, lean: 2 }, good: { ahead: 0.17, land: 6, knee: 18, tempo: 174 }, badShow: [{ kind: 'pion', at: HIP, color: RED }, { kind: 'slad', side: 'R', color: RED }], goodShow: [{ kind: 'pion', at: HIP }, { kind: 'slad', side: 'R' }] },
  'rzadki-krok': { view: 0, bad: { tempo: 142, ahead: 0.3, land: 18, knee: 10, bounce: 0.125, heel: 102 }, good: { tempo: 172, bounce: 0.065 }, badShow: [{ kind: 'slad', side: 'R', color: RED }], goodShow: [{ kind: 'slad', side: 'R' }] },
  'opadajaca-miednica': { hold: 'R', view: 1, bad: { drop: 15, inward: 12, width: 0.005, side: 'R' }, good: { drop: 3, inward: 1, width: 0.045 }, badShow: [pelvisLine(RED)], goodShow: [pelvisLine(OK)] },
  'krok-po-linii': { hold: 'both', view: 1, bad: { width: -0.02, drop: 7, inward: 6 }, good: { width: 0.055, drop: 3 }, badShow: [{ kind: 'tor', x: 0, color: RED }], goodShow: [{ kind: 'tor', x: 0.022 }, { kind: 'tor', x: -0.022 }] },
  'glosne-ladowanie': { view: 0, bad: { flat: 0.05, land: 22, ahead: 0.28, knee: 5, bounce: 0.095, tempo: 156 }, good: { flat: 0.2, land: 5, knee: 20, bounce: 0.06 }, badShow: [{ kind: 'fala', side: 'R' }, { kind: 'fala', side: 'L' }] },
  pochylenie: { view: 0, bad: { fold: 34, lean: 0 }, good: { lean: 7 }, badName: 'Zgięcie w pasie', also: { name: 'Odchylenie', gait: { lean: -8, ahead: 0.27, land: 18 } } },
  'za-szybko': { view: 0, bad: { speed: 4.1, tempo: 182, ahead: 0.26, heel: 112, arms: 1.35 }, good: { speed: 2.5, tempo: 168 }, badName: 'Za szybko', goodName: 'Spokojnie' },
  zbiegi: { view: 0, bad: { slope: 7, ahead: 0.36, land: 22, knee: 6, lean: -7, tempo: 154 }, good: { slope: 7, ahead: 0.18, land: 4, knee: 20, lean: 4, tempo: 180 }, badShow: [{ kind: 'pion', at: HIP, color: RED }, { kind: 'slad', side: 'R', color: RED }], goodShow: [{ kind: 'pion', at: HIP }, { kind: 'slad', side: 'R' }] },
  'pochyle-pobocze': { hold: 'both', view: 1, bad: { camber: -7, drop: 7 }, good: { camber: 0 }, badName: 'Pochyłe pobocze', goodName: 'Płaska droga', badShow: [pelvisLine(RED)], goodShow: [pelvisLine(OK)] },
  'zmiana-butow': { view: 3, bad: { land: -4, ahead: 0.16 }, good: {}, shoe: ['minimalistyczny', 'treningowy'], badName: 'Nagle cienki but', goodName: 'But, do którego nogi przywykły' },
  przodostopie: { view: 3, bad: { land: -17, ahead: 0.14, heelUp: true, knee: 24 }, good: { land: 4, ahead: 0.18 }, badName: 'Na siłę na palcach', goodName: 'Pięta dotyka ziemi' },
};
/** Miednica i tor stopy najlepiej widać w środku podporu, więc tam film prawie staje. */
const lingerIn = (m: Motion, side: 'R' | 'both'): Motion => { const near = (k: number, s: 'L' | 'R') => { const f = m.phase!(k, s); return f.stance ? Math.max(0, 1 - Math.abs(f.k - 0.5) / 0.22) : 0; }; return { ...m, linger: (k) => 1 + 7 * Math.max(near(k, 'R'), side === 'both' ? near(k, 'L') : 0) }; };
export function faultRuns(id: string): { name: string; bad: boolean; move: Motion }[] {
  const p = FAULT_PAIRS[id]; if (!p) return []; return [{ name: p.badName ?? 'Błąd', bad: true, move: run(`${id}:zle`, p.bad, p.shoe?.[0] ?? 'treningowy', p.view, p.badShow) }, ...(p.also ? [{ name: p.also.name, bad: true, move: run(`${id}:tez`, p.also.gait, 'treningowy', p.view) }] : []), { name: p.goodName ?? 'Dobrze', bad: false, move: run(`${id}:dobrze`, p.good ?? {}, p.shoe?.[1] ?? 'treningowy', p.view, p.goodShow) }].map((x) => (p.hold ? { ...x, move: lingerIn(x.move, p.hold) } : x));
}
/** Bieg w danym dystansie: różni się prędkością, rytmem i wysokością kroku, a nie „stylem”. Wartości orientacyjne dla amatora. */
export const DISTANCE_GAIT: Record<string, Partial<Gait>> = {
  spokojny: { speed: 2.5, tempo: 166 }, dlugi: { speed: 2.6, tempo: 168 }, interwaly: { speed: 5, tempo: 192, heel: 122, arms: 1.6, land: 0, ahead: 0.2, bounce: 0.075, lean: 8 }, '5km': { speed: 3.6, tempo: 178, heel: 106, arms: 1.2 }, '10km': { speed: 3.3, tempo: 176, heel: 102, arms: 1.1 }, polmaraton: { speed: 3, tempo: 172 }, maraton: { speed: 2.8, tempo: 170, bounce: 0.06 }, gory: { speed: 1.9, tempo: 168, slope: -7, lean: 12, ahead: 0.16, land: -2, knee: 30, heel: 92 },
};
/** W cienkim bucie krok jest krótszy, a stopa ląduje bardziej płasko; w grubym łatwiej lądować na pięcie. */
export const SHOE_GAIT: Record<string, Partial<Gait>> = { minimalistyczny: { land: 0, ahead: 0.16, tempo: 178, knee: 20 }, 'startowy-plytka': { speed: 3.6, tempo: 180, heel: 106 }, terenowy: { slope: -4, speed: 2.4 } };
