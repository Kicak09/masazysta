import type { Hold } from '../data/kosci';
import type { Muscle } from '../types';
import { nth, pathTo } from './szukaj';

/** Dokąd idzie palec: guzek kości, punkt pracy albo miejsce w milimetrach atlasu (strona prawa). `rog` to zakręt drogi „dwa w górę, dwa w bok”. */
export type Where = { k: 'kosc'; id: string } | { k: 'punkt'; id: string } | { k: 'mm'; at: [number, number, number] } | { k: 'rog'; first: 'pion' | 'poziom' };
export interface Leg { to: Where; n?: number }                 // n: szerokości palca na tym odcinku
/** `turn`: miejsca leżą po obu stronach ciała, więc kamera obraca się za palcem. */
export interface Route { from: Where | null; legs: Leg[]; line?: [string, string]; turn?: true; hold?: Hold; grab?: true; own?: true }   // own: szukasz na sobie, więc dłoń jest przejrzysta i bez przedramienia obcej osoby; grab: na końcu chwyt między kciuk a palce, a nie jeden palec

const WORDS: [RegExp, number][] = [
  [/niecałe dwie szerokości dłoni/, 8.5], [/dwóch szerokości dłoni/, 9], [/niecałe dwa palce/, 1.6], [/półtorej szerokości dłoni/, 6.75], [/dwie szerokości dłoni/, 9], [/ponad szerokość dłoni/, 5], [/szerokość dłoni/, 4.5],
  [/trzy do czterech palców|trzech do czterech palców|[Tt]rzy, cztery palce/, 3.5], [/dwóch, trzech palców|dwa, trzy palce/, 2.5], [/jeden, dwa palce/, 1.5], [/półtora palca/, 1.5], [/pięciu palców|pięć palców/, 5], [/cztery palce|czterech palców/, 4], [/trzy palce|trzech palców/, 3], [/dwa palce|dwóch palców/, 2], [/jeden palec|o palec|(?<= )palec(?= (w |poni|wy|ni|do |nad ))/, 1], [/(?<=i )dwa(?= (w|skośnie))/, 2],
];
const DIR = /^[^,.;]{0,24}?(?:(w górę|w dół|niżej|wyżej|poniżej|powyżej|pod |nad )|(w bok|na zewnątrz|do środka|w stronę kręgosłupa|bliżej szyi|od linii|od środka|dalej w stronę))/;
/** Odległości zapisane w tekście, po kolei, z kierunkiem. */
export function measures(t: string): { n: number; dir: 'pion' | 'poziom' | null }[] {
  const out: { i: number; n: number; dir: 'pion' | 'poziom' | null }[] = []; let s = t;
  for (const [r, n] of WORDS) { for (;;) { const m = r.exec(s); if (!m) break; const rest = t.slice(m.index + m[0].length); out.push({ i: m.index, n, dir: dirOf(rest) }); s = s.slice(0, m.index) + '#'.repeat(m[0].length) + s.slice(m.index + m[0].length); } }
  return out.sort((a, b) => a.i - b.i).map(({ n, dir }) => ({ n, dir }));
}
const dirOf = (s: string): 'pion' | 'poziom' | null => { const m = DIR.exec(s); return m ? (m[1] ? 'pion' : 'poziom') : null; };
const same = (a: Where | null, b: Where) => !!a && JSON.stringify(a) === JSON.stringify(b);
/** Dla każdego kroku szukania: skąd i dokąd przesuwa się palec. Ostatni krok zawsze kończy się na wybranym punkcie. */
export function routes(m: Muscle, point: string): Route[] {
  const find = pathTo(m, point), raw = m.find.filter((f) => !f.pt || f.pt.includes(m.points.findIndex((p) => p.id === point))), goal: Where = { k: 'punkt', id: point }; let cur: Where | null = null, bones: string[] = [];
  return find.map((f, i) => {
    if (f.z) cur = { k: 'kosc', id: f.z };
    const from: Where | null = cur ?? (f.od ? { k: 'mm', at: f.od } : null), legs: Leg[] = [], ms = measures(f.t); const say = nth(raw[i]!.t); const to: Where[] = [];
    if (f.on) { to.push({ k: 'kosc', id: f.on }); bones = [...bones, f.on]; } for (const x of f.to ?? []) to.push(x === 'cel' ? goal : { k: 'mm', at: x });
    if (say !== null && m.points[say]) to.push({ k: 'punkt', id: m.points[say]!.id });
    else if (!f.on && !f.to) { const next = raw.slice(i + 1).map((x) => nth(x.t)).find((x) => x !== null); to.push(next === undefined || next === null ? goal : { k: 'punkt', id: m.points[next]!.id }); }
    if (i === find.length - 1 && !to.some((x) => same(x, goal))) to.push(goal);
    for (const w of to) {
      if (same(cur, w)) continue; const last = w === to[to.length - 1]; const own = last || to.length === 1 ? ms : [];
      if (cur && own.length === 2 && own[0]!.dir && own[1]!.dir && own[0]!.dir !== own[1]!.dir) legs.push({ to: { k: 'rog', first: own[0]!.dir }, n: own[0]!.n }, { to: w, n: own[1]!.n }); else legs.push({ to: w, ...(cur && own.length === 1 ? { n: own[0]!.n } : {}) }); cur = w;
    }
    const [a, b] = bones.slice(-2); return { from, legs, ...(a && b && /połowie drogi|linią|do środka rzepki|jednej trzeciej tej drogi/.test(f.t) ? { line: [a, b] as [string, string] } : {}) };
  });
}
/** Kroki do pokazania: zdania, przy których palec już nigdzie nie jedzie, dołączają do poprzedniego obrazu. */
export function scenes(m: Muscle, point: string): { t: string[]; route: Route }[] {
  const f = pathTo(m, point), r = routes(m, point), out: { t: string[]; route: Route }[] = []; f.forEach((x, i) => { const last = out[out.length - 1]; const grab = /[Cc]hwyć/.test(x.t) ? { grab: true as const } : {}; if (!r[i]!.legs.length && last) { last.t.push(x.t); last.route = { ...last.route, ...grab }; } else out.push({ t: [x.t], route: { ...r[i]!, ...grab } }); }); return out;
}
/** Cała droga naraz, bez dzielenia na kroki: do szukania na sobie. */
export function wholeRoute(m: Muscle, point: string): Route { const l = scenes(m, point).map((s) => s.route), line = l.find((r) => r.line)?.line; return { from: l[0]?.from ?? null, legs: l.flatMap((r) => r.legs), ...(line ? { line } : {}) }; }
