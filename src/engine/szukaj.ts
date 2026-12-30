import type { Muscle } from '../types';
const NO: [RegExp, number][] = [[/pierwsz(y|ego)/, 0], [/\b[Dd]rugi(ego)?\b/, 1], [/\b[Tt]rzeci(ego)?\b/, 2]];
/** Droga palców tylko do tego punktu. Opisy dalszych punktów odpadają, wcześniejsze zostają, bo prowadzą po kolei. */
export function pathTo(m: Muscle, point: string): Muscle['find'] {
  const i = m.points.findIndex((p) => p.id === point); if (m.points.length < 2) return m.find;
  const out = m.find.filter((f) => { if (!/[Pp]unkt/.test(f.t)) return true; const n = NO.filter(([r]) => r.test(f.t)).map(([, k]) => k); return !n.length || Math.min(...n) <= i; });
  return out.length ? out : m.find;
}
