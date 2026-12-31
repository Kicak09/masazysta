import type { Muscle } from '../types';
export type Find = Muscle['find'][number];
/** Droga palców tylko do tego punktu: kroki opisane `pt` należą do wybranych punktów, reszta jest wspólna.
 *  Gdy krok mówi „punkt drugi”, a pierwszego na tej drodze nie ma, numer tylko by mylił, więc znika. */
export function pathTo(m: Muscle, point: string): Find[] {
  const i = m.points.findIndex((p) => p.id === point); const out = m.find.filter((f) => !f.pt || f.pt.includes(i)); const said = new Set(out.flatMap((f) => { const n = nth(f.t); return n === null ? [] : [n]; }));
  return said.size > 1 ? out : out.map((f) => ({ ...f, t: plain(f.t) }));
}
/** Numer punktu, o którym mówi krok: 0, 1, 2 albo null. */
export const nth = (t: string): number | null => (!/[Pp]unkt/.test(t) ? null : /[Pp]ierwsz(y|ego|ym)/.test(t) ? 0 : /\b[Dd]rugi(ego|m)?\b/.test(t) ? 1 : /\b[Tt]rzeci(ego|m)?\b/.test(t) ? 2 : null);
const up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const plain = (t: string): string => t
  .replace(/^Punkt (?:pierwszy|drugi|trzeci)(?: \([^)]*\))?: (.)/, (_, c: string) => up(c))
  .replace(/Punkt (?:pierwszy|drugi|trzeci)/g, 'Szukany punkt').replace(/(?:Pierwszy|Drugi|Trzeci) punkt/g, 'Szukany punkt').replace(/punkt (?:pierwszy|drugi|trzeci)/g, 'szukany punkt').replace(/(?:pierwszy|drugi|trzeci) punkt/g, 'szukany punkt');
