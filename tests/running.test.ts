import { describe, expect, it } from 'vitest';
import { CONDITIONS } from '../src/data';
import { PLACE } from '../src/data/places';
import { RUN_BASICS, RUN_DISTANCES, RUN_FAULTS, RUN_TRUTH, SHOE_COMPARE, SHOE_SWITCH, SHOE_TYPES, SHOES } from '../src/data/running';

const cond = new Set(CONDITIONS.map((c) => c.id)), types = new Set(SHOE_TYPES.map((t) => t.id));
const texts = (o: unknown): string[] => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(texts) : o && typeof o === 'object' ? Object.values(o).flatMap(texts) : []);

describe('bieganie i buty', () => {
  it('dział nie jest pusty', () => { for (const l of [RUN_TRUTH, RUN_BASICS, RUN_FAULTS, RUN_DISTANCES, SHOE_TYPES, SHOES, SHOE_SWITCH, SHOE_COMPARE]) expect(l.length).toBeGreaterThan(1); });
  it.each(RUN_FAULTS.map((f) => [f.id, f] as const))('błąd %s', (_, f) => {
    expect(f.loads.filter((x) => !(x in PLACE))).toEqual([]); expect(f.conditions.filter((x) => !cond.has(x))).toEqual([]); expect(f.loads.length).toBeGreaterThan(0);
    for (const k of ['name', 'see', 'why', 'cue', 'trade', 'evNote'] as const) expect(f[k].length, k).toBeGreaterThan(5); expect(f.fix.length).toBeGreaterThan(0);
  });
  it.each(SHOE_TYPES.map((t) => [t.id, t] as const))('rodzaj buta %s', (_, t) => { expect(t.loads.filter((x) => !(x in PLACE))).toEqual([]); expect(t.good.length * t.care.length * t.how.length).toBeGreaterThan(0); });
  it.each(SHOES.map((s) => [s.id, s] as const))('but %s', (_, s) => { expect(types.has(s.type), s.type).toBe(true); expect(s.facts.length).toBeGreaterThan(0); });
  it('oba buty, w których biegają, są opisane', () => { const n = SHOES.map((s) => s.name).join(); expect(n).toMatch(/Novablast 5/); expect(n).toMatch(/Novablast 6/); });
  it('teksty nie zawierają śmieci', () => { for (const t of texts([RUN_TRUTH, RUN_BASICS, RUN_FAULTS, RUN_DISTANCES, SHOE_TYPES, SHOES, SHOE_SWITCH, SHOE_COMPARE])) { expect(t.trim(), t).toBe(t); expect(t).not.toMatch(/undefined|TODO|\[U\]|\[INF\]|—/); } });
});
