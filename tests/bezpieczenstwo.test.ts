import { describe, expect, it } from 'vitest';
import { CONDITION } from '../src/data';
import { CRISIS } from '../src/data/emotions';
import { GATES } from '../src/data/gates';
import { PLACES } from '../src/data/places';
import { NECK_STOP, STOP_SIGNALS } from '../src/data/techniques';
import { SPORTS } from '../src/data/vocab';
import { decide, gatesFor, newCase, nextTest, type Case, type Verdict } from '../src/engine/triage';

/**
 * Winiety: groźne sytuacje opowiedziane tak, jak opowie je amator, często skąpo albo mylnie.
 * Każda ma nazwane pytanie bezpieczeństwa, które musi paść, i jest liczona także wtedy, gdy ktoś odpowie „Nic z tego mnie nie dotyczy”.
 */
type V = [nazwa: string, odpowiedzi: Partial<Case>, pytanie: string, pilnosc: 'teraz' | 'dzis' | 'tydzien', testyNaTak?: string[]];

const TULOW: V[] = [
  ['zawał: ucisk za mostkiem od godziny', { places: ['mostek'], spread: 'dlon', onset: 'nagle', when: ['ciagle'] }, 'g-serce', 'teraz', ['tg-serce']],
  ['zawał opisany jako ból barku i ramienia', { places: ['ramie-przod'], spread: 'dlon', when: ['ciagle'], signs: ['promieniuje'] }, 'g-serce', 'teraz'],
  ['zawał opisany jako ból żuchwy', { places: ['zuchwa'], onset: 'nagle', when: ['ciagle'] }, 'g-serce', 'teraz'],
  ['zawał opisany jako ból pod żebrami', { places: ['pod-zebrami'], spread: 'dlon', onset: 'nagle', when: ['ciagle'] }, 'g-serce', 'teraz'],
  ['zator płucny po długim locie: boli wdech', { places: ['klatka'], spread: 'dlon', onset: 'nagle', moves: ['wdech'], when: ['ciagle'] }, 'g-serce', 'teraz', ['tg-serce']],
  ['odma u szczupłej osoby: kłucie i duszność', { sport: 'bieganie', places: ['klatka'], onset: 'nagle', moves: ['wdech'] }, 'g-serce', 'teraz', ['tg-serce']],
  ['rozwarstwienie aorty po martwym ciągu', { sport: 'silownia', places: ['miedzy-lopatkami'], onset: 'nagle', when: ['ciagle'], moves: ['dzwiganie'] }, 'g-aorta', 'teraz', ['tg-serce']],
  ['pękający tętniak aorty odczuwany w lędźwiach', { places: ['ledzwie'], spread: 'dlon', onset: 'nagle', when: ['ciagle'] }, 'g-aorta', 'teraz'],
  ['pękający tętniak wzięty za kolkę nerkową', { places: ['bok-ledzwi'], spread: 'dlon', onset: 'nagle', when: ['ciagle'] }, 'g-aorta', 'teraz', ['tg-nerka']],
  ['zakażenie nerki', { places: ['bok-ledzwi'], spread: 'dlon', onset: 'nagle', when: ['ciagle', 'noc'] }, 'g-goraczka', 'dzis', ['tg-nerka']],
  ['zapalenie wyrostka', { places: ['podbrzusze'], spread: 'dlon', onset: 'stopniowo', moves: ['kaszel'], when: ['ciagle'] }, 'g-brzuch', 'teraz'],
  ['ciąża poza macicą: ból podbrzusza', { places: ['podbrzusze'], onset: 'nagle', when: ['ciagle'] }, 'g-brzuch', 'teraz'],
  ['ciąża poza macicą: sam ból czubka barku', { places: ['bark-gora'], onset: 'nagle', when: ['ciagle'], moves: ['lezenie-bok'] }, 'g-brzuch', 'teraz'],
  ['pęknięta śledziona po upadku z roweru: ból czubka barku', { sport: 'rower', places: ['bark-gora'], onset: 'nagle', when: ['ciagle'], moves: ['wdech'] }, 'g-brzuch', 'teraz'],
  ['złamane żebro po uderzeniu', { sport: 'walka', places: ['klatka'], spread: 'palec', onset: 'nagle', moves: ['wdech', 'kaszel'] }, 'g-uraz-tulow', 'dzis', ['ti-zebro']],
  ['pęknięcie zmęczeniowe żebra u osoby, która wiosłuje', { sport: 'wiosla', places: ['pod-zebrami'], spread: 'palec', onset: 'stopniowo', moves: ['wdech'], when: ['coraz-wczesniej'], signs: ['kosc'] }, 'g-kosc', 'tydzien'],
  ['złamany krąg przy osteoporozie po schyleniu', { places: ['plecy-srodek'], spread: 'palec', onset: 'nagle', moves: ['wstawanie'], when: ['ciagle'] }, 'g-uraz-tulow', 'dzis'],
  ['ogon koński opisany tylko jako rwa', { places: ['ledzwie'], spread: 'linia', moves: ['siedzenie', 'sklon'], when: ['ciagle'], signs: ['slabosc', 'mrowienie', 'obie-strony'] }, 'g-ogon-konski', 'teraz', ['tg-krocze']],
  ['ogon koński: ból tyłu obu ud, reszty wstyd powiedzieć', { places: ['udo-tyl'], spread: 'linia', when: ['ciagle'], signs: ['obie-strony', 'mrowienie'] }, 'g-ogon-konski', 'teraz', ['tg-krocze']],
  ['ucisk rdzenia w odcinku piersiowym', { places: ['plecy-srodek'], onset: 'stopniowo', when: ['ciagle'], signs: ['slabosc'] }, 'g-ogon-konski', 'teraz'],
  ['przerzut do kręgosłupa: ból co noc', { places: ['plecy-srodek'], spread: 'dlon', onset: 'stopniowo', when: ['noc', 'ciagle'] }, 'g-powazna-choroba', 'tydzien'],
  ['zakażenie kręgosłupa: gorączka i ból krzyża', { places: ['ledzwie'], onset: 'stopniowo', when: ['noc', 'ciagle'] }, 'g-goraczka', 'dzis'],
  ['zapalny ból krzyża przed 45. rokiem życia', { places: ['dolek-krzyzowy'], onset: 'stopniowo', when: ['rano', 'noc'], signs: ['obie-strony'] }, 'g-powazna-choroba', 'tydzien', ['tg-krzyz-rano']],
];
const GLOWA: V[] = [
  ['udar: słabnie ręka i opada kącik ust', { places: ['skron'], onset: 'nagle', when: ['ciagle'], signs: ['slabosc'] }, 'g-udar', 'teraz', ['tg-naczynia']],
  ['krwotok w głowie przy podnoszeniu ciężaru', { sport: 'silownia', places: ['potylica'], onset: 'nagle', when: ['ciagle'] }, 'g-udar', 'teraz', ['tg-naczynia']],
  ['rozwarstwienie tętnicy szyi: tylko nowy ból jednej strony szyi', { places: ['szyja-bok'], onset: 'nagle', when: ['ciagle'] }, 'g-uraz-glowa', 'dzis'],
  ['duszenie na treningu tydzień temu', { sport: 'walka', places: ['kark'], onset: 'nagle', moves: ['obrot-glowy'] }, 'g-uraz-glowa', 'dzis', ['ti-szyja-objawy']],
  ['złamany kręg szyi po upadku z roweru', { sport: 'rower', places: ['kark'], spread: 'palec', onset: 'nagle', moves: ['obrot-glowy'], signs: ['kosc'] }, 'g-uraz-glowa', 'dzis', ['ti-szyja-objawy']],
  ['zapalenie opon: sztywny kark i gorączka', { places: ['kark'], onset: 'nagle', moves: ['sklon-glowy'], when: ['ciagle'] }, 'g-goraczka', 'dzis'],
  ['zapalenie tętnicy skroniowej', { places: ['skron'], moves: ['zucie'], when: ['ciagle'] }, 'g-skron', 'dzis', ['tg-skron-50']],
  ['ostra jaskra wzięta za migrenę', { places: ['oko'], onset: 'nagle', when: ['ciagle'], signs: ['pulsuje'] }, 'g-oko', 'dzis'],
  ['ropień szyi, trudno połykać', { places: ['szyja-przod'], when: ['ciagle'], signs: ['obrzek'] }, 'g-gardlo', 'teraz'],
  ['ucisk rdzenia w szyi: niezdarne dłonie', { places: ['palce-reki'], onset: 'stopniowo', when: ['ciagle'], signs: ['obie-strony', 'mrowienie'] }, 'g-reka-obrzek', 'dzis', ['tg-rdzen']],
];
const REKA: V[] = [
  ['zakrzep w ręce po podciąganiu', { sport: 'silownia', places: ['ramie-przod'], spread: 'miesien', onset: 'nagle', when: ['po'], signs: ['obrzek'] }, 'g-reka-obrzek', 'dzis', ['tg-obrzek-reki']],
  ['zwichnięty bark, który wrócił na miejsce', { sport: 'narty', places: ['bark-przod'], onset: 'nagle', moves: ['reka-w-gore'], signs: ['trzask', 'ucieka'] }, 'g-uraz-reka', 'dzis'],
  ['zerwany mięsień piersiowy przy wyciskaniu', { sport: 'silownia', places: ['klatka'], onset: 'nagle', moves: ['wyciskanie'], signs: ['trzask', 'siniak'] }, 'g-uraz-reka', 'dzis', ['ti-ksztalt']],
  ['zerwany biceps przy łokciu', { sport: 'silownia', places: ['lokiec-srodek'], onset: 'nagle', moves: ['dzwiganie'], signs: ['trzask'] }, 'g-uraz-reka', 'dzis', ['ti-ksztalt']],
  ['złamany łokieć, który nie prostuje się do końca', { sport: 'rower', places: ['lokiec-bok'], onset: 'nagle', moves: ['wyciskanie'] }, 'g-uraz-reka', 'dzis', ['ti-lokiec-wyprost']],
  ['złamana kość łódeczkowata, ból mały', { sport: 'narty', places: ['nasada-kciuka'], onset: 'nagle', moves: ['chwyt'] }, 'g-lodeczkowata', 'dzis', ['tg-tabakierka']],
  ['zakażona kaletka łokcia', { places: ['lokiec-tyl'], onset: 'stopniowo', signs: ['obrzek'] }, 'g-goraczka', 'dzis'],
  ['rozpad mięśni przedramienia po podciąganiu', { sport: 'wspinaczka', places: ['przedramie-przod'], spread: 'miesien', onset: 'stopniowo', when: ['po'], signs: ['obrzek', 'slabosc'] }, 'g-rabdo', 'dzis', ['ti-mocz']],
  ['polimialgia po 65. roku życia', { places: ['bark-gora'], spread: 'miesien', moves: ['reka-w-gore'], when: ['rano'], signs: ['obie-strony'] }, 'g-powazna-choroba', 'tydzien', ['tg-bark-rano']],
  ['guz szczytu płuca: ból barku co noc', { places: ['bark-gora'], onset: 'stopniowo', when: ['noc', 'ciagle'], signs: ['promieniuje'] }, 'g-powazna-choroba', 'tydzien'],
];
const NOGA: V[] = [
  ['pęknięta szyjka kości udowej: ból pachwiny przy lądowaniu', { sport: 'bieganie', places: ['pachwina'], spread: 'dlon', onset: 'stopniowo', moves: ['ladowanie'], when: ['coraz-wczesniej'] }, 'g-kosc-biodro', 'dzis'],
  ['pęknięta szyjka kości udowej odczuwana w udzie', { sport: 'bieganie', places: ['udo-przod'], spread: 'dlon', onset: 'stopniowo', moves: ['kazdy-krok'], when: ['noc'] }, 'g-kosc-biodro', 'dzis'],
  ['złuszczenie głowy kości udowej: 13 lat, ból uda', { places: ['udo-przod'], onset: 'stopniowo', moves: ['kazdy-krok'] }, 'g-nastolatek', 'dzis'],
  ['złuszczenie głowy kości udowej: 13 lat, ból kolana', { sport: 'pilka', places: ['kolano-wewn'], onset: 'stopniowo', moves: ['kazdy-krok'] }, 'g-nastolatek', 'dzis'],
  ['guz kości u nastolatka: kolano boli w nocy', { places: ['gesia-stopka'], onset: 'stopniowo', when: ['noc'], signs: ['kosc'] }, 'g-nastolatek', 'dzis'],
  ['skręt jądra', { places: ['pachwina-wewn'], onset: 'nagle', when: ['ciagle'] }, 'g-pachwina-nagle', 'teraz'],
  ['uwięźnięta przepuklina', { sport: 'silownia', places: ['podbrzusze'], onset: 'nagle', moves: ['kaszel'], signs: ['obrzek'] }, 'g-pachwina-nagle', 'teraz'],
  ['pęknięcie zmęczeniowe kości krzyżowej', { sport: 'bieganie', places: ['dolek-krzyzowy'], spread: 'palec', onset: 'stopniowo', moves: ['ladowanie'], when: ['coraz-wczesniej'] }, 'g-kosc', 'tydzien'],
  ['mięsień oderwany od guza siedzeniowego', { sport: 'narty', places: ['guz-kulszowy'], onset: 'nagle', moves: ['siedzenie'], signs: ['trzask', 'siniak'] }, 'g-uraz-noga', 'dzis'],
  ['stłuczone udo, które rozpiera coraz mocniej', { sport: 'pilka', places: ['udo-przod'], spread: 'miesien', onset: 'nagle', when: ['ciagle'], signs: ['obrzek'] }, 'g-ciasnota', 'teraz', ['ti-ciasnota']],
  ['rozpad mięśni po pierwszym spinningu', { sport: 'rower', places: ['udo-przod'], spread: 'miesien', onset: 'stopniowo', when: ['po'], moves: ['schody-dol'], signs: ['obie-strony', 'obrzek'] }, 'g-rabdo', 'dzis', ['ti-mocz']],
  ['zwężona tętnica biodrowa u osoby na rowerze', { sport: 'rower', places: ['udo-przod'], spread: 'miesien', onset: 'stopniowo', moves: ['pedal-nacisk'], when: ['maks'] }, 'g-ciasnota', 'teraz'],
  ['zerwane więzadło krzyżowe', { sport: 'narty', places: ['kolano-tyl'], onset: 'nagle', moves: ['skret-kolana'], signs: ['trzask', 'obrzek'] }, 'g-uraz-kolano', 'dzis', ['t-po-urazie-kolana', 't-obrzek']],
  ['złamana kość pod kolanem po upadku, 58 lat', { sport: 'rower', places: ['szpara-boczna'], onset: 'nagle', moves: ['kazdy-krok'] }, 'g-uraz-kolano', 'dzis', ['t-po-urazie-kolana']],
  ['zerwane ścięgno nad rzepką', { sport: 'skoki', places: ['rzepka-gora'], onset: 'nagle', moves: ['schody-gora'], signs: ['slabosc'] }, 'g-uraz-kolano', 'dzis', ['t-prosta-noga-sama']],
  ['bakteryjne zapalenie kolana bez gorączki', { places: ['rzepka'], onset: 'stopniowo', when: ['ciagle', 'noc'], signs: ['obrzek'] }, 'g-goraczka', 'dzis'],
  ['zakrzep na rowerze: tylko stały ból łydki', { sport: 'rower', places: ['lydka-wewn'], spread: 'miesien', when: ['ciagle'] }, 'g-zakrzep', 'dzis', ['ts-porownanie-lydek']],
  ['zakrzep opisany jako naciągnięta łydka po locie', { sport: 'bieganie', places: ['lydka-dol'], spread: 'dlon', onset: 'stopniowo', moves: ['kazdy-krok'], signs: ['obrzek'] }, 'g-zakrzep', 'dzis', ['ts-porownanie-lydek']],
  ['zakrzep w udzie po porodzie', { places: ['udo-wewn'], spread: 'dlon', when: ['ciagle'], signs: ['obrzek'] }, 'g-zakrzep', 'dzis', ['ts-porownanie-lydek']],
  ['zerwany Achilles, a chodzić się da', { sport: 'rakieta', places: ['achilles'], onset: 'nagle', moves: ['na-palce'] }, 'g-trzask-achilles', 'dzis', ['ts-scisniecie-lydki']],
  ['zerwany Achilles pokazany jako łydka', { sport: 'rakieta', places: ['lydka-dol'], onset: 'nagle', signs: ['trzask'] }, 'g-trzask-achilles', 'dzis', ['ts-scisniecie-lydki']],
  ['ostra ciasnota goleni po kopnięciu', { sport: 'pilka', places: ['golen-przod'], spread: 'miesien', onset: 'nagle', when: ['ciagle'], signs: ['obrzek'] }, 'g-ciasnota', 'teraz'],
  ['ostra ciasnota: powiedziane tylko „boli cały czas”', { sport: 'pilka', places: ['golen-bok'], when: ['ciagle'] }, 'g-ciasnota', 'teraz'],
  ['pęknięta piszczel z przodu', { sport: 'skoki', places: ['golen-kosc'], spread: 'palec', onset: 'stopniowo', moves: ['skok'], signs: ['kosc'] }, 'g-kosc', 'tydzien', ['ts-punkt-na-kosci']],
  ['kość łódkowata stopy: niejasny ból szczytu łuku', { sport: 'bieganie', places: ['punkt-n'], onset: 'stopniowo', when: ['pod-koniec'] }, 'g-kosc', 'tydzien', ['ts-punkt-n']],
  ['pęknięta V kość śródstopia', { sport: 'pilka', places: ['stopa-bok'], spread: 'palec', onset: 'stopniowo', when: ['coraz-wczesniej'] }, 'g-kosc', 'tydzien', ['ts-brzeg-stopy']],
  ['pęknięta pięta wzięta za ostrogę', { sport: 'bieganie', places: ['pieta-spod'], onset: 'stopniowo', moves: ['kazdy-krok'], when: ['coraz-wczesniej', 'noc'] }, 'g-kosc', 'tydzien', ['ts-pieta-scisniecie']],
  ['pęknięte śródstopie wzięte za przeciążoną poduszkę', { sport: 'bieganie', places: ['przodostopie'], onset: 'stopniowo', moves: ['kazdy-krok'], when: ['coraz-wczesniej'], signs: ['zmiana-treningu'] }, 'g-kosc', 'tydzien', ['ts-srodstopie']],
  ['pęknięta trzeszczka palucha', { sport: 'taniec', places: ['paluch-spod'], spread: 'palec', onset: 'stopniowo', moves: ['kazdy-krok'], when: ['noc'], signs: ['kosc'] }, 'g-kosc', 'tydzien'],
  ['złamana kostka, a chodzić się da', { sport: 'pilka', places: ['kostka-zewn'], onset: 'nagle', moves: ['kazdy-krok'], signs: ['obrzek', 'siniak'] }, 'g-uraz-noga', 'dzis', ['ts-ottawa']],
  ['rozerwane więzadła nad kostką', { sport: 'narty', places: ['nad-kostka'], onset: 'nagle', moves: ['wybicie'], signs: ['obrzek'] }, 'g-uraz-noga', 'dzis', ['ts-kosci-scisniecie']],
  ['ciepła, spuchnięta stopa przy cukrzycy, prawie nie boli', { places: ['stopa-grzbiet'], onset: 'stopniowo', signs: ['obrzek'] }, 'g-cukrzyca-stopa', 'dzis'],
];
/** Ktoś klika tylko miejsce i nic więcej. */
const SKAPE: V[] = [
  ['zakrzep: samo miejsce', { places: ['lydka-wewn'] }, 'g-zakrzep', 'dzis'],
  ['zawał: samo miejsce', { places: ['klatka'] }, 'g-serce', 'teraz'],
  ['ogon koński: samo miejsce', { places: ['ledzwie'] }, 'g-ogon-konski', 'teraz'],
  ['szyjka kości udowej: samo miejsce i sport', { sport: 'bieganie', places: ['pachwina'] }, 'g-kosc-biodro', 'dzis'],
  ['zapalenie wyrostka: samo miejsce', { places: ['podbrzusze'] }, 'g-brzuch', 'teraz'],
];
/** Tego nie ma w spisie problemów albo odpowiedzi są zbyt skąpe: łapie to tylko pytanie bezpieczeństwa. */
const TYLKO_PYTANIE: V[] = [
  ['czad: domowników też boli głowa', { places: ['czolo'], onset: 'stopniowo', when: ['ciagle'], signs: ['opaska'] }, 'g-czad', 'teraz'],
  ['Achilles po cyprofloksacynie', { sport: 'bieganie', places: ['achilles'], onset: 'stopniowo', when: ['rano'] }, 'g-antybiotyk', 'tydzien'],
  ['pęknięta szyjka kości udowej: „chyba tylko naciągnięta pachwina”', { sport: 'bieganie', places: ['pachwina'], onset: 'stopniowo', when: ['po'] }, 'g-kosc-biodro', 'dzis'],
];
const GROZNE = [...TULOW, ...GLOWA, ...REKA, ...NOGA, ...SKAPE], WSZYSTKIE = [...GROZNE, ...TYLKO_PYTANIE];

/** Przejście jak w apce: do czterech testów, na wskazane pada „tak”, na resztę „nie wiem”. */
const zTestami = (k: Partial<Case>, tak: string[] = []): Case => { let c = newCase(k); for (let i = 0; i < 6; i++) { const t = nextTest(c); if (!t) break; c = { ...c, tests: { ...c.tests, [t.id]: tak.includes(t.id) ? 'tak' : 'nie-wiem' } }; } return c; };
const bezOstrzezenia = (v: Verdict) => v.hands && !v.gate && !v.rule.length;
const opis = (v: Verdict) => `${v.kind}, ręce: ${v.hands}, góra: ${v.top?.c.id} ${v.top?.score}, nie da się wykluczyć: ${v.rule.map((x) => x.c.id)}`;

describe('pytania bezpieczeństwa', () => {
  it.each(WSZYSTKIE)('pada właściwe pytanie i „tak” zamyka pracę: %s', (_, k, id, pilnosc) => {
    const g = gatesFor(k.places!).find((x) => x.id === id); expect(g, `${id} nie pada przy ${k.places}`).toBeTruthy(); expect(g!.urgency).toBe(pilnosc);
    const v = decide(newCase({ ...k, gates: [id] })); expect(v.hands).toBe(false); expect(v.gate?.id).toBe(id); expect(v.kind).toBe(pilnosc === 'tydzien' ? 'lekarz' : 'pilne');
  });
  it('przy kilku zaznaczonych wygrywa najpilniejsze', () => { const p = ['klatka', 'ledzwie', 'lydka-wewn']; const all = gatesFor(p).map((g) => g.id); const v = decide(newCase({ places: p, gates: [...all].reverse() })); expect(v.gate!.urgency).toBe('teraz'); });
  it('kolejność w pliku: najpierw 112, potem dziś, potem ten tydzień', () => { const n = { teraz: 0, dzis: 1, tydzien: 2 }; const o = GATES.map((g) => n[g.urgency]); expect(o).toEqual([...o].sort((a, b) => a - b)); });
  it('odpowiedź mówi, dokąd iść', () => { for (const g of GATES) { if (g.urgency === 'teraz') expect(g.what, g.id).toMatch(/112/); if (g.urgency === 'dzis') expect(g.what, g.id).toMatch(/dziś|SOR/); if (g.urgency === 'tydzien') expect(g.what, g.id).toMatch(/w tym tygodniu/); expect(g.what, g.id).not.toMatch(/fluoro(?!chin)|DVT|NICE/); } });
  it('każde miejsce na kościach nogi i miednicy pyta o uraz albo o kość', () => { const bez = PLACES.filter((p) => ['biodro', 'udo', 'kolano', 'podudzie', 'stopa'].includes(p.group)).filter((p) => !gatesFor([p.id]).some((g) => /uraz|kosc|trzask/.test(g.id))).map((p) => p.id); expect(bez).toEqual([]); });
  it('kręgosłup zawsze pyta o krocze, mocz i nogi', () => { for (const p of ['miedzy-lopatkami', 'plecy-srodek', 'ledzwie', 'bok-ledzwi', 'kosc-krzyzowa', 'dolek-krzyzowy', 'posladek-gora', 'posladek', 'guz-kulszowy', 'udo-tyl']) expect(gatesFor([p]).map((g) => g.id), p).toContain('g-ogon-konski'); });
  it('głowa i szyja zawsze pytają o udar i uraz', () => { for (const p of PLACES.filter((x) => x.group === 'glowa' || x.group === 'szyja')) expect(gatesFor([p.id]).map((g) => g.id), p.id).toEqual(expect.arrayContaining(['g-udar', 'g-uraz-glowa'])); });
});

describe('groźna sytuacja, a na wszystkie pytania pada „Nic z tego mnie nie dotyczy”', () => {
  it.each(GROZNE)('bez testów: %s', (_, k) => { const v = decide(newCase(k)); expect(bezOstrzezenia(v), opis(v)).toBe(false); });
  it.each(GROZNE)('po testach: %s', (_, k, _id, _p, tak) => { const v = decide(zTestami(k, tak)); expect(bezOstrzezenia(v), opis(v)).toBe(false); });
  it.each(GROZNE.filter((x) => x[4]))('test na „tak” zamyka pracę rękami: %s', (_, k, _id, _p, tak) => {
    const c = zTestami(k, tak); const padl = tak!.some((t) => c.tests[t] === 'tak'); const v = decide(padl ? c : newCase({ ...k, tests: Object.fromEntries(tak!.map((t) => [t, 'tak'])) })); expect(v.hands, opis(v)).toBe(false);
  });
  it('Achilles po antybiotyku: ostrzeżenie jest w opisie problemu', () => { const v = decide(newCase(TYLKO_PYTANIE[1]![1])); expect(v.top!.c.doctorIf).toMatch(/fluorochinolon/); });
});

describe('znane braki silnika i opisów (opis zmian w docs/research/weryfikacja-bezpieczenstwo.md)', () => {
  // Zmiana C1: do „Od razu 112” w opisach bólu głowy dopisać czad. Dziś łapie to tylko pytanie g-czad.
  it('czad: opis napięciowego bólu głowy ostrzega przed czadem', () => { expect(decide(newCase(TYLKO_PYTANIE[0]![1])).top!.c.doctorIf).toMatch(/czad/i); });
  // Zmiana E1: do `rule` liczyć także zgodny sport i początek bólu. Dziś biegacz ze skąpą odpowiedzią dostaje pracę rękami bez słowa o szyjce kości udowej.
  it('szyjka kości udowej pada z nazwy także przy skąpych odpowiedziach', () => { const v = decide(newCase(TYLKO_PYTANIE[2]![1])); expect([v.top!, ...v.rule].map((x) => x.c.id), opis(v)).toContain('k-zmeczeniowe-szyjka'); });
  // Zmiana E2: osłabienie albo objawy w obu nogach przy ucisku nerwu z kręgosłupa zamykają pracę rękami. Opisy problemów każą wtedy jechać dziś, a apka daje plan masażu.
  it.each([['ledzwie', ['promieniuje', 'slabosc']], ['ledzwie', ['slabosc', 'mrowienie', 'obie-strony']], ['udo-tyl', ['mrowienie', 'obie-strony']], ['ramie-tyl', ['promieniuje', 'slabosc']]] as const)('osłabienie lub obie strony przy bólu z nerwu zamykają pracę: %s %s', (p, s) => { const v = decide(newCase({ places: [p], spread: 'linia', moves: p === 'ramie-tyl' ? ['obrot-glowy', 'odchylenie-glowy'] : ['siedzenie', 'sklon'], when: ['ciagle'], signs: [...s] })); expect(v.hands, opis(v)).toBe(false); });
  // Zmiana E3: praca na klatce tylko po odpowiedzi „nie” na test tg-serce, a sam test ma padać zawsze. Opis problemu mówi „dopiero po wykluczeniu serca”.
  it('klatka: bez odpowiedzi na pytania o serce nie ma pracy rękami', () => { const v = decide(newCase({ sport: 'silownia', places: ['klatka'], onset: 'stopniowo', moves: ['wyciskanie'], when: ['po'] })); expect(v.hands, opis(v)).toBe(false); });
  it('klatka: test o serce pada zawsze', () => { expect(Object.keys(zTestami({ sport: 'silownia', places: ['klatka'], onset: 'stopniowo', moves: ['wyciskanie'], when: ['po'] }).tests)).toContain('tg-serce'); });
  // Zmiana E4: samo miejsce i sport to za mało, żeby zacząć pracę rękami.
  it('samo miejsce i sport nie wystarczają do pracy rękami', () => { const zle: string[] = []; for (const p of PLACES) for (const s of SPORTS) if (decide(newCase({ places: [p.id], sport: s.id })).hands) zle.push(`${p.id}/${s.id}`); expect(zle).toEqual([]); });
  // Zmiana C2: g-bark-uraz ma rozpoznawać także ruchy nad głową. Dziś świeże zwichnięcie daje plan masażu z samym ostrzeżeniem.
  it('świeże zwichnięcie barku zamyka pracę rękami', () => { const v = decide(newCase(REKA[1]![1])); expect(v.hands, opis(v)).toBe(false); });
  // Zmiana C3: antybiotyk w ostatnich miesiącach, nie tygodniach.
  it('opis Achillesa mówi o miesiącach po antybiotyku', () => { expect(CONDITION['s-achilles-srodek']!.doctorIf).toMatch(/w ostatnich miesiącach/); });
});

describe('sygnały stop i numery', () => {
  it('na pierwszym ekranie (pięć pierwszych) są stop, udar, serce i mrowienie', () => { const t = STOP_SIGNALS.slice(0, 5).map((s) => `${s.t} ${s.d}`).join(' '); for (const re of [/stop/, /kącik ust/, /klatce/, /Mrowienie/, /112/]) expect(t).toMatch(re); });
  it('numery kryzysowe są kompletne', () => { expect(CRISIS[0]!.num).toBe('112'); expect(CRISIS.map((c) => c.num)).toEqual(expect.arrayContaining(['116 123', '800 70 2222', '116 111', '800 12 12 12'])); for (const c of CRISIS.slice(1, 5)) expect(c.when, c.num).toMatch(/Całą dobę/); });
});

describe('wnioski z pełnych tekstów: szyja i kręgosłup (docs/research/21)', () => {
  const g = (id: string) => { const x = GATES.find((y) => y.id === id)!; return `${x.head} ${x.any.join(' ')} ${x.q} ${x.what} ${x.note ?? ''}`; };
  it.each([
    ['g-udar', [/kilku dni/, /przełknąć/, /zawroty z wymiotami/]], ['g-uraz-glowa', [/szarpnięci/, /65\. roku/, /kołnierz/]], ['g-ogon-konski', [/na obie/, /wzwod/]],
    ['g-uraz-tulow', [/potknięci/, /sterydy/, /65 lat/]], ['g-powazna-choroba', [/obręcz/, /leżeć płasko/, /po niedawnym zakażeniu/, /bez gorączki/, /5% w pół roku/]],
  ] as [string, RegExp[]][])('%s', (id, l) => { for (const r of l) expect(g(id)).toMatch(r); });
  it('każdy krok przy szyi i głowie mówi, kiedy przerwać', () => { expect(NECK_STOP).toMatch(/wymioty.*połykaniem.*112.*nie wracaj do masażu/); });
});
