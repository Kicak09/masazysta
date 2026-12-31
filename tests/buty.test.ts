import { describe, expect, it } from 'vitest';
import { chance, compare, verdicts, type MyShoe, type Run } from '../src/engine/buty';
import { clean, EMPTY, pending, reduce } from '../src/state';
const A: MyShoe = { id: 'a', name: 'Para A', model: null }, B: MyShoe = { id: 'b', name: 'Para B', model: null }; let n = 0;
const runs = (shoe: string, pains: number[], km = 8, kind: Run['kind'] = 'spokojny'): Run[] => pains.map((pain) => ({ id: `r${n++}`, at: '2026-12-01T10:00:00Z', shoe, km, kind, pain, places: [] }));
describe('porównanie butów', () => {
  it('nie wyciąga wniosków z kilku biegów', () => expect(compare([...runs('a', [0, 0]), ...runs('b', [5, 5, 5])], A, B).sure).toBe('malo'));
  it('wyraźną różnicę nazywa i wskazuje właściwą parę', () => { const c = compare([...runs('a', [0, 0, 1, 0, 0, 0]), ...runs('b', [4, 3, 5, 3, 4, 2])], A, B); expect(c.sure).toBe('tak'); expect(c.title).toContain('Para B'); });
  it('małą różnicę zostawia jako przypadek', () => expect(compare([...runs('a', [0, 3, 0, 0, 0, 0]), ...runs('b', [0, 3, 2, 0, 0, 0])], A, B).sure).toBe('nie'));
  it('ostrzega, gdy w parach biega się co innego', () => expect(compare([...runs('a', [0, 0, 0, 0, 0, 0], 5), ...runs('b', [4, 3, 5, 3, 4, 2], 15, 'dlugi')], A, B).text).toContain('winny może być trening'));
  it('kolano i biodro dostają osobny werdykt, a miejsca bez bólu znikają', () => { const at = (r: Run[], place: string) => r.map((x) => (x.pain >= 2 ? { ...x, places: [place, 'biodro-bok'], spots: { [place]: x.pain, 'biodro-bok': 1 } } : x)); const v = verdicts([...runs('a', [0, 0, 1, 0, 0, 0]), ...at(runs('b', [4, 3, 5, 3, 4, 2]), 'rzepka')], A, B); expect(v.map((x) => [x.part, x.sure, x.worse])).toEqual([['Kolano', 'tak', 'Para B']]); });
  it('test Fishera zgadza się ze znanym wynikiem', () => { expect(chance(3, 4, 1, 4)).toBeCloseTo(0.4857, 3); expect(chance(8, 10, 1, 6)).toBeCloseTo(0.035, 3); });
});
describe('zapis', () => {
  it('uszkodzone dane nie zatrzymują apki', () => { for (const x of [null, 5, 'x', [], { log: 'x', runs: [{}], shoes: [1], draft: { k: {} } }, { log: [{ id: 1 }, { id: 'a', at: 'zle', title: 'x' }] }]) { const s = clean(x); expect(s.log).toEqual([]); expect(s.runs).toEqual([]); expect(s.draft).toBeNull(); } });
  it('pyta następnego dnia tylko raz', () => { const e = { id: 'e', at: '2026-12-01T18:00:00Z', kind: 'bol' as const, ref: '', title: 'x', side: null, before: 6, after: 3, next: null, note: '' }; const s = reduce(EMPTY, { t: 'log', e }), t = Date.parse('2026-12-02T08:00:00Z'); expect(pending(s, Date.parse('2026-12-01T19:00:00Z'))).toBeNull(); expect(pending(s, t)?.id).toBe('e'); expect(pending(reduce(s, { t: 'next', id: 'e', next: 2 }), t)).toBeNull(); });
  it('usunięcie dziennika zostawia buty i sprzęt', () => { const s = reduce(reduce(reduce(EMPTY, { t: 'gear', id: 'pilka' }), { t: 'shoe', shoe: A }), { t: 'wipe' }); expect(s.gear).toEqual(['pilka']); expect(s.shoes.length).toBe(1); });
  it('przebieg startowy zostaje, a zmiana pary nie przestawia listy', () => { const s = [A, B, { ...A, km0: 320 }].reduce((q, shoe) => reduce(q, { t: 'shoe', shoe }), EMPTY); expect(s.shoes.map((x) => x.id)).toEqual(['a', 'b']); expect(clean(JSON.parse(JSON.stringify(s))).shoes[0]!.km0).toBe(320); });
  it('usunięcie pary usuwa jej biegi', () => { const s = reduce(reduce(reduce(EMPTY, { t: 'shoe', shoe: A }), { t: 'run', run: runs('a', [1])[0]! }), { t: 'unshoe', id: 'a' }); expect(s.runs).toEqual([]); });
});
