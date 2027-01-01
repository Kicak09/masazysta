import { describe, expect, it } from 'vitest';
import { CONDITIONS, POINT_MUSCLE } from '../src/data';
import { ABOUT, EASES, MOVES, SIGNS } from '../src/data/vocab';
import { PLACE, PLACES } from '../src/data/places';
import { doseFor, topOf } from '../src/engine/dawka';
import { planRoutine } from '../src/engine/prowadz';
import { decide, newCase, nextTest, optionsFor, plan, rank, retestMove, type Case } from '../src/engine/triage';
import { canTry, facts, irritable, lead, retestFor, TOP, type Irr } from '../src/engine/wywiad';

const KNEE: Partial<Case> = { sport: 'bieganie', places: ['rzepka'], spread: 'dlon', onset: 'stopniowo', moves: ['schody-dol', 'przysiad', 'siedzenie'], when: ['pod-koniec'] };
const c = (id: string) => CONDITIONS.find((x) => x.id === id)!;
describe('wrażliwość bólu', () => {
  it.each<[string, Partial<Case>, Irr | null]>([
    ['bez odpowiedzi nic nie zgaduje', {}, null], ['lekki i krótki', { pain: 2, calm: 'chwila' }, 'mala'], ['średni', { pain: 5, calm: 'godzina' }, 'srednia'], ['silny i długi', { pain: 8, calm: 'dlugo' }, 'duza'], ['lekki, ale trzyma do jutra', { pain: 3, calm: 'dlugo' }, 'srednia'], ['utyka', { pain: 2, calm: 'chwila', about: ['kuleje'] }, 'srednia'],
    ['silny tylko w jednym ruchu, mija od razu', { pain: 7, calm: 'chwila', when: ['ruch'] }, 'srednia'], ['silny i budzi w nocy', { pain: 7, calm: 'chwila', when: ['noc'] }, 'duza'], ['po masażu było gorzej', { pain: 2, calm: 'chwila', rubbed: 'gorzej' }, 'duza'], ['boli w wielu miejscach', { pain: 2, calm: 'chwila', about: ['wiele'] }, 'srednia'],
  ])('%s', (_, k, want) => expect(irritable(newCase({ ...KNEE, ...k }))).toBe(want));
  it('dawka maleje z wrażliwością i nigdy nie rośnie, a opis nie podaje większej siły niż plan', () => {
    for (const x of CONDITIONS) for (const p of new Set(x.hands)) { const m = POINT_MUSCLE[p]!, base = doseFor(x, m); for (const i of ['duza', 'srednia', 'mala'] as const) { const d = doseFor(x, m, i); expect(d.top, `${x.id} ${p} ${i}`).toBeLessThanOrEqual(Math.min(base.top, TOP[i])); expect(topOf(d.press.replace(/ na 10/g, '/10') + (/\d(\/| na )10/.test(d.press) ? '' : ` ${d.top}/10`)), `${x.id} ${p} ${d.press}`).toBeLessThanOrEqual(d.top); expect(d.sec).toBeLessThanOrEqual(base.sec); } }
  });
  it('przy mocno rozdrażnionym bólu: dwa miejsca, ćwiczenie do 2 na 10 i najwyżej dwa zwykłe testy', () => {
    const hot = newCase({ ...KNEE, pain: 8, calm: 'dlugo' }), v = decide(hot), cool = decide(newCase({ ...KNEE, pain: 2, calm: 'chwila' })); expect(v.hands).toBe(true); expect(plan(v).length).toBeLessThanOrEqual(2); expect(plan(cool).length).toBeGreaterThan(2);
    const r = planRoutine(v.top!.c, plan(v), false, () => true, false, v.irr); expect(r.steps.filter((s) => s.move).every((s) => s.warn!.includes('ponad 2'))).toBe(true);
    let k = hot, n = 0; for (; n < 9; n++) { const t = nextTest(k); if (!t) break; k = { ...k, tests: { ...k.tests, [t.id]: 'nie' } }; } let q = newCase({ ...KNEE, pain: 2, calm: 'chwila' }), m = 0; for (; m < 9; m++) { const t = nextTest(q); if (!t) break; q = { ...q, tests: { ...q.tests, [t.id]: 'nie' } }; } expect(n).toBeLessThanOrEqual(m);
  });
});
describe('odpowiedzi zmieniają decyzję', () => {
  it('świeży uraz z obrzękiem: masaż czeka trzy dni, po tygodniu wolno', () => { const k = { places: ['kostka-zewn'], onset: 'nagle' as const, moves: ['na-boki'], signs: ['obrzek', 'siniak'] }; const a = decide(newCase({ ...k, since: 'swiezy' })); expect(a.hands).toBe(false); if (a.kind === 'praca') expect(a.fresh).toBe(true); expect(decide(newCase({ ...k, since: 'tygodnie' })).fresh).toBeUndefined(); });
  it('narasta, nic nie pomaga i boli w spoczynku: lekarz', () => { const k: Partial<Case> = { sport: 'biurko', places: ['ledzwie'], onset: 'stopniowo', moves: ['siedzenie', 'sklon'], when: ['ciagle'] }; expect(decide(newCase(k)).hands).toBe(true); const v = decide(newCase({ ...k, trend: 'gorzej', ease: ['nic'] })); expect(v.kind).toBe('lekarz'); expect(v.hands).toBe(false); });
  it('zakwasy nie trwają trzech miesięcy, a zamrożony bark nie powstaje w trzy dni', () => { const s = (id: string, k: Partial<Case>) => rank(newCase(k)).find((x) => x.c.id === id)?.score ?? -9; const a: Partial<Case> = { sport: 'silownia', places: ['udo-przod'], spread: 'miesien', when: ['po'] }, b: Partial<Case> = { places: ['bark-przod'], moves: ['reka-za-plecy'], when: ['noc'] }; expect(s('s-zakwasy', { ...a, since: 'dlugo' })).toBeLessThan(s('s-zakwasy', { ...a, since: 'swiezy' })); expect(s('g-zamrozony-bark', { ...b, since: 'swiezy' })).toBeLessThan(s('g-zamrozony-bark', { ...b, since: 'dlugo' })); });
  it('czas trwania i ulga nigdy nie odejmują punktów stanom nagłym', () => { for (const x of CONDITIONS.filter((y) => y.urgency === 'teraz' || y.urgency === 'dzis')) { const k = newCase({ places: [Object.keys(x.places)[0]!], sport: x.sports?.[0] ?? null, moves: x.moves ?? [], when: x.when ?? [], signs: x.signs ?? [], onset: x.onset ?? null, head: true }); const was = rank(k).find((y) => y.c === x)?.score; if (was === undefined) continue; for (const since of ['swiezy', 'tygodnie', 'miesiace', 'dlugo'] as const) for (const e of EASES) expect(rank({ ...k, since, ease: [e.id] }).find((y) => y.c === x)!.score, `${x.id} ${since} ${e.id}`).toBeGreaterThanOrEqual(was); } });
  it('ruch kontrolny to ten, który dana osoba wskazała, ale nie przy nerwie', () => { expect(retestFor(c('k-rzepkowo-udowy'), newCase({ ...KNEE, main: 'schody-dol' }))).toBe('Zejdź wolno z jednego stopnia'); expect(retestFor(c('k-rzepkowo-udowy'), newCase({ ...KNEE, main: 'sklon' }))).toBe(c('k-rzepkowo-udowy').retest); expect(retestFor(c('g-rwa'), newCase({ moves: ['sklon'], main: 'sklon' }))).toBe(c('g-rwa').retest); for (const m of MOVES.filter((x) => canTry(x.id))) { const t = retestFor(c('k-rzepkowo-udowy'), newCase({ moves: [m.id], main: m.id, pain: 9, calm: 'dlugo' })); expect(retestMove(t)).toBe(t); expect(t.length).toBeLessThan(75); } });
});
describe('uwagi krytyków z rundy 10', () => {
  const BACK: Partial<Case> = { sport: 'biurko', onset: 'stopniowo', since: 'tygodnie', trend: 'gorzej', when: ['ciagle', 'noc'], moves: ['siedzenie'], pain: 8, calm: 'dlugo', ease: ['tabletka'] };
  it('narastający, stały ból krzyża i karku: lekarz, także gdy tabletka pomaga, i bez ćwiczeń siłowych', () => { for (const p of ['ledzwie', 'kark', 'plecy-srodek']) for (const ease of [['tabletka'], ['cieplo'], []]) { const v = decide(newCase({ ...BACK, places: [p], ease, head: false })); expect(v.hands, p).toBe(false); expect(['lekarz', 'pilne'], p).toContain(v.kind); if (v.kind === 'lekarz') expect(v.odd, p).toBe(true); } });
  it('mocny ból stały i nocny prowadzi do lekarza także bez „narasta”, a zwykły ból biurowy i świeże lumbago nie', () => {
    for (const trend of ['tak-samo', undefined] as const) { const v = decide(newCase({ ...BACK, places: ['ledzwie'], trend, ease: ['nic'] })); expect(v.hands).toBe(false); expect(v.fit).not.toBe('mocno'); expect(v.because ?? '').not.toContain('tabletka'); }
    expect(decide(newCase({ ...BACK, places: ['kark'], when: ['ciagle'], pain: 3, calm: 'chwila', ease: ['cieplo', 'ruch'], head: false, moves: ['ekran'] })).odd).toBeUndefined();
    expect(decide(newCase({ ...BACK, places: ['ledzwie'], onset: 'nagle', since: 'swiezy', when: ['ciagle'], pain: 6, calm: 'dlugo', ease: ['odpoczynek'] })).odd).toBeUndefined();
  });
  it('trzecia tura: biodro, klatka, łopatki, kark i łydka', () => {
    const hip: Partial<Case> = { sport: 'biurko', places: ['biodro-przod'], onset: 'stopniowo', since: 'tygodnie', trend: 'tak-samo', when: ['noc'], moves: ['stanie'], pain: 6, calm: 'dlugo', ease: ['nic'], about: ['kuleje'], age: 'od50' };
    const a = decide(newCase(hip)); expect(a.kind).toBe('pilne'); expect(a.soon).toBe('dzis'); expect(a.hands).toBe(false);
    const chest: Partial<Case> = { sport: 'silownia', places: ['klatka'], onset: 'stopniowo', since: 'swiezy', trend: 'tak-samo', moves: ['wyciskanie'], when: ['ruch'], pain: 3, calm: 'chwila', tests: { 'tg-serce': 'nie', 'tg-ucisk-klatka': 'tak' } };
    const b = decide(newCase(chest)); expect(b.hands).toBe(false); expect(b.soon).toBe('tydzien'); expect(decide(newCase({ ...chest, seen: true })).hands).toBe(true); expect(decide(newCase({ ...chest, tests: { 'tg-serce': 'tak' } })).soon).toBe('teraz');
    const d = decide(newCase({ ...BACK, places: ['miedzy-lopatkami'], trend: 'tak-samo', since: 'miesiace', when: ['noc'], ease: ['nic'] })); expect(d.hands).toBe(false);
    expect(decide(newCase({ ...BACK, places: ['kark'], when: ['noc'], pain: 3, calm: 'chwila', ease: ['cieplo', 'ruch', 'masaz'], head: false, moves: ['ekran'] })).odd).toBeUndefined();
    const e = decide(newCase({ sport: 'bieganie', places: ['lydka-wewn'], onset: 'stopniowo', since: 'swiezy', trend: 'gorzej', when: ['ciagle'], moves: ['stanie'], pain: 5, calm: 'dlugo' })); expect(e.soon).toBe('dzis'); expect(e.hands).toBe(false); expect(e.top!.c.id).toBe('s-zakrzep');
  });
  it('każdy objaw i ruch, który decyduje o problemie, da się zaznaczyć w jego głównym miejscu', () => {
    for (const x of CONDITIONS) for (const [p] of Object.entries(x.places).filter(([, w]) => w === 3)) { const k = newCase({ places: [p], sport: x.sports?.[0] ?? 'bieganie', head: true }), ids = optionsFor(SIGNS, k, 'signs').map((o) => o.id); for (const s of x.signs ?? []) { const o = SIGNS.find((y) => y.id === s)!; if (o.groups === 'all' || o.groups.includes(PLACE[p]!.group)) expect(ids, `${x.id} ${p}`).toContain(s); } }
    for (const sport of ['biurko', 'bieganie'] as const) expect(optionsFor(SIGNS, newCase({ places: ['ledzwie'], sport }), 'signs').map((o) => o.id)).toContain('promieniuje');
    const hand = newCase({ places: ['dlon'], sport: 'rower' }); expect(optionsFor(SIGNS, hand, 'signs').map((o) => o.id)).toContain('palce-4-5'); expect(rank({ ...hand, moves: ['kierownica'], signs: ['mrowienie', 'palce-4-5'] })[0]!.c.id).toBe('g-guyon');
    const swim = optionsFor(MOVES, newCase({ places: ['bark-przod'], sport: 'plywanie' }), 'moves').map((o) => o.id); expect(swim.slice(0, 3)).toContain('kraul-wejscie'); expect(swim).not.toContain('rzut');
  });
  it('pachwina biegacza przy lądowaniu: dziś, a świeżo naderwanego mięśnia nie sprawdza się siłą', () => {
    const v = decide(newCase({ sport: 'bieganie', places: ['pachwina'], onset: 'stopniowo', since: 'tygodnie', trend: 'tak-samo', moves: ['ladowanie', 'unoszenie-kolana'], when: ['pod-koniec'], pain: 4, calm: 'godzina' })); expect(v.hands).toBe(false); expect(v.kind).not.toBe('praca'); if (v.kind === 'lekarz') expect(v.because).toContain('1–3 dni');
    expect(decide(newCase({ sport: 'bieganie', places: ['pachwina'], onset: 'stopniowo', since: 'tygodnie', trend: 'tak-samo', moves: ['ladowanie', 'unoszenie-kolana'], when: ['noc'], pain: 7, calm: 'dlugo' })).soon).toBe('dzis');
    let k = newCase({ sport: 'bieganie', places: ['udo-tyl'], onset: 'nagle', since: 'swiezy', trend: 'tak-samo', moves: ['wybicie'], signs: ['siniak'], pain: 5, calm: 'godzina', alone: false }); for (let i = 0; i < 6; i++) { const t = nextTest(k); if (!t) break; expect(t.id).not.toMatch(/opor|slr|zgarbiony/); k = { ...k, tests: { ...k.tests, [t.id]: 'nie' } }; }
    const f = decide(k); expect(lead(k, f.top!.c, false, true)!.text).not.toContain('połowę');
  });
  it('łagodna rwa bez drętwienia zaczyna w domu, a z drętwieniem idzie do lekarza', () => {
    const k: Partial<Case> = { sport: 'bieganie', places: ['ledzwie', 'udo-tyl'], spread: 'linia', onset: 'stopniowo', since: 'tygodnie', trend: 'lepiej', moves: ['siedzenie', 'sklon', 'kaszel'], when: ['rano'], signs: ['promieniuje'], pain: 3, calm: 'chwila' };
    const a = decide(newCase(k)); expect(a.top!.c.id).toMatch(/rwa/); expect(a.kind).toBe('praca'); expect(lead(newCase(k), c('k-rwa-kulszowa'), true, false)!.title).toContain('ruchu'); expect(lead(newCase(k), c('k-dwuglowy-naderwanie'), true, true)!.title).not.toContain('ruchu'); for (const q of [{ signs: ['promieniuje', 'mrowienie'] }, { trend: 'gorzej' as const }, { pain: 7 }]) expect(decide(newCase({ ...k, ...q })).kind, JSON.stringify(q)).not.toBe('praca');
  });
  it('środek pleców od miesięcy, stale i w nocy: badanie w tym tygodniu, bez masażu i bez zgadywania o brzuchu', () => { const k: Partial<Case> = { ...BACK, places: ['plecy-srodek'], since: 'miesiace', ease: ['nic'], age: 'od50' }, v = decide(newCase(k)); expect(v.hands).toBe(false); expect(['lekarz', 'pilne']).toContain(v.kind); expect(v.top!.c.id).not.toBe('g-brzuch-narzady'); expect(decide(newCase({ ...k, moves: ['posilek'] })).hands).toBe(false); });
  it('po badaniu zostaje to samo rozpoznanie i można to cofnąć', () => { const k: Partial<Case> = { ...BACK, places: ['ledzwie'], when: ['ciagle'] }, a = decide(newCase(k)), b = decide(newCase({ ...k, seen: true })); expect(a.waits).toBe(true); expect(b.hands).toBe(true); expect(b.waits).toBe(true); expect(b.top!.c.id).toBe(a.top!.c.id); });
  it('po masażu, który zaszkodził, plan ma jedno miejsce', () => { const v = decide(newCase({ ...KNEE, pain: 4, calm: 'godzina', rubbed: 'gorzej' })); expect(plan(v)).toHaveLength(1); });
  it('dodatnie reguły z Ottawy kończą testy', () => { let k = newCase({ sport: 'bieganie', places: ['kostka-zewn'], onset: 'nagle', moves: ['na-boki'], signs: ['obrzek', 'siniak'] }); k = { ...k, tests: { 'ts-ottawa': 'tak' } }; expect(decide(k).kind).toBe('pilne'); expect(nextTest(k)).toBeNull(); });
  it('skręcenie z ujemnymi testami złamania nie jest „luźnym dopasowaniem”', () => { const v = decide(newCase({ sport: 'bieganie', places: ['kostka-zewn'], onset: 'nagle', since: 'tygodnie', moves: ['na-boki'], signs: ['obrzek', 'siniak'], tests: { 'ts-ottawa': 'nie', 'ts-miedzy-koscmi': 'nie' } })); expect(v.top!.c.id).toBe('s-skrecenie'); expect(v.fit).not.toBe('slabo'); });
  it('dopóki kostka puchnie i ktoś utyka, masaż czeka', () => { const k: Partial<Case> = { places: ['kostka-zewn'], onset: 'nagle', since: 'tygodnie', moves: ['na-boki'], signs: ['obrzek'] }; expect(decide(newCase({ ...k, about: ['kuleje'] })).hands).toBe(false); });
  it('mocny, narastający ból przy każdym kroku: najpierw badanie kości', () => { const v = decide(newCase({ sport: 'bieganie', places: ['pieta-spod'], onset: 'stopniowo', since: 'tygodnie', trend: 'gorzej', moves: ['kazdy-krok'], when: ['rano'], pain: 7, calm: 'dlugo' })); expect(v.hands).toBe(false); expect(v.kind).not.toBe('praca'); });
  it('w opisie dawki przy mocno rozdrażnionym bólu nie ma dłuższego czasu niż w prowadzeniu', () => { for (const x of CONDITIONS) for (const p of new Set(x.hands)) { const d = doseFor(x, POINT_MUSCLE[p]!, 'duza'); for (const m of d.note.matchAll(/(\d+) (s\b|sekund)/g)) expect(+m[1]!, `${x.id}: ${d.note}`).toBeLessThanOrEqual(45); expect(d.note, x.id).not.toMatch(/\d minut[ęy]? na punkt/); } });
});
describe('wynik mówi, co z odpowiedzi wynika', () => {
  it('każda odpowiedź o osobie daje zdanie, a pytania nic nie obiecują tam, gdzie nie ma masażu', () => { for (const a of ABOUT) expect(facts(newCase({ about: [a.id] }), true, true).length, a.id).toBe(1); for (const f of facts(newCase({ pain: 8, calm: 'dlugo', rubbed: 'gorzej', since: 'miesiace', trend: 'gorzej', ease: ['tabletka', 'cieplo'] }), false, true)) expect(f.so).not.toMatch(/[Nn]acisk najwyżej/); });
  it('bez nowych odpowiedzi nic się nie zmienia', () => { expect(facts(newCase(KNEE), true, true)).toEqual([]); const v = decide(newCase(KNEE)); expect(v.irr).toBeUndefined(); });
  it('każde miejsce ma kilka odpowiedzi o uldze', () => { for (const p of PLACES) expect(EASES.filter((o) => o.groups === 'all' || o.groups.includes(p.group)).length).toBeGreaterThanOrEqual(7); });
});
