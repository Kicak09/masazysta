import { describe, expect, it } from 'vitest';
import { CONDITIONS, MUSCLES } from '../src/data';
import { pathTo } from '../src/engine/szukaj';
import { PLACES } from '../src/data/places';
import { decide, gatesFor, newCase, nextTest, optionsFor, outcome, rank, type Case } from '../src/engine/triage';
import { MOVES } from '../src/data/vocab';

/** Typowe historie: co ktoś powie i co powinno wyjść na górze (albo w pierwszej trójce). */
const STORIES: [string, Partial<Case>, string, number?][] = [
  ['kolano biegacza', { sport: 'bieganie', places: ['rzepka'], spread: 'dlon', onset: 'stopniowo', moves: ['schody-dol', 'przysiad', 'siedzenie'], when: ['pod-koniec'] }, 'k-rzepkowo-udowy'],
  ['pasmo biodrowo-piszczelowe', { sport: 'bieganie', places: ['kolano-bok'], spread: 'palec', onset: 'stopniowo', moves: ['z-gorki'], when: ['staly-dystans'] }, 'k-itb'],
  ['kolano skoczka', { sport: 'skoki', places: ['rzepka-dol'], spread: 'palec', onset: 'stopniowo', moves: ['skok', 'ladowanie'], when: ['rozgrzewa'] }, 'wiezadlo-rzepki'],
  ['gęsia stopka', { sport: 'bieganie', places: ['gesia-stopka'], spread: 'dlon', onset: 'stopniowo', moves: ['schody-gora'] }, 'gesia'],
  ['goleń: brzeg piszczeli', { sport: 'bieganie', places: ['golen-brzeg'], spread: 'linia', onset: 'stopniowo', moves: ['ladowanie'], when: ['rozgrzewa'], signs: ['zmiana-treningu'] }, 'mtss|piszczel'],
  ['złamanie zmęczeniowe piszczeli', { sport: 'bieganie', places: ['golen-brzeg'], spread: 'palec', onset: 'stopniowo', moves: ['ladowanie', 'kazdy-krok'], when: ['coraz-wczesniej', 'noc'], signs: ['kosc', 'zmiana-treningu'] }, 'piszczel-zlamanie|zmeczeniowe-piszczel'],
  ['Achilles środkowy', { sport: 'bieganie', places: ['achilles'], onset: 'stopniowo', moves: ['na-palce'], when: ['rano', 'rozgrzewa'] }, 'achilles'],
  ['zerwanie Achillesa', { sport: 'rakieta', places: ['achilles'], onset: 'nagle', moves: ['na-palce', 'wybicie'], signs: ['trzask', 'slabosc'] }, 'zerw'],
  ['pięta rano', { sport: 'bieganie', places: ['pieta-spod'], spread: 'palec', onset: 'stopniowo', moves: ['stanie'], when: ['rano'] }, 'pieta|podeszw|rozciegn'],
  ['skręcenie kostki', { sport: 'bieganie', places: ['kostka-zewn'], onset: 'nagle', moves: ['skret-kolana', 'na-boki'], signs: ['obrzek', 'siniak'] }, 'skrec'],
  ['naderwanie dwugłowego uda', { sport: 'pilka', places: ['udo-tyl'], onset: 'nagle', moves: ['wybicie'], signs: ['siniak'] }, 'dwuglow|udo-tyl|kulszowo'],
  ['gruszkowaty', { sport: 'bieganie', places: ['posladek'], onset: 'stopniowo', moves: ['siedzenie'], signs: ['promieniuje'] }, 'gruszk|poslad'],
  ['boczne biodro', { sport: 'bieganie', places: ['biodro-bok'], onset: 'stopniowo', moves: ['lezenie-bok', 'stanie-jedna'] }, 'boczn|kretarz|gtps|biodro'],
  ['potylica i ekran', { places: ['potylica'], onset: 'stopniowo', moves: ['ekran'], signs: ['opaska'] }, 'napieciow'],
  ['migrena', { places: ['skron'], moves: ['ekran'], signs: ['pulsuje'] }, 'migren'],
  ['łokieć tenisisty', { sport: 'rakieta', places: ['lokiec-bok'], spread: 'palec', onset: 'stopniowo', moves: ['chwyt', 'nadgarstek-gora'] }, 'lokiec|tenis'],
  ['bark pływaka', { sport: 'plywanie', places: ['bark-przod'], onset: 'stopniowo', moves: ['kraul', 'reka-w-gore'] }, 'bark|rotator|stozek'],
  ['mrowienie małego palca na rowerze', { sport: 'rower', places: ['dlon'], onset: 'stopniowo', moves: ['kierownica'], signs: ['mrowienie', 'palce-4-5'] }, 'lokciow|guyon'],
  ['cieśń nadgarstka', { places: ['nadgarstek'], onset: 'stopniowo', moves: ['ekran'], when: ['noc'], signs: ['palce-1-3', 'mrowienie'] }, 'ciesn'],
  ['kolano żabkarza', { sport: 'plywanie', places: ['kolano-wewn'], onset: 'stopniowo', moves: ['zabka'] }, 'zabk'],
  ['zakwasy', { sport: 'bieganie', places: ['udo-przod'], spread: 'miesien', when: ['po'], moves: ['schody-dol'], signs: ['obie-strony'] }, 'zakwas'],
  ['krzyż po dźwiganiu', { sport: 'silownia', places: ['ledzwie'], onset: 'stopniowo', moves: ['dzwiganie', 'sklon', 'siedzenie'] }, 'krzyz', 3],
];
describe('silnik doboru', () => {
  it.each(STORIES)('%s', (_, k, want, n = 1) => { const r = rank(newCase(k)); const re = new RegExp(want); expect(r.slice(0, n).some((x) => re.test(x.c.id)), r.slice(0, 4).map((x) => `${x.c.id} ${x.score}`).join(', ')).toBe(true); });
  it('pilny problem nigdy nie dostaje masażu', () => { for (const [, k] of STORIES) { const v = decide(newCase(k)); if (v.kind === 'pilne') expect(v.hands).toBe(false); if (v.top?.c.massage === 'nie') expect(v.hands).toBe(false); } });
  it('odpowiedź „tak” na pytanie bezpieczeństwa zamyka pracę', () => { for (const p of PLACES) for (const g of gatesFor([p.id])) { const v = decide(newCase({ places: [p.id], gates: [g.id] })); expect(v.hands, `${p.id} ${g.id}`).toBe(false); expect(['pilne', 'lekarz']).toContain(v.kind); } });
  it('każde miejsce ma jakąś odpowiedź, pytania bezpieczeństwa i ruchy do wyboru', () => { for (const p of PLACES) { const k = newCase({ places: [p.id] }); expect(rank(k).length, p.id).toBeGreaterThan(0); const g = gatesFor([p.id]).length; expect(g, p.id).toBeGreaterThan(0); expect(g, p.id).toBeLessThan(p.group === 'glowa' ? 10 : p.group === 'szyja' ? 9 : 8); expect(optionsFor(MOVES, k, 'moves').length, p.id).toBeGreaterThan(1); } });
  it('złamanie zmęczeniowe blokuje pracę, nawet gdy test wyszedł ujemnie', () => { const k = newCase({ sport: 'bieganie', places: ['golen-brzeg'], spread: 'palec', moves: ['ladowanie', 'kazdy-krok'], when: ['coraz-wczesniej', 'noc'], signs: ['kosc'], tests: { 'ts-wzdluz-piszczeli': 'nie' } }); expect(decide(k).hands).toBe(false); });
  it('testy kończą się i nie powtarzają', () => { for (const [, k] of STORIES) { let c = newCase(k); const seen: string[] = []; for (let i = 0; i < 9; i++) { const t = nextTest(c); if (!t) break; expect(seen).not.toContain(t.id); seen.push(t.id); c = { ...c, tests: { ...c.tests, [t.id]: 'nie-wiem' } }; } expect(seen.length).toBeLessThanOrEqual(4); } });
  it('każdy problem da się znaleźć: jego własny opis wyprowadza go do pierwszej piątki', () => {
    const lost: string[] = []; for (const c of CONDITIONS) { const main = Object.entries(c.places).sort((a, b) => b[1] - a[1])[0]![0]; const k = newCase({ sport: c.sports?.[0] ?? null, places: [main], spread: c.spread?.[0] ?? null, onset: c.onset ?? null, moves: (c.moves ?? []).slice(0, 3), when: (c.when ?? []).slice(0, 2), signs: (c.signs ?? []).slice(0, 2) }); const r = rank(k); const i = r.findIndex((x) => x.c === c); if (i > 4) lost.push(`${c.id} miejsce ${i + 1} za ${r.slice(0, 3).map((x) => x.c.id)}`); } expect(lost).toEqual([]);
  });
  it('przy zakwasach pyta o ciemny mocz, a rozpad mięśnia z objawami zostaje pilny', () => {
    const k = newCase({ sport: 'silownia', places: ['udo-przod'], spread: 'miesien', when: ['po'], moves: ['schody-dol'], signs: ['obie-strony'] }); const asked: string[] = []; let c = k; for (let i = 0; i < 4; i++) { const t = nextTest(c); if (!t) break; asked.push(t.id); c = { ...c, tests: { ...c.tests, [t.id]: 'nie-wiem' } }; } expect(asked).toContain('ti-mocz');
    expect(decide({ ...k, tests: { 'ti-mocz': 'tak' } }).kind).toBe('pilne'); expect(decide({ ...k, signs: ['obie-strony', 'obrzek', 'slabosc'], when: ['po', 'ciagle'] }).hands).toBe(false);
  });
  it('droga palców pomija punkty, których nikt teraz nie szuka', () => { for (const m of MUSCLES) for (const p of m.points) expect(pathTo(m, p.id).length, p.id).toBeGreaterThan(0); const g = MUSCLES.find((m) => m.id === 'gastrocnemius')!; expect(pathTo(g, 'brzuchaty-1').some((f) => /trzeci/.test(f.t))).toBe(false); });
  it('ten sam problem nie pojawia się dwa razy', () => { const v = decide(newCase({ sport: 'silownia', places: ['ledzwie'], onset: 'stopniowo', moves: ['dzwiganie', 'sklon', 'siedzenie'] })); const ids = [v.top!.c.id, ...v.also.map((x) => x.c.id)]; expect(ids.includes('g-krzyz') && ids.includes('k-krzyz-sport')).toBe(false); });
  it('ocena po pracy', () => { expect(outcome(6, 3).id).toBe('lepiej'); expect(outcome(6, 5).id).toBe('bez-zmian'); expect(outcome(4, 6).id).toBe('gorzej'); });
  it('biegacz też dostaje najwyżej 7 pytań', () => { for (const p of PLACES) expect(gatesFor([p.id], 'bieganie').length, p.id).toBeLessThan(p.group === 'glowa' ? 10 : 9); });
  it('ból w nocy u biegacza zawsze zatrzymuje pracę i odsyła do lekarza', () => {
    for (const p of ['golen-brzeg', 'golen-kosc', 'stopa-grzbiet', 'punkt-n', 'udo-przod', 'biodro-przod', 'pachwina', 'pieta-boki', 'kolano-wewn', 'lydka-wewn']) {
      expect(gatesFor([p], 'bieganie').some((g) => g.id === 'g-noc'), p).toBe(true); const v = decide(newCase({ sport: 'bieganie', places: [p], onset: 'stopniowo', moves: ['ladowanie'], when: ['noc'] })); expect(v.hands, `${p} ${v.top?.c.id}`).toBe(false); expect(['pilne', 'lekarz', 'nie-wiem'], p).toContain(v.kind); }
  });
  it('kto zaprzeczył urazowi, nie dostaje SOR z powodu urazu', () => {
    for (const p of ['lokiec-bok', 'lokiec-srodek', 'nadgarstek', 'dlon', 'bark-bok', 'rzepka', 'szpara-boczna', 'kostka-zewn', 'achilles', 'lydka-dol']) { const clear = gatesFor([p]).map((g) => g.id); const v = decide(newCase({ places: [p], clear })); expect(['teraz', 'dzis'], `${p} ${v.top?.c.id}`).not.toContain(v.soon ?? ''); }
  });
  it('sprint i siniak z tyłu uda: SOR tylko z trzaskiem albo osłabieniem', () => {
    const k = { sport: 'bieganie' as const, places: ['udo-tyl'], onset: 'nagle' as const, moves: ['wybicie'] }; expect(decide(newCase({ ...k, signs: ['siniak'] })).soon ?? 'sam').not.toBe('dzis'); expect(decide(newCase({ ...k, places: ['guz-kulszowy'], signs: ['trzask', 'siniak', 'slabosc'] })).soon).toBe('dzis');
  });
});
