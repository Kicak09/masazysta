import { describe, expect, it } from 'vitest';
import { race, RACES } from '../src/data/powrot';
const R = (km: number) => RACES.find((r) => r.km === km)!;
describe('start z datą', () => {
  it('zdąży, kto ma dość tygodni', () => { expect(race(7 * 20, R(21), 8).v).toBe('tak'); expect(race(7 * 3, R(10), 9).v).toBe('tak'); });
  it('za krótko na półmaraton: podpowiada krótszy dystans', () => { const x = race(7 * 5, R(21), 9); expect(x.v).toBe('skroc'); expect(x.instead!.km).toBe(10); });
  it('odradza start, gdy powrót zje cały czas', () => { expect(race(7 * 3, R(10), 5, 5).v).toBe('nie'); });
  it('nigdy nie obiecuje biegu dłuższego, niż pozwala plan 10%', () => { for (const w of [1, 4, 8, 16]) { const x = race(7 * w, R(42), 10); expect(x.km).toBeLessThanOrEqual(10 * 1.1 ** w + 0.5); } });
});
