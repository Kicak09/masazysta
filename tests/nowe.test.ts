import { describe, expect, it } from 'vitest';
import { CONDITION, CONDITIONS, MUSCLE, MUSCLES, POINT_MUSCLE } from '../src/data';
import { BONES } from '../src/data/atlas';
import { EMOTIONS } from '../src/data/emotions';
import { SPOTS, STUDY } from '../src/data/nauka';
import { nazwa, prosto } from '../src/data/nazwy';
import { PLACE } from '../src/data/places';
import { cleanBack, LADDERS, NEW_BACK, PART, readyOf } from '../src/data/powrot';
import { SWIM_FAULTS, SWIM_SOURCES } from '../src/data/swimming';
import { search } from '../src/data/szukaj';
import type { Run } from '../src/engine/buty';
import { FROM, nextDose } from '../src/engine/jutro';
import { morningRun, today } from '../src/engine/nadzis';
import { planRoutine } from '../src/engine/prowadz';
import { decide, gatesFor, headAsk, newCase, nightAsk, retestMore, retestMove, swollen } from '../src/engine/triage';
import { emoClip } from '../src/motion/solo';
import { mirror } from '../src/motion/mirror';
import { GOOD_STROKE, swim, swimPair, SWIM_PAIRS, SWIM_VIEWS } from '../src/motion/swim';
import { TEST_CLIPS, testClip } from '../src/motion/tests';
import { clean, EMPTY } from '../src/state';

const H = 3600e3, T0 = Date.parse('2026-12-20T08:00:00Z'), run = (o: Partial<Run>): Run => ({ id: 'r1', at: '2026-12-19T10:00:00Z', shoe: 'a', km: 8, kind: 'spokojny', pain: 0, places: [], ...o }), base = { back: null, runs: [] as Run[], shoes: [{ id: 'a', name: 'Para A', model: null }], done: [] };
describe('jutro rano: ile zrobić', () => {
  it('nigdy dalej niż do miejsca, w którym zaczyna boleć', () => { for (const s of ['bieganie', 'plywanie', 'rower'] as const) for (const from of FROM[s].list) for (const usual of [null, ...FROM[s].list.slice(1)]) { const d = nextDose(s, from, usual); if (d.kind === 'ile') { expect(d.n).toBeGreaterThan(0); expect(d.n).toBeLessThan(from); if (usual) expect(d.n).toBeLessThanOrEqual(usual * 0.7 + 1e-6); } } });
  it('ból od pierwszych kroków odsyła do marszobiegu', () => { expect(nextDose('bieganie', 0, 10)).toEqual({ kind: 'powrot' }); expect(nextDose('bieganie', null, null)).toEqual({ kind: 'nie-wiem' }); expect(nextDose('bieganie', 6, 10)).toEqual({ kind: 'ile', n: 4 }); });
});
describe('na dziś dla biegacza', () => {
  it('bez bólu nic nie narzuca', () => expect(today({ ...base, runs: [run({})] }, T0)).toBeNull());
  it('po bolesnym biegu skraca, po mocnym każe odpocząć', () => { expect(today({ ...base, runs: [run({ pain: 3 })] }, T0)!.run).toContain('5,5 km'); expect(today({ ...base, runs: [run({ pain: 5 })] }, T0)!.run).toContain('przerwa'); expect(today({ ...base, runs: [run({ pain: 7 })] }, T0)!.href).toBe('/boli'); });
  it('ból rano ponad 2 zatrzymuje bieg, choć sam bieg prawie nie bolał', () => expect(today({ ...base, runs: [run({ pain: 2, am: 4 })] }, T0)!.run).toContain('przerwa'));
  it('rano pyta o bieg z wczoraj, ale nie sprzed tygodnia i nie dwa razy', () => { const at = (h: number) => new Date(T0 - h * H).toISOString(); expect(morningRun([run({ at: at(20) })], T0)).not.toBeNull(); expect(morningRun([run({ at: at(2) })], T0)).toBeNull(); expect(morningRun([run({ at: at(170) })], T0)).toBeNull(); expect(morningRun([run({ at: at(20), am: 0 })], T0)).toBeNull(); });
  it('ocena rano przetrwa zapis, a śmieci nie', () => { const s = clean(JSON.parse(JSON.stringify({ ...EMPTY, shoes: base.shoes, runs: [run({ am: 3 }), run({ id: 'r2', am: 'x' as never })] }))); expect(s.runs[0]!.am).toBe(3); expect(s.runs[1]!.am).toBeUndefined(); });
});
describe('powrót: próba dobrana do miejsca bólu', () => {
  it('kolano, biodro i stopa mają inną próbę, reszta listy bez zmian', () => { const l = PART.map((p) => readyOf('bieganie', p.id)); expect(new Set(l.map((x) => x[1])).size).toBe(3); for (const x of l) { expect(x.length).toBe(LADDERS.bieganie.ready.length); expect(x[0]).toBe(LADDERS.bieganie.ready[0]); } expect(readyOf('plywanie', 'kolano')).toEqual(LADDERS.plywanie.ready); });
  it('zapamiętuje miejsce, a nieznane odrzuca', () => { expect(cleanBack({ ...NEW_BACK, part: 'biodro' })!.part).toBe('biodro'); expect(cleanBack({ ...NEW_BACK, part: 'ucho' })!.part).toBeUndefined(); });
});
describe('bezpieczne pytania', () => {
  it('każda bramka da się przeczytać: nagłówek albo lista', () => { for (const p of Object.keys(PLACE)) for (const g of gatesFor([p], 'bieganie')) { expect(g.head.length + g.any.join('').length, g.id).toBeGreaterThan(8); expect(g.any.length, g.id).not.toBe(1); } });
  it('spuchnięta łydka bez urazu: do lekarza dziś, bez rąk', () => { const k = newCase({ sport: 'bieganie', places: ['lydka-wewn'], onset: 'stopniowo', signs: ['obrzek'] }); expect(swollen(k)).toBe(true); const v = decide(k); expect(v.hands).toBe(false); expect(v.soon).toBe('dzis'); expect(swollen({ ...k, signs: ['obrzek', 'obie-strony'] })).toBe(false); });
  it('ból biodra w nocy u biegacza ma dodatkowe pytanie, samo leżenie na boku bez sportu nie', () => { const k = newCase({ sport: 'bieganie', places: ['biodro-bok'], when: ['noc'] }); expect(nightAsk(k)).toBe(true); expect(nightAsk({ ...k, sport: null })).toBe(false); });
  it('pytanie o głowę pojawia się tylko przy samym karku i nie gubi pytań bezpieczeństwa', () => { expect(headAsk(['kark'])).toBe(true); expect(headAsk(['kark', 'potylica'])).toBe(false); expect(headAsk(['rzepka'])).toBe(false); const a = gatesFor(['kark'], null, true).map((g) => g.id); for (const g of gatesFor(['kark'], null, false)) expect(a, g.id).toContain(g.id); });
  it('ruch próbny to całe zdanie bez skali i urwanego przecinka', () => { for (const c of CONDITIONS) { const t = retestMove(c.retest); expect(t, c.id).not.toMatch(/0–10|[,:;]\s*$|\s(i|oraz)$/); expect(t.length, c.id).toBeGreaterThan(7); expect(retestMore(c.retest), c.id).not.toMatch(/^[a-ząćęłńóśźż]/); } });
});
describe('prowadzony plan', () => {
  it('miejsce „na końcu” naprawdę jest ostatnie, a obie strony naraz nie wydłużają go dwa razy', () => { for (const c of CONDITIONS.filter((x) => x.urgency === 'sam' && x.hands.length > 1)) { const r = planRoutine(c, c.hands, false, () => true); const same = c.hands.filter((p, i) => POINT_MUSCLE[p]!.grip === 'kolyska' && c.hands.findIndex((x) => POINT_MUSCLE[x] === POINT_MUSCLE[p]) < i).length; expect(r.steps.filter((s) => s.point).length, c.id).toBe(c.hands.length - same); if (/na końcu/i.test(c.handsNote)) expect(r.steps.filter((s) => s.point).at(-1)!.point, c.id).toBe(c.hands.at(-1)); } });
  it('sprzęt wypisany raz, na początku', () => { for (const c of CONDITIONS.filter((x) => x.urgency === 'sam')) { const r = planRoutine(c, c.hands, true, () => ({ need: ['piłka'], set: 'Oprzyj się.' })); expect(new Set(r.need).size, c.id).toBe(r.need.length); } });
});
describe('nazwy i przyczepy', () => {
  it('każdy mięsień ma nazwę potoczną i fachową', () => { for (const m of MUSCLES) { expect(prosto(m.id), m.id).toMatch(/\S{3}/); expect(prosto(m.id), m.id).not.toBe(m.id); expect(nazwa(m.id)).toBe(m.pl); } });
  it('przyczepy wskazują istniejące mięśnie i guzki', () => { const bones = new Set(BONES.map((b) => b.id)); for (const [id, s] of Object.entries(SPOTS)) { expect(MUSCLE[id], id).toBeTruthy(); expect(STUDY[id], id).toBeTruthy(); for (const x of [...(s.a ?? []), ...(s.b ?? [])]) if (typeof x === 'string') expect(bones.has(x), `${id} ${x}`).toBe(true); else expect(x.slice(0, 3).every((n) => Number.isFinite(n))).toBe(true); } });
});
describe('kraul', () => {
  it('każdy błąd ma film z błędem i poprawką, opis i źródło', () => { expect(SWIM_FAULTS.map((f) => f.id).sort()).toEqual(Object.keys(SWIM_PAIRS).sort()); for (const f of SWIM_FAULTS) { expect(swimPair(f.id).map((v) => v.bad)).toEqual([true, false]); expect(f.ev).toBe('C'); expect(f.fix.length).toBeGreaterThan(2); for (const l of f.loads) expect(PLACE[l], l).toBeTruthy(); for (const c of f.conditions) expect(CONDITION[c], c).toBeTruthy(); } for (const s of SWIM_SOURCES) expect(s.url).toMatch(/^https:\/\/(pubmed\.ncbi\.nlm\.nih\.gov|doi\.org)\//); });
  it('błąd widać: jego ruch różni się od dobrego', () => { for (const id of Object.keys(SWIM_PAIRS)) { const [a, b] = swimPair(id); const d = Array.from({ length: 12 }, (_, i) => JSON.stringify(a!.move.pose(i / 12)) !== JSON.stringify(b!.move.pose(i / 12))).filter(Boolean).length; expect(d, id).toBeGreaterThan(6); } });
  it('cykl domyka się i nie ma dziur w liczbach', () => { const m = swim('proba', { breath: true }); for (let i = 0; i <= 40; i++) expect(JSON.stringify(m.pose(i / 40)), String(i)).not.toMatch(/null|NaN/); expect(m.views?.length).toBe(SWIM_VIEWS.length); expect(GOOD_STROKE.across).toBeGreaterThan(0); });
  it('lustro obraca też linię pokazową', () => { const m = swimPair('reka-za-srodek')[0]!.move, l = (x: typeof m) => x.props?.find((p) => p.kind === 'linia') as { a: unknown; b: unknown } | undefined; const a = l(m), b = l(mirror(m)); expect(a).toBeTruthy(); const f = (p: unknown) => (typeof p === 'object' && p && 'on' in p ? (p as { on: number[] }).on : p) as number[]; if (Array.isArray(f(a!.a))) expect(f(b!.a)[0]).toBeCloseTo(-f(a!.a)[0]!, 6); });
  it('wyszukiwarka zna bieganie i pływanie', () => { expect(search('kraul').map((h) => h.href)).toContain('/plywanie'); expect(search('jak biegać').map((h) => h.href)).toContain('/bieganie'); });
});
describe('łuk ruchu w lustrze', () => { it('nieruchomy łuk przechodzi na drugą stronę', () => { let seen = 0; for (const id of TEST_CLIPS) { const a = testClip(id)?.props?.find((p) => p.kind === 'luk'), b = testClip(id, 'L')?.props?.find((p) => p.kind === 'luk'); if (a?.kind !== 'luk' || b?.kind !== 'luk') continue; expect(b.deg, id).toBe(-a.deg); if (Array.isArray(a.at) && Array.isArray(b.at)) { seen++; expect(b.at[0], id).toBeCloseTo(-a.at[0], 6); } } expect(seen).toBeGreaterThan(0); }); });
describe('emocje', () => {
  it('każdy krok w pojedynkę ma ruch, a pytania zostają bezpieczne', () => { for (const e of EMOTIONS) { expect(e.solo.length, e.id).toBeGreaterThan(0); for (const s of e.solo) expect(emoClip(s.clip), `${e.id} ${s.clip}`).toBeTruthy(); for (const s of e.steps) if (s.clip) expect(emoClip(s.clip), `${e.id} ${s.clip}`).toBeTruthy(); expect((e.ask ?? []).some((a) => !a.dwoje) || !(e.ask ?? []).length, e.id).toBe(true); } });
  it('trauma pyta o napływ wspomnień także w pojedynkę', () => { const t = EMOTIONS.find((e) => e.id === 'trauma')!; expect(t.ask!.filter((a) => !a.dwoje).some((a) => /[Ww]spomnienia/.test(a.q))).toBe(true); });
});
it('każdy punkt mięśnia należy do jednego mięśnia', () => { for (const m of MUSCLES) for (const p of m.points) expect(POINT_MUSCLE[p.id]!.id).toBe(m.id); });
