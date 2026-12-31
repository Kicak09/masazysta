import { describe, expect, it } from 'vitest';
import { CONDITIONS, POINT_MUSCLE } from '../src/data';
import { EMOTIONS } from '../src/data/emotions';
import { GEAR } from '../src/data/gear';
import { search } from '../src/data/szukaj';
import { total } from '../src/data/routines';
import { CALF, hasCalf, planRoutine } from '../src/engine/prowadz';
import { decide, newCase } from '../src/engine/triage';
import { clipOf } from '../src/motion/clips';
import { mirror } from '../src/motion/mirror';
import { solve } from '../src/motion/rig';
import { GEAR_SHOWN, gearClips } from '../src/motion/sprzet';

const withHands = CONDITIONS.filter((c) => c.massage !== 'nie' && c.hands.some((p) => !POINT_MUSCLE[p]?.look)).map((c) => ({ c, pts: [...new Set(c.hands)].filter((p) => !POINT_MUSCLE[p]?.look) }));
describe('plan, który prowadzi sam', () => {
  it.each(withHands.map((x) => [x.c.id, x] as const))('%s: krótki, z ułożeniem, siłą i ostrzeżeniem', (_, { c, pts }) => {
    for (const solo of [false, true]) {
      const r = planRoutine(c, pts, solo, () => true); expect(r.steps.length).toBeGreaterThan(0); expect(total(r), 'nie dłużej niż 20 minut').toBeLessThan(20 * 60);
      const hands = r.steps.filter((s) => s.point); expect(hands.length).toBeGreaterThan(0); expect(hands[0]!.set, 'pierwszy krok mówi, jak się ułożyć').toBeTruthy(); expect(new Set(hands.map((s) => s.point)).size, 'każde miejsce raz').toBe(hands.length);
      for (const s of r.steps) { expect(s.sec, s.name).toBeGreaterThan(5); expect(s.sec, s.name).toBeLessThanOrEqual(120); expect(s.t.length, `${s.name}: ${s.t}`).toBeLessThan(330); if (s.move) expect(clipOf(s.move), s.move).toBeTruthy(); }
      if (!solo) for (const s of hands) expect(s.warn, s.name).toBeTruthy();
      expect(hasCalf(r)).toBe(hands.some((s) => CALF.has(POINT_MUSCLE[s.point!]!.id)));
    }
  });
});
describe('sprzęt w użyciu', () => {
  it.each(GEAR_SHOWN)('%s: ruch działa po obu stronach', (id) => {
    if (id !== 'pas') expect(GEAR.some((g) => g.id === id)).toBe(true); const l = gearClips(id); expect(l.length).toBeGreaterThan(0);
    for (const { move } of l) for (const m of [move, mirror(move)]) for (const k of [0, 0.3, 0.7]) { const s = solve(m.pose(k)); for (const p of s.p) for (const x of p) expect(Number.isFinite(x)).toBe(true); }
  });
  it('strzałka i narzędzie zmieniają stronę razem z ciałem', () => { const m = mirror(gearClips('pas')[0]!.move).props!.find((p) => p.kind === 'strzala'); expect(m && m.kind === 'strzala' && m.at.on[0]).toBeGreaterThan(0); const t = gearClips('pistolet')[0]!.move.props!.find((p) => p.kind === 'narzedzie')!, w = mirror(gearClips('pistolet')[0]!.move).props!.find((p) => p.kind === 'narzedzie')!; if (t.kind === 'narzedzie' && w.kind === 'narzedzie') expect(w.at(0.3)[0]).toBeCloseTo(-t.at(0.3)[0]); });
});
describe('emocje', () => {
  it('długi ruch jedzie w miejscu, o którym mówi krok, i omija pachwinę', () => { let n = 0; for (const e of EMOTIONS) for (const s of e.steps) { if (!s.via) continue; n++; expect(s.motion).toBe('wzdluz'); expect(s.via.length).toBeGreaterThan(2); for (const [x, , z] of s.via) { expect(x, `${e.id}: strona prawa`).toBeLessThan(0); if (z > 620 && z < 900) expect(Math.abs(x), `${e.id}: z dala od pachwiny`).toBeGreaterThan(110); } } expect(n).toBeGreaterThan(8); });
});
describe('pewność i wyszukiwarka', () => {
  it('trzy kropki tylko z dowodem: typowy objaw albo test, który odtworzył ból', () => { for (const c of CONDITIONS) { const place = Object.entries(c.places).sort((a, b) => b[1] - a[1])[0]?.[0]; if (!place) continue; const v = decide(newCase({ places: [place], sport: c.sports?.[0] ?? null, onset: c.onset ?? null, moves: c.moves ?? [], when: c.when ?? [], signs: [] })); if (v.top) expect(v.fit, c.id).not.toBe('mocno'); } });
  it('„lęk” to lęk, a nie „lekkie”', () => { const l = search('lęk'); expect(l[0]!.id).toBe('lek'); expect(l.every((x) => !/lekki/i.test(x.title))).toBe(true); });
  it('mówi wprost, gdy pokazuje tylko najbliższe', () => { expect(search('ból łydki xyz')[0]!.near).toBe(true); expect(search('łydka')[0]!.near).toBeUndefined(); });
});
