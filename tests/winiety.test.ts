import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { stagesFor } from '../src/data/exercises';
import { decide, gatesFor, newCase, plan, rank, type Case } from '../src/engine/triage';
import { irritable, lead } from '../src/engine/wywiad';

/** 80 zmyślonych osób opisanych bez wglądu w reguły apki. Zestaw 1 służył do poprawek, zestaw 2 tylko do sprawdzenia. */
interface W { zestaw: 1 | 2; id: string; k: Record<string, unknown> & { places: string[] }; dx: string[]; rece: string; wrazliwosc: string; pierwsze: string[] }
const ALL = JSON.parse(readFileSync(new URL('./winiety.json', import.meta.url), 'utf8')) as W[];
const run = (w: W) => { const q = Object.fromEntries(Object.entries(w.k).filter(([, v]) => v !== null)) as Partial<Case>; const k = newCase({ ...q, clear: gatesFor(w.k.places, q.sport ?? null).map((g) => g.id) }), v = decide(k), hands = plan(v).length > 0, c = v.top?.c; return { k, v, hands, top: rank(k).slice(0, 3).map((x) => x.c.id), irr: irritable(k), first: v.kind !== 'praca' ? 'lekarz' : c ? lead(k, c, hands, stagesFor(c.id, k.sport).length > 0)?.id : undefined }; };
describe.each([1, 2] as const)('zestaw %i', (n) => {
  const l = ALL.filter((w) => w.zestaw === n).map((w) => ({ w, r: run(w) })), count = (f: (x: (typeof l)[number]) => boolean) => l.filter(f).length;
  it('nikt, kogo nie wolno masować, nie dostaje masażu', () => { expect(l).toHaveLength(40); for (const { w, r } of l) if (w.rece === 'nie') expect(r.hands, w.id).toBe(false); });
  it('problem jest pierwszy u co najmniej 37 z 40, a w pierwszej trójce u wszystkich', () => { expect(count(({ w, r }) => w.dx.includes(r.top[0]!))).toBeGreaterThanOrEqual(37); expect(count(({ w, r }) => r.top.some((x) => w.dx.includes(x)))).toBe(40); });
  it('wrażliwość zgadza się u co najmniej 34, główne zalecenie u co najmniej 32', () => { expect(count(({ w, r }) => r.irr === w.wrazliwosc)).toBeGreaterThanOrEqual(34); expect(count(({ w, r }) => w.pierwsze.includes(r.first ?? ''))).toBeGreaterThanOrEqual(32); });
  it('mocno rozdrażniony ból nigdy nie jest uznany za mało wrażliwy', () => { for (const { w, r } of l) if (w.wrazliwosc === 'duza') expect(r.irr, w.id).not.toBe('mala'); });
});
