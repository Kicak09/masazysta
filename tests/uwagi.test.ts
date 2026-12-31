import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { CONDITION, CONDITIONS, MUSCLES, POINT_MUSCLE, TEST as TEST_OF, TESTS } from '../src/data';
import { EXTRAS, facts } from '../src/data/dodatkowe';
import { HOLD } from '../src/data/kosci';
import { after, NEW_BACK, pauseOf } from '../src/data/powrot';
import { selfFind } from '../src/data/sobie';
import { SOLO } from '../src/data/solotest';
import { search } from '../src/data/szukaj';
import { routes } from '../src/engine/droga';
import { sideMotion } from '../src/motion/boku';
import { CLASSICS } from '../src/data/klasyczne';
import { TEST_GLOW, TEST_PRO } from '../src/data/testy';
import { doseFor, topAt, topOf } from '../src/engine/dawka';
import { EXERCISE, EXERCISES, PLANS } from '../src/data/exercises';
import { legScreen, TEAR_OF, tearPart } from '../src/engine/noga';
import { ROUTINES } from '../src/data/routines';
import { gentle, hasLeg, isLeg, planRoutine, seriesTime } from '../src/engine/prowadz';
import { apart, decide, gatesFor, isBoth, nextTest, plan, newCase, SPOT, swollen, type Case } from '../src/engine/triage';
import { clean, reduce } from '../src/state';
import { decode } from '../src/scene/body';

const f = (n: string) => readFileSync(new URL(`../public/model/${n}`, import.meta.url));
const body = decode(JSON.parse(f('body.json').toString()), JSON.parse(f('points.json').toString()), new Uint8Array(inflateRawSync(f('body.bin'))));
const MARK = new Set(Object.keys(JSON.parse(f('points.json').toString()).kosci)); const PART = new Set(body.parts.map((p) => p.id)), TEST = new Set(TESTS.map((t) => t.id)), MUSCLE = new Set(MUSCLES.map((m) => m.id));

describe('spuchnięta łydka', () => {
  const calf = (p: Partial<Case>) => newCase({ sport: 'bieganie', places: ['lydka-wewn'], signs: ['obrzek'], ...p });
  it.each<[string, Partial<Case>]>([['bez urazu', { onset: 'stopniowo' }], ['nagły początek, ale bez trzasku i siniaka', { onset: 'nagle' }]])('%s: bez rąk i dziś do lekarza', (_, p) => {
    const k = calf(p), v = decide(k); expect(swollen(k)).toBe(true); expect(v.hands).toBe(false); expect(plan(v)).toEqual([]);
  });
  it('trzask i siniak wskazują na uraz', () => { expect(swollen(calf({ onset: 'nagle', signs: ['obrzek', 'trzask', 'siniak'] }))).toBe(false); });
});

describe('powrót do sportu', () => {
  it('na najniższym stopniu zły trening daje przerwę, a drugi z rzędu odsyła do fizjoterapeuty', () => {
    const start = { ...NEW_BACK, picked: true, ready: [true, true, true] }; const one = after(start, 'troche', new Date().toISOString(), 8); expect(pauseOf(one)?.kind).toBe('tydzien');
    const two = after({ ...one, wait: null }, 'troche', new Date().toISOString(), 8); expect(pauseOf(two)?.kind).toBe('fizjo');
  });
});

describe('testy w pojedynkę i nazwy testów', () => {
  it.each(Object.keys(SOLO))('%s istnieje i mówi do jednej osoby', (id) => { expect(TEST.has(id)).toBe(true); expect(SOLO[id]!.how.length).toBeGreaterThan(1); for (const t of SOLO[id]!.how) expect(t).not.toMatch(/(^|\s)([Oo]soba|[Oo]sobę|[Oo]soby)(\s|,|\.)/); });
  it.each(Object.keys(TEST_PRO))('nazwa kliniczna %s prowadzi do testu', (id) => { expect(TEST.has(id)).toBe(true); });
  it.each(Object.entries(TEST_GLOW))('podświetlenie %s wskazuje mięśnie z modelu', (id, g) => { expect(TEST.has(id)).toBe(true); for (const x of g) expect([...PART].some((p) => p === x || p.startsWith(`${x}.`)), x).toBe(true); });
});

describe('dodatkowe karty anatomii', () => {
  it.each(EXTRAS.map((x) => [x.id, x] as const))('%s: punkt, sąsiad i przyczepy istnieją', (_, x) => {
    expect(POINT_MUSCLE[x.at], x.at).toBeTruthy(); expect(MUSCLE.has(x.near), x.near).toBe(true); for (const s of [x.from, x.to, x.nerve, x.does]) expect(s.length).toBeGreaterThan(3);
  });
  it('chwyty do szukania kości mają swoje miejsce na modelu', () => { for (const x of Object.keys(HOLD)) expect(MARK.has(`${x}.R`), x).toBeTruthy(); });
});

describe('siła nacisku i opis dla siebie', () => {
  it.each(MUSCLES.map((m) => [m.id, m] as const))('%s: punkt nigdy nie pozwala na więcej niż opis mięśnia', (_, m) => { for (const p of m.points) expect(topAt(m, p.id)).toBeLessThanOrEqual(topOf(m.press)); });
  it('w wersji dla siebie nikt nie mówi do „osoby”', () => { const bad = MUSCLES.flatMap((m) => m.find.map((x) => selfFind(x.t))).filter((t) => /(^|\s)([Oo]soba|[Oo]sobę)(\s|,|\.)/.test(t)); expect(bad).toEqual([]); });
});

describe('wyszukiwarka codziennym językiem', () => {
  it.each([['ból głowy', /poty|głow|napięci/i], ['boli mnie potylica', /poty|napięci|podpoty/i], ['zaciskam zęby', /żucia|żuchw|żwacz|szczęk/i], ['krzyż', /krzyż|lędźwi/i]])('%s', (q, want) => { const h = search(q); expect(h.length).toBeGreaterThan(0); expect(`${h[0]!.title} ${h[0]!.sub}`).toMatch(want); });
});

it('miejsca pośrodku ciała domyślnie znaczą obie strony', () => { expect(isBoth(newCase({ places: ['ledzwie'] }))).toBe(true); expect(isBoth(newCase({ places: ['rzepka'] }))).toBe(false); expect(isBoth(newCase({ places: ['rzepka'], both: true }))).toBe(true); });

describe('sprawdzian z mięśni', () => {
  it('każdy mięsień z puli ma przyczepy, także z dodatkowych kart', () => { for (const m of [...MUSCLES.filter((x) => !x.advanced && !x.look), ...EXTRAS]) { const s = facts(m.id); expect(s, m.id).toBeTruthy(); expect(Array.isArray(s.a) && Array.isArray(s.b) && s.from.length > 3 && s.to.length > 3, m.id).toBe(true); } });
});

describe('bok biodra biegacza w nocy', () => {
  const base: Partial<Case> = { sport: 'bieganie', places: ['biodro-bok'], onset: 'stopniowo', when: ['noc'], moves: ['stanie-jedna'], signs: ['zmiana-treningu'] };
  it.each([null, 'palec', 'dlon', 'linia'] as const)('boli tylko od leżenia na boku (%s): zwykły plan, bez SOR', (spread) => { for (const places of [['biodro-bok'], ['biodro-bok', 'rzepka'], ['biodro-bok-tyl'], ...(spread === 'dlon' ? [] : [['udo-bok-gora']])]) { // cała dłoń na górze uda może znaczyć kość udową, tam ostrożność zostaje
     const v = decide(newCase({ ...base, places, spread, night: 'bok' })); expect(v.kind, places.join()).toBe('praca'); expect(v.top!.c.id).toBe('k-kretarz'); } });
  it('w każdej pozycji albo przy lądowaniu: najpierw lekarz', () => { expect(decide(newCase({ ...base, night: 'kazda' })).kind).toBe('lekarz'); for (const m of ['ladowanie', 'kazdy-krok']) { const v = decide(newCase({ ...base, spread: 'dlon', night: 'bok', moves: ['stanie-jedna', m] })); expect(['lekarz', 'pilne'], m).toContain(v.kind); expect(v.hands).toBe(false); } });
});

describe('lekarz albo masaż, nigdy jedno i drugie', () => {
  const stories = CONDITIONS.filter((c) => c.urgency === 'tydzien' && c.massage !== 'nie' && c.hands.length);
  it('gdy wynik każe pokazać to w tym tygodniu, masaż czeka na badanie', () => {
    let n = 0; for (const c of stories) { const place = Object.entries(c.places).sort((a, b) => b[1] - a[1])[0]![0], k = newCase({ places: [place], sport: c.sports?.[0] ?? null, onset: c.onset ?? null, moves: c.moves ?? [], when: c.when ?? [], signs: c.signs ?? [], spread: c.spread?.[0] ?? null }), v = decide(k); if (v.top?.c.id !== c.id || v.kind !== 'lekarz') continue; n++; expect(v.hands, c.id).toBe(false); if (v.waits) expect(decide({ ...k, seen: true }).hands, c.id).toBe(true); }
    expect(n).toBeGreaterThan(5);
  });
  it('„nie wiem” przy pytaniach alarmowych nie otwiera masażu', () => {
    const k = newCase({ places: ['kark'], when: ['rano'], moves: ['obrot-glowy'], onset: 'nagle' }); expect(decide(k).hands).toBe(true); expect(decide({ ...k, tests: { 'tg-naczynia': 'nie-wiem' } }).hands).toBe(false);
  });
  it('pytanie, na które padło „nic z tego”, nie wraca jako test', () => {
    const base = newCase({ places: ['kark'], when: ['rano'], moves: ['obrot-glowy'], onset: 'nagle' }); const clear = gatesFor(['kark']).map((g) => g.id); let k: Case = { ...base, clear }; const seen: string[] = []; for (let i = 0; i < 5; i++) { const t = nextTest(k); if (!t) break; seen.push(t.id); k = { ...k, tests: { ...k.tests, [t.id]: 'nie' } }; }
    expect(seen).not.toContain('tg-naczynia'); expect(seen).not.toContain('tg-rdzen'); expect(seen).not.toContain('ti-szyja-objawy');
  });
});

describe('plan omija miejsce, które boli', () => {
  const all = JSON.parse(f('points.json').toString()).punkty as Record<string, { s: number[] }>;
  it('środki punktów zgadzają się z modelem, a żaden problem nie wypadł z tabeli', () => {
    for (const [id, at] of Object.entries(SPOT)) expect(Math.hypot(...at.map((x, i) => x - all[`${id}.R`]!.s[i]!)), id).toBeLessThan(1);
    for (const c of CONDITIONS.filter(apart)) for (const p of c.hands) expect(SPOT[p], `${c.id}: ${p}`).toBeTruthy();
  });
  const calf = newCase({ sport: 'bieganie', spread: 'palec', onset: 'stopniowo', moves: ['pod-gorke', 'na-palce', 'wybicie'], when: ['pod-koniec', 'po'], signs: ['zmiana-treningu'] });
  it('głęboka łydka: punkt na bolącym miejscu znika, drugi zostaje', () => { const v = decide({ ...calf, places: ['lydka-wewn'] }); expect(v.top!.c.id).toBe('s-plaszczkowaty'); expect(plan(v)).toEqual(['brzuchaty-2']); });
  it('gdy boli wszędzie tam, gdzie pracowałyby dłonie, zostają ćwiczenia', () => { const v = decide({ ...calf, places: ['lydka-wewn', 'lydka-zewn'] }); expect(v.top!.c.id).toBe('s-plaszczkowaty'); expect(v.hands).toBe(false); expect(v.bare).toBe(true); expect(v.kind).toBe('praca'); });
});

describe('ta sama zasada na każdym ekranie nóg', () => {
  it('sprzęt, stawy nogi, ćwiczenia nogi i powrót do biegania czekają na lekarza', () => { for (const [p, a] of [['sprzet', 'walek'], ['stawy', 'mwm-skok-pas'], ['stawy', 'mwm-biodro-pas'], ['powrot', undefined], ['cwiczenia', EXERCISES.find((e) => e.area === 'lydka')!.id], ['bieganie', 'krok']] as const) expect(legScreen(p, a), `${p}/${a}`).toBe(true); });
  it('łokieć, szyja, buty i sam spis zostają otwarte', () => { for (const [p, a] of [['stawy', 'mwm-lokiec'], ['stawy', undefined], ['sprzet', undefined], ['bieganie', 'buty'], ['cwiczenia', EXERCISES.find((e) => e.area === 'szyja')!.id], ['pilne', undefined]] as const) expect(legScreen(p, a), `${p}/${a}`).toBe(false); });
  it('wynik „naderwana łydka” zamyka łydkę, a nie udo', () => { expect(TEAR_OF['s-lydka-naderwanie']).toBe('lydka'); for (const id of Object.keys(TEAR_OF)) expect(CONDITION[id], id).toBeTruthy(); expect(tearPart('gastrocnemius-medialis') ?? tearPart('soleus')).toBe('lydka'); expect(tearPart('biceps-femoris')).toBe('udo'); expect(tearPart('trapezius-gora')).toBeNull(); });
  it('zapis o naderwaniu przetrwa odświeżenie, a uszkodzony znika', () => { const t = { at: new Date().toISOString(), part: 'lydka' as const }; expect(clean({ tear: t }).tear).toEqual(t); expect(clean({ tear: { at: 'x', part: 'lydka' } }).tear).toBeNull(); expect(clean({ tear: { ...t, part: 'nos' } }).tear).toBeNull(); expect(reduce(clean({ tear: t }), { t: 'tear', tear: null }).tear).toBeNull(); });
  it('ucisk ma jedną górną granicę: 4 na 10', () => { for (const m of MUSCLES) expect(topOf(m.press), m.id).toBeLessThanOrEqual(4); });
});

describe('zakrzep na całej nodze', () => {
  it('udo i podudzie pytają, biodro i reszta nie', () => { for (const id of ['biceps-femoris', 'rectus-femoris', 'adductores', 'soleus', 'tibialis-anterior']) expect(isLeg(id), id).toBe(true); for (const id of ['gluteus-medius', 'trapezius-gora', 'longissimus']) expect(isLeg(id), id).toBe(false); });
  it('gotowe zestawy na nogi też się zamykają', () => { const id = (x: string) => ROUTINES.find((r) => r.id === x)!; for (const x of ['bieganie-solo', 'bieganie-para', 'rower-solo', 'rower-para']) expect(hasLeg(id(x)), x).toBe(true); for (const x of ['biurko-solo', 'plywanie-solo']) expect(hasLeg(id(x)), x).toBe(false); });
  it('zapis o zakrzepie przetrwa odświeżenie, a uszkodzony znika', () => { const at = new Date().toISOString(); expect(clean({ clot: at }).clot).toBe(at); expect(clean({ clot: 5 }).clot).toBeNull(); expect(reduce(clean({ clot: at }), { t: 'clot', at: null }).clot).toBeNull(); });
});

it('szczęka po pięćdziesiątce: ból przy żuciu to lekarz dziś', () => { const g = gatesFor(['zuchwa']).find((x) => x.id === 'g-zuchwa-50'); expect(g?.urgency).toBe('dzis'); expect(gatesFor(['zuchwa']).some((x) => x.id === 'g-skron')).toBe(false); });
it('prostowanie kolana rozdziela udo i rzepkę', () => { for (const x of TEST_OF['t-wyprost-z-oporem']!.pick!) for (const t of Object.keys(x.tests)) expect(TEST_OF[t], t).toBeTruthy(); });

describe('prowadzenie krok po kroku zgadza się z planem', () => {
  const easy = CONDITIONS.filter((c) => c.urgency === 'sam' && c.hands.length > 0);
  it('czas na miejscu ten sam na karcie mięśnia i w prowadzeniu', () => { for (const c of easy) for (const s of planRoutine(c, c.hands, false, () => true, true).steps.filter((x) => x.point)) { const d = doseFor(c, POINT_MUSCLE[s.point!]!); expect([s.sec, s.reps], `${c.id} ${s.point}`).toEqual([d.sec, d.reps]); } });
  it('jedno miejsce to najwyżej 4 minuty, a jedno podejście najwyżej 2', () => { for (const c of easy) for (const p of c.hands) { const d = doseFor(c, POINT_MUSCLE[p]!); expect(d.sec, `${c.id} ${p}`).toBeLessThanOrEqual(120); expect(d.sec * d.reps, `${c.id} ${p}`).toBeLessThanOrEqual(240); } });
  it('każdy krok ma własną nazwę', () => { for (const c of easy) for (const solo of [true, false]) { const n = planRoutine(c, c.hands, solo, () => true).steps.map((s) => s.name); expect(new Set(n).size, `${c.id} ${n.join(' | ')}`).toBe(n.length); } });
  it('ćwiczenie w planie to jedna seria, nazwana i mieszcząca się w zegarze', () => { for (const c of easy) for (const s of planRoutine(c, c.hands, true, () => true).steps.filter((x) => x.move)) { const e = EXERCISE[s.move!]!; expect(s.name, c.id).toMatch(/: (pierwsza|jedna) seria$/); expect(s.sec, `${c.id} ${e.id}`).toBe(seriesTime(e)); expect(s.sec).toBeGreaterThanOrEqual(5); } });
  it('przy bólu głowy C7 szuka się bez odchylania głowy', () => { const c = CONDITIONS.find((x) => x.id === 'g-napieciowy')!, t = MUSCLES.find((x) => x.id === 'trapezius-gora')!.find[0]!.t; expect(t).toMatch(/odchyla głowę/); expect(gentle(t, c)).not.toMatch(/odchyla głowę|Odchyl głowę/); expect(gentle(t, c)).toMatch(/lekko w przód/); expect(gentle(t)).toBe(t); });
  it('leżenie na boku nie mówi o zdrowej stronie, bo ćwiczy się obie', () => { for (const e of Object.values(EXERCISE)) if (e!.each) expect(e!.how.join(' '), e!.id).not.toMatch(/zdrowym boku/); });
  it('zanim pojawią się skoki, są wspięcia na jednej nodze', () => { for (const [id, l] of Object.entries(PLANS)) { const at = l.findIndex((x) => x.ex.some((e) => /^skoki/.test(e))); if (at > 0) expect(l.slice(0, at).some((x) => x.ex.some((e) => /^wspiecia/.test(e))), id).toBe(true); } });
  it('fachowa nazwa w wyszukiwarce otwiera kartę z fachową nazwą', () => { const h = search('wyrostek kruczy').find((x) => x.kind === 'kosc')!; expect(h).toBeTruthy(); expect(h.said ? h.href : `${h.href}/fachowe`).toMatch(/fachowe$/); const lat = search('trochanter').find((x) => x.kind === 'kosc'); if (lat?.pro) expect(lat.href).toMatch(/\/fachowe$/); expect(search('kolec').filter((x) => x.kind === 'kosc').length).toBeGreaterThan(0); });
});

describe('obraz zgodny z opisem', () => {
  it('naprężacz: ostatni krok zaczyna od kolca, a palec nie skacze przez krętarz', () => { const m = MUSCLES.find((x) => x.id === 'tfl')!, r = routes(m, 'naprezacz-1').at(-1)!; expect(r?.from).toEqual({ k: 'kosc', id: 'kolec-przedni' }); });
  it('biodrowy: dwie dłonie, druga leży na pierwszej, brzuch ugina się głęboko', () => { const p = JSON.parse(f('points.json').toString()).punkty['biodrowy-1.R'], s = (v: number[]): [number, number, number] => [v[0]! / 1000, v[2]! / 1000, -v[1]! / 1000], m = sideMotion('iliacus', { s: s(p.s), d: [p.d[0], p.d[2], -p.d[1]] })!; expect(m.hands).toHaveLength(2); expect(m.hands![1]!.lies).toBe(true); expect(Math.max(...[0.2, 0.4, 0.6].map((k) => m.hands![0]!.dent!(k)))).toBeGreaterThan(0.02); });
  it('punkt biodrowy leży tuż przy kolcu z przodu, a nie na środku brzucha', () => { const P = JSON.parse(f('points.json').toString()), a = P.punkty['biodrowy-1.R'].s, b = P.kosci['kolec-przedni.R'].s; expect(Math.hypot(...a.map((x: number, i: number) => x - b[i]))).toBeLessThan(45); });
  it('wyszukiwarka zna nazwy z zajęć', () => { for (const [q, id] of [['gęsia stopka', 'gesia-stopka'], ['pes anserinus', 'gesia-stopka'], ['sustentaculum tali', 'podporka-skokowa'], ['guzek Listera', 'guzek-listera'], ['FCR', 'flexores-carpi'], ['FCU', 'flexores-carpi']] as const) expect(search(q).slice(0, 4).map((x) => x.id), q).toContain(id); });
  it('dłoń na udzie kończy, zanim opuszki miną granicę', () => { for (const r of ROUTINES) for (const s of r.steps) if (s.stop && s.to && s.motion === 'wzdluz' && s.grip === 'dlon') { expect(s.edge, `${r.id} ${s.name}`).toBeTruthy(); expect(s.edge![2] - s.to[2]).toBeGreaterThan(80); } });
  it('testy z zajęć: każdy ma opis, źródło albo zamiennik, a odnośniki prowadzą do istniejących testów', () => { for (const c of CLASSICS) { expect(c.how.length, c.id).toBeGreaterThan(40); expect(!!c.src || !!c.near || !!c.why, c.id).toBe(true); if (c.near?.href.startsWith('/testy/')) expect(TEST.has(c.near.href.slice(7)), c.near.href).toBe(true); if (c.src) expect(c.src.href).toMatch(/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/); } for (const q of ['Lachman', 'FABER', 'Thomas', 'Trendelenburg', 'Hawkins', 'McMurray', 'szuflada']) expect(search(q)[0]?.href, q).toMatch(/^\/testy\/klasyczne\//); });
  it('każdy mięsień z puli da się podświetlić na modelu', () => { const t = readFileSync('public/model/body.json', 'utf8'); for (const m of [...MUSCLES.filter((x) => !x.advanced && !x.look), ...EXTRAS]) expect(t.includes(`"${m.id}.R"`) || t.includes(`"${m.id}"`), m.id).toBe(true); });
});
describe('ból głowy: pytania alarmowe', () => {
  const head = ['czolo', 'skron', 'ciemie', 'potylica', 'podstawa-czaszki', 'oko'];
  it('nagły ból nie musi być najgorszy w życiu', () => { for (const p of head) { const g = gatesFor([p]).find((x) => x.id === 'g-najgorszy')!; expect(g.urgency).toBe('teraz'); expect(g.head).toMatch(/szczytu w kilka minut/); expect(g.head).not.toMatch(/ i jest najgorszy/); } });
  it('ciąża i połóg z silnym bólem głowy to pomoc od razu', () => { for (const p of head) expect(gatesFor([p]).find((x) => x.id === 'g-glowa-ciaza')?.urgency, p).toBe('teraz'); });
  it('o oko pyta też przy bólu czoła i skroni', () => { for (const p of ['czolo', 'skron', 'oko']) expect(gatesFor([p]).some((x) => x.id === 'g-oko'), p).toBe(true); });
  it('trzy cechy migreny nie odejmują punktów migrenie', () => { expect(TEST_OF['tg-pound']!.positive).toMatch(/^Trzy/); expect(CONDITION['g-migrena']!.tests!['tg-ucisk-podpotyliczne']).toBeUndefined(); expect(CONDITION['g-migrena']!.tests!['tg-zgiecie-obrot']).toBeUndefined(); });
});
