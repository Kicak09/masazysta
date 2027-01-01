import { SOLO } from '../data/solotest';
import type { Condition, Gate, Group, Onset, Side, Sport, Spread, Test, Urgency } from '../types';
import { CONDITION, CONDITIONS, POINT_MUSCLE, TEST } from '../data';
import { GATES, IMPACT } from '../data/gates';
import { PLACE, roots } from '../data/places';
import type { Opt } from '../data/vocab';
import { daily } from '../data/biurko';
import { calfToday, groinLanding, mildRoot, hipToday, eachStep, freshInjury, history, irritable, odd, spotsFor, type Facts, type Irr } from './wywiad';

/** Odpowiedzi z wywiadu. Puste pole znaczy „nie wiem” i niczego nie odejmuje. */
export interface Case extends Facts { sport: Sport | null; side: Side; places: string[]; spread: Spread | null; onset: Onset | null; moves: string[]; when: string[]; signs: string[]; gates: string[]; tests: Record<string, 'tak' | 'nie' | 'nie-wiem'>;
  /** Pytania bezpieczeństwa, na które padło „nic z tego”. */
  clear?: string[];
  /** Boli kark: czy boli też głowa. Bez „tak” nie podajemy bólu głowy. */
  head?: boolean;
  /** Ból w nocy z boku biodra: tylko pod naciskiem, czy w każdej pozycji. */
  night?: 'bok' | 'kazda';
  /** Środek albo obie strony. Brak odpowiedzi: przy głowie, karku i krzyżu tak, gdzie indziej jedna strona. */
  both?: boolean;
  /** Nikt nie pomaga przy testach: tylko te, które da się zrobić samemu. */
  alone?: boolean;
  /** Dokładne miejsce stuknięcia. Znak zostaje tam, a nie na środku miejsca z listy. */
  dots?: Record<string, Dot>;
  /** Lekarz albo fizjoterapeuta już to obejrzał i pozwolił na masaż. */
  seen?: boolean }
/** `at` i `n` w metrach sceny, zawsze po prawej stronie ciała (x ujemne). `also`: miejsca, które leżą tuż obok palca. */
export interface Dot { at: [number, number, number]; n: [number, number, number]; also?: string[] }
const MIDDLE = new Set(['czolo', 'ciemie', 'potylica', 'podstawa-czaszki', 'kark', 'plecy-srodek', 'ledzwie']);
export const isBoth = (k: Case): boolean => k.both ?? (!!k.places[0] && (!!PLACE[k.places[0]]!.mid || [k.places[0], ...(PLACE[k.places[0]]!.as ?? [])].some((x) => MIDDLE.has(x))));
export const newCase = (p: Partial<Case> = {}): Case => ({ sport: null, side: 'R', places: [], spread: null, onset: null, moves: [], when: [], signs: [], gates: [], tests: {}, ...p });
export interface Match { c: Condition; score: number; why: string[]; place: number }
export type Fit = 'mocno' | 'dosc' | 'slabo';
export interface Verdict {
  kind: 'pilne' | 'lekarz' | 'praca' | 'nie-wiem';
  gate: Gate | null; top: Match | null; also: Match[]; rule: Match[]; fit: Fit;
  /** Czy apka pokaże pracę rękami. */
  hands: boolean; reason: string;
  /** Najpilniejszy termin z problemu na czele i tych, których nie da się wykluczyć. */
  soon?: Exclude<Urgency, 'sam'>;
  /** Jedno zdanie: dlaczego apka zamknęła pracę rękami, choć sam problem zwykle na nią pozwala. */
  because?: string;
  /** Masaż czeka tylko na badanie: ktoś, kto je ma za sobą, może to zaznaczyć. */
  waits?: boolean;
  /** Punkty z planu, które leżą na bolącym miejscu, choć opis każe je omijać. */
  drop?: string[];
  /** Płyn w kolanie: bez biegania i bez masażu, dopóki ktoś go nie obejrzy. */
  fluid?: boolean;
  /** Jak łatwo ból rozdrażnić: od tego zależy nacisk, liczba miejsc i ćwiczenia. */
  irr?: Irr;
  /** Pierwsze dni po urazie: masaż poczeka, a ruch bez bólu nie. */
  fresh?: boolean;
  /** Ile miejsc najwyżej na jeden raz. */
  spots?: number;
  /** Ból, który nie zachowuje się jak przeciążenie: do badania bez masażu i bez ćwiczeń siłowych. */
  odd?: boolean;
  /** Jak wyżej, ale przez mocny ból przy każdym kroku, a nie w spoczynku. */
  step?: boolean;
  /** Omijać trzeba wszystkie punkty, więc zostają same ćwiczenia. */
  bare?: boolean;
}

const dist = (a: string, b: string) => { const p = PLACE[a]!.at, q = PLACE[b]!.at; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
/** Trafienie w miejsce: 1–3 z reguły, a sąsiednie miejsce (ludzie wskazują niedokładnie) liczy się za połowę. */
/** Miejsce spoza opisów problemów bierze wagę od sąsiadów, do których jest najbliżej. */
const own = (c: Condition, p: string): number => c.places[p] ?? Math.max(0, ...(PLACE[p]!.as ?? []).map((q) => c.places[q] ?? 0), ...Object.entries(PLACE[p]!.mix ?? {}).map(([q, w]) => (c.places[q] ?? 0) * w));
export function placeWeight(c: Condition, places: string[], dots?: Record<string, Dot>): number {
  let best = 0; for (const p of places) { best = Math.max(best, own(c, p), ...(dots?.[p]?.also ?? []).map((q) => own(c, q) * 0.85)); if (!own(c, p)) for (const [q, w] of Object.entries(c.places)) if (PLACE[q]!.group === PLACE[p]!.group || dist(p, q) < 45) { const d = dist(p, q); if (d < 60) best = Math.max(best, w * 0.45); } } return best;
}
/** Problemy po urazie. Gdy ktoś zaprzeczył urazowi i nic innego za nim nie przemawia, nie straszymy SOR-em. */
const TRAUMA: Record<string, string[]> = {
  'g-uraz-reka': ['g-bark-uraz', 'i-lokiec-przeprost', 'i-zerwanie-sztanga', 'i-kciuk-narciarza', 'i-zebra-uraz'], 'g-lodeczkowata': ['g-lodeczkowata', 'i-kciuk-narciarza'], 'g-uraz-kolano': ['k-uraz-kolana', 'k-zerwany-wyprost', 'k-wiezadlo-poboczne'],
  'g-uraz-noga': ['s-wiezozrost', 's-zlamanie-kostki', 'k-oderwanie-kulszowe', 'i-stluczenie-uda'], 'g-trzask-achilles': ['s-achilles-zerwanie', 's-lydka-naderwanie'], 'g-uraz-tulow': ['i-zebra-uraz', 'g-kreg'], 'g-uraz-glowa': ['i-duszenie'],
};
/** Pytania o tętnice szyi i udar padają na samym początku. Gdy ktoś odpowie na oba „nie”, zwykły nagły ból karku nie dostaje już alarmu. */
export const denied = (id: string, k: Case): boolean => (id === 'i-duszenie' && !!k.clear?.includes('g-uraz-glowa')) || (id === 'g-naczynia' && !!k.clear?.includes('g-udar') && k.clear.includes('g-uraz-glowa') && !k.signs.includes('slabosc')) || !!k.clear?.some((g) => TRAUMA[g]?.includes(id)) && k.onset !== 'nagle' && !k.signs.some((x) => ['trzask', 'siniak'].includes(x));
/** Testy złożone z samych pytań. „Nie wiem” przy objawie alarmowym nie otwiera masażu. */
const ASKED: Record<string, string[]> = { 'tg-naczynia': ['g-udar', 'g-opony', 'g-uraz-glowa'], 'tg-krocze': ['g-ogon-konski'], 'tg-rdzen': ['g-reka-obrzek'], 'ti-szyja-objawy': ['g-uraz-glowa', 'g-udar'], 't-po-urazie-kolana': ['g-uraz-kolano'] };
const ALARM = new Set([...Object.keys(ASKED), 'tg-skron-50', 'tg-nerka']);
/** To samo pytanie padło już na początku i odpowiedź brzmiała „nic z tego”. Drugi raz nie pytamy. */
export const askedBefore = (t: string, k: Case): boolean => !(t in k.tests) && (t === 'tg-skron-50' ? !!k.clear?.some((g) => g === 'g-skron' || g === 'g-zuchwa-50') : !!ASKED[t]?.every((g) => k.clear?.includes(g)) && !(t === 't-po-urazie-kolana' && k.onset === 'nagle'));
const hit = (have: string[] | undefined, said: string[]) => said.filter((x) => have?.includes(x));

/** Problemy, które z definicji są bólem głowy. Ktoś, kto wskazał sam kark, nie powinien ich dostać. */
export const HEADACHE = new Set(['g-napieciowy', 'g-glowa-trapez', 'g-glowa-mos', 'g-glowa-ciemie', 'g-szyjnopochodny', 'g-migrena', 'g-neuralgia-potyliczna']);
export const headAsk = (places: string[]): boolean => { const g = groupsOf(places); return (g.includes('szyja') || roots(places).includes('bark-gora')) && !g.includes('glowa'); };
/** Opisy pisane tylko dla trenujących: bez sportu wygrywa ich ogólny odpowiednik. */
const SPORTY = new Set(['k-krzyz-sport', 'g-szyja-plywaka', 'g-szyja-kolarza']);
/** Kość pęka od powtarzanego obciążania. Bez sportu mówimy o niej dopiero, gdy boli przy obciążaniu nogi albo po trzymaniu w jednym punkcie w nocy. */
export const BONE = /zmeczeniowe|s-(piszczel|pieta|srodstopie)-zlamanie|s-lodkowata|s-piata-kosc|i-kregoszczelina|i-zebro-wioslarza/;
const LOAD = ['ladowanie', 'kazdy-krok', 'stanie-jedna', 'skok', 'wybicie', 'z-gorki', 'marsz', 'chodzenie'];
/** Opis, którego nazwa mówi o konkretnym objawie, wymaga, żeby ktoś ten objaw podał. */
const tested = (id: string) => (k: Case): boolean => Object.entries(k.tests).some(([t, r]) => r === 'tak' && (CONDITION[id]?.tests?.[t]?.[0] ?? 0) > 0);
const said = (...l: string[]) => (k: Case): boolean => [...k.signs, ...k.when, ...k.moves].some((x) => l.includes(x));
const nerve = (...l: string[]) => (k: Case): boolean => k.spread === 'linia' || said('mrowienie', 'promieniuje', 'slabosc', ...l)(k);
const NEEDS: Record<string, (k: Case) => boolean> = {
  ...Object.fromEntries(['k-rwa-kulszowa', 'k-rwa-udowa', 'g-rwa', 'g-korzen-szyjny', 'g-gorny-otwor', 'g-nerw-lokciowy', 's-kanal-stepu', 'k-meralgia', 'g-guyon'].map((x) => [x, nerve('obrzek')])),
  'g-ciesn': nerve('noc'), 'i-plecak': said('slabosc', 'mrowienie'), 'k-siodelko': (k) => k.sport === 'rower' || said('mrowienie')(k),
  'k-kolano-zabkarza': (k) => k.sport === 'plywanie' || said('zabka')(k), 'i-bark-miotacza': (k) => !daily(k.sport) || said('rzut', 'reka-w-gore')(k), 'i-palec-wspinacza': (k) => !daily(k.sport) || said('trzask', 'podciaganie', 'chwyt')(k),
  'k-lakotka-blokuje': said('blokuje', 'obrzek', 'ucieka', 'trzask'), 'k-dwuglowy-naderwanie': (k) => k.onset === 'nagle' || said('siniak', 'trzask')(k), 'g-polimialgia': (k) => said('obie-strony')(k) || k.when.includes('rano'),
  's-ciasnota-ostra': (k) => k.onset === 'nagle' || said('mrowienie', 'slabosc', 'obrzek')(k), 'g-rdzen-szyjny': said('slabosc', 'mrowienie', 'ucieka'), 'g-niestabilny-bark': (k) => k.onset === 'nagle' || said('ucieka', 'trzask', 'blokuje')(k), 'k-torbiel-bakera': said('obrzek', 'blokuje'),
  's-ciasnota-wysilkowa': (k) => !daily(k.sport) || said('staly-dystans', 'mrowienie')(k), 'k-pachwina-przepuklina': said('kaszel', 'dzwiganie'),
  'g-krzyz-zapalny': (k) => k.when.some((x) => x === 'noc' || x === 'rano') || k.tests['tg-krzyz-rano'] === 'tak',
  'g-krzyz-wyprost': (k) => k.moves.some((x) => ['odgiecie', 'motylek', 'rzut'].includes(x)) || k.tests['tg-przod-tyl'] === 'tak',
};
const unsaid = (c: Condition, k: Case): boolean => (NEEDS[c.id] ? !NEEDS[c.id]!(k) && !tested(c.id)(k) : BONE.test(c.id) && daily(k.sport) && !k.moves.some((x) => LOAD.includes(x)) && !k.signs.some((x) => x === 'kosc' || x === 'zmiana-treningu' || x === 'malo-energii') && !Object.entries(k.tests).some(([t, r]) => r === 'tak' && (c.tests?.[t]?.[0] ?? 0) > 0));
/** `asking`: lista pytań. Musi objąć też problemy, których typowego objawu nikt jeszcze nie podał, bo inaczej nie byłoby gdzie go zaznaczyć. */
export function score(c: Condition, k: Case, asking = false): Match | null {
  if (!asking && unsaid(c, k)) return null;
  if (c.id === 'g-tetnica-skroniowa' && k.head === false) return null;
  if ((HEADACHE.has(c.id) && !k.head && !groupsOf(k.places).includes('glowa')) || (SPORTY.has(c.id) && daily(k.sport))) return null;
  const place = placeWeight(c, k.places, k.dots); if (!place) return null; if (denied(c.id, k) && !Object.entries(k.tests).some(([t, r]) => r === 'tak' && (c.tests?.[t]?.[0] ?? 0) > 0)) return null; let s = place * 1.6; const why: string[] = [];
  // „Tylko gdy na tym leżę” to ból od ucisku, nie ból nocny, który każe myśleć o pękniętej kości. Chyba że boli też lądowanie albo każdy krok.
  const lain = nightAsk(k) && k.night === 'bok' && !k.moves.some((x) => x === 'ladowanie' || x === 'kazdy-krok'), moves = lain && !k.moves.includes('lezenie-bok') ? [...k.moves, 'lezenie-bok'] : k.moves, when = lain ? k.when.filter((x) => x !== 'noc') : k.when;
  const m = hit(c.moves, moves), w = hit(c.when, when), g = hit(c.signs, k.signs);
  s += Math.min(6, m.length * 2) - Math.min(1.5, (moves.length - m.length) * 0.4); s += Math.min(4, w.length * 2) - Math.min(1, (when.length - w.length) * 0.4); s += Math.min(5, g.length * 2) - Math.min(1.5, (k.signs.length - g.length) * 0.5);
  why.push(...m.map((x) => `m:${x}`), ...w.map((x) => `w:${x}`), ...g.map((x) => `s:${x}`));
  if (k.spread && c.spread) s += c.spread.includes(k.spread) ? 1.2 : -1; if (k.onset && c.onset) s += c.onset === k.onset ? 1 : -2.2; if (k.sport && c.sports) s += c.sports.includes(k.sport) ? 1 : -0.8;
  for (const [t, r] of Object.entries(k.tests)) { const v = c.tests?.[t]; if (!v || r === 'nie-wiem') continue; s += r === 'tak' ? v[0] : v[1]; if ((r === 'tak' ? v[0] : v[1]) > 0) why.push(`t:${t}`); }
  for (const [t, v] of Object.entries(c.tests ?? {})) if (v[1] < 0 && askedBefore(t, k)) s += v[1];
  // Jedna spuchnięta łydka bez wyraźnego powodu: najpierw zakrzep, a rozpad mięśni tylko z drugą nogą albo ciemnym moczem.
  if (k.signs.includes('obrzek') && !k.signs.includes('obie-strony') && k.places.some(CALF) && k.onset !== 'nagle') { if (c.id === 's-zakrzep') s += 4; if (c.id === 'i-rabdo' && k.tests['ti-mocz'] !== 'tak') s -= 4; }
  // Które palce drętwieją, rozstrzyga, który nerw.
  const a = k.signs.includes('palce-4-5'), b = k.signs.includes('palce-1-3'); if (a !== b) { if (a && c.id === 'g-ciesn') s -= 5; if (b && (c.id === 'g-guyon' || c.id === 'g-nerw-lokciowy')) s -= 5; }
  const h = history(c, k); s += h.s; why.push(...h.why);
  if (c.key && !c.key.some((x) => k.signs.includes(x) || k.tests[x] === 'tak')) s -= 3.5;
  if (c.id === 'g-krzyz-zapalny' && !k.when.includes('noc') && k.tests['tg-krzyz-rano'] !== 'tak') s -= 3;   // sama poranna sztywność zdarza się przy zwykłym bólu krzyża
  // Stan nagły, którego objawom ktoś przed chwilą zaprzeczył: zostaje na liście „kiedy to coś poważnego”, ale nie wygrywa samym miejscem.
  if ((c.urgency === 'teraz' || c.urgency === 'dzis') && k.clear?.length && k.onset !== 'nagle' && !/^(g-klatka-pilne|g-brzuch-narzady)$/.test(c.id) && !why.some((x) => /^[st]:/.test(x))) s -= 4;
  return { c, score: Math.round(s * 10) / 10, why, place };
}
export const rank = (k: Case, all = CONDITIONS): Match[] => all.map((c) => score(c, k)).filter((x): x is Match => !!x).sort((a, b) => b.score - a.score);

export const groupsOf = (places: string[]): Group[] => [...new Set(places.map((p) => PLACE[p]!.group))];
export function gatesFor(at: string[], sport: Sport | null = null, head = false): Gate[] { const g = groupsOf(head ? [...at, 'potylica'] : at), places = roots(head ? [...at, 'potylica'] : at); return GATES.filter((x) => (!x.sports || (!!sport && x.sports.includes(sport))) && (x.groups === 'all' || x.groups.some((y) => g.includes(y))) && (!x.places || x.places.some((p) => places.includes(p)))); }
/** Tylko te odpowiedzi, które mają sens dla tego miejsca i sportu. Najpierw te, które coś rozróżniają. */
export function optionsFor(list: Opt[], k: Case, field: 'moves' | 'when' | 'signs'): Opt[] {
  const g = groupsOf(k.places), near = CONDITIONS.map((c) => score(c, { ...newCase(), places: k.places, ...(k.dots ? { dots: k.dots } : {}), sport: k.sport, ...(k.head ? { head: true } : {}) }, true)).filter((x): x is Match => !!x), none = daily(k.sport); const use = (id: string) => near.reduce((n, x) => n + (x.c[field]?.includes(id) ? x.place : 0), 0), own = (o: Opt) => (k.sport && o.sports?.includes(k.sport) ? 100 : 0);   // ruchy z własnego sportu zawsze są i zawsze na początku
  return list.filter((o) => !(none && o.day === null) && (o.groups === 'all' || o.groups.some((x) => g.includes(x))) && (!o.sports || !k.sport || o.sports.includes(k.sport)) && (!o.sports || !!k.sport)).map((o) => ({ o, n: use(o.id) + own(o) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).map((x) => x.o);
}

const grave = (c: Condition) => c.urgency !== 'sam';
const SOON: Record<Urgency, number> = { teraz: 0, dzis: 1, tydzien: 2, sam: 3 };
/** Ból klatki od mięśni: praca rękami dopiero po pytaniach o serce. */
const CHEST = 'g-sciana-klatki', HEART = 'tg-serce';
/** Ból od nerwu: nowe osłabienie albo objawy w obu nogach to już nie sprawa dla masażu. */
const NERVE = new Set(['g-rwa', 'k-rwa-kulszowa', 'k-rwa-udowa', 'g-korzen-szyjny', 'k-gruszkowaty']);
/** Kandydaci warci sprawdzenia: blisko czoła, a groźni z większym marginesem. */
export function candidates(k: Case): Match[] { const r = rank(k), top = r[0]?.score ?? 0; return r.filter((x, i) => i < 5 && x.score > top - 4 || (grave(x.c) && x.score > top - 5 && x.place >= 1)).slice(0, 9); }
/** Jedna łydka puchnie, a urazu nie było. Tego nie rozstrzyga żaden domowy test, więc bez masażu, bez biegu i dziś do lekarza. */
/** Rozciąganie „podczas skurczu” ma sens tylko wtedy, gdy wszystko wskazuje na kurcz. */
const CRAMP = 'ts-rozciagniecie-kurczu';
export const CLOT = 's-zakrzep'; const PAIR = 'ts-porownanie-lydek';
const leg = (p: string): boolean => p.startsWith('lydka') || !!PLACE[p]?.as?.some((x) => x.startsWith('lydka'));
function CALF(p: string): boolean { return leg(p) || p === 'kolano-tyl'; }
const puffy = (k: Case): boolean => k.places.some(CALF) && !k.signs.includes('obie-strony') && (k.signs.includes('obrzek') || k.tests[PAIR] === 'tak');
/** Nagły początek bez trzasku i bez siniaka nie dowodzi naderwania: co dziesiąta „naderwana łydka” w badaniu była zakrzepem. */
export const swollen = (k: Case): boolean => puffy(k) && (k.onset !== 'nagle' || !(k.signs.includes('trzask') || k.signs.includes('siniak')));
/** Następny test: ten, który najmocniej rozdziela kandydatów. Najpierw testy wykluczające coś groźnego. */
/** Mocno rozdrażnionego bólu nie sprawdza się czterema testami: po dwóch zostają tylko te, które wykluczają coś groźnego. */
export const testsFor = (k: Case): number => (irritable(k) === 'duza' ? 2 : 4);
export function nextTest(k: Case, max = 4): Test | null {
  const done = Object.keys(k.tests).filter((t) => !TEST[t]?.part).length, spare = done >= testsFor(k); if (done >= max || puffy(k)) return null;   // spuchniętej łydki nie ściskamy, nie szukamy na niej palcem i nie obciążamy
  const cs = candidates(k); if (!cs.length) return null; const first = cs[0]!.c; if ((first.urgency === 'teraz' || first.urgency === 'dzis') && Object.entries(k.tests).some(([t, a]) => a === 'tak' && (first.tests?.[t]?.[0] ?? 0) > 0)) return null;   // test potwierdził coś pilnego: dalsze sprawdzanie tylko opóźnia pomoc
  if (k.places.some(leg) && k.onset !== 'nagle' && !(PAIR in k.tests)) return TEST[PAIR]!; if (cs[0]!.c.id === CHEST && !(HEART in k.tests)) return TEST[HEART]!; const top = cs[0]!.score; let best: { t: Test; v: number } | null = null; const torn = k.onset === 'nagle' && k.signs.some((x) => x === 'siniak' || x === 'trzask');   // świeżo naderwanego mięśnia nie sprawdza się siłą
  for (const id of new Set(cs.flatMap((x) => Object.keys(x.c.tests ?? {})))) {
    if (id in k.tests || askedBefore(id, k)) continue; const t = TEST[id]!; if (torn && (k.places.some((p) => /^(udo-tyl|guz-kulszowy)/.test(p)) ? /opor|slr|zgarbiony|nordyc/.test(id) : /opor/.test(id)) && (/slr|zgarbiony/.test(id) || !cs.some((x) => grave(x.c) && (x.c.tests?.[id]?.[0] ?? 0) > 1))) continue; if (t.part || (id === CRAMP && cs[0]!.c.id !== 's-kurcz')) continue; if (k.alone && t.who === 'para' && !SOLO[id]) continue; if (spare && !cs.some((x) => grave(x.c) && (x.c.tests?.[id]?.[0] ?? 0) > 0)) continue; let v = 0; const pos = cs.map((x) => x.score + (x.c.tests?.[id]?.[0] ?? 0)), neg = cs.map((x) => x.score + (x.c.tests?.[id]?.[1] ?? 0)); const lead = (a: number[]) => { const s = [...a].sort((p, q) => q - p); return s[0]! - (s[1] ?? 0); };
    v = lead(pos) + lead(neg); cs.forEach((x) => { const w = x.c.tests?.[id]; if (!w) return; const near = Math.max(0.2, 1 - (top - x.score) / 5); v += near * (w[0] - w[1]) * 0.5; if (grave(x.c)) v += near * w[0] * 0.9; }); if (t.who === 'para' && !k.alone) v -= 0.4;
    if (!best || v > best.v) best = { t, v };
  }
  return best && best.v > 1.2 ? best.t : null;
}

/** Ten sam problem opisany przez dwa moduły (np. ogólny i sportowy). W wyniku pokazujemy tylko jeden. */
const TWINS: string[][] = [['g-krzyz', 'k-krzyz-sport'], ['g-rwa', 'k-rwa-kulszowa'], ['g-krzyz-wyprost', 'i-kregoszczelina'], ['k-biodrowo-ledzwiowy', 'i-biodro-tancerza'], ['s-piszczel-zlamanie', 'k-zmeczeniowe-piszczel'], ['s-zakwasy', 'i-zakwasy-gora']];
const twin = (a: string, b: string) => TWINS.some((t) => t.includes(a) && t.includes(b));
/** Bok biodra boli w nocy na dwa sposoby: tylko od leżenia na nim (ścięgna) albo zawsze (kość). Bez tej odpowiedzi nie ma planu biegania. */
const sideHip = (k: Case): boolean => k.places.some((p) => p === 'biodro-bok' || !!PLACE[p]?.as?.includes('biodro-bok') || (PLACE[p]?.mix?.['biodro-bok'] ?? 0) >= 0.5);
export const nightAsk = (k: Case): boolean => k.when.includes('noc') && sideHip(k) && !!k.sport && IMPACT.includes(k.sport);
/** Testy były do zrobienia, a żaden nie dostał odpowiedzi: pewność nie może być najwyższa. */
export const untested = (k: Case): boolean => !Object.values(k.tests).some((a) => a !== 'nie-wiem') && !!nextTest({ ...k, tests: {} });
/** Zaznaczono samo miejsce, bez tego, kiedy i przy czym boli. */
export const sparse = (k: Case): boolean => k.when.length + k.moves.length + k.signs.length < 2;
/** Opis każe omijać bolące miejsce. Wtedy punkt, który na nim leży, wypada z planu. */
export const apart = (c: Condition): boolean => /z dala od boles|Zostaw bolesne miejsce/.test(c.handsNote);
/** Środki tych punktów na skórze, prawa strona, w milimetrach. Zgodność z modelem pilnuje test. */
export const SPOT: Record<string, [number, number, number]> = { 'brzuchaty-1': [-58, 11.2, 320], 'brzuchaty-2': [-100, 12.3, 320], 'brzuchaty-3': [-50, 8, 280], 'plaszczkowaty-2': [-115, 3, 330], 'ramienno-promieniowy-1': [-261.2, -101.2, 1010], 'prostownik-nadgarstka-1': [-261.5, -55.5, 1005], 'przywodziciel-kciuka-1': [-283, -114.9, 758], 'dzwigacz-1': [-58, -3.9, 1385], 'dzwigacz-2': [-71.5, 7.1, 1369.5], 'trapez-2': [-59.6, -37.4, 1412.6], 'polkolcowy-1': [-17, -37.5, 1440] };
const sore = (k: Case, point: string): boolean => { const s = SPOT[point]; if (!s) return false; const far = k.spread === 'dlon' || k.spread === 'miesien' ? 50 : 35; return k.places.some((p) => { const d = k.dots?.[p]?.at, a = d ? [d[0] * 1000, -d[2] * 1000, d[1] * 1000] : PLACE[p]!.at; return Math.hypot(a[0]! - s[0], a[1]! - s[1], a[2]! - s[2]) < far; }); };
/** Staw, w którym zebrał się płyn, jest podrażniony od środka. Przeciążenie mięśnia albo pasma płynu nie robi, więc plan biegania na jutro byłby błędem. */
const wet = (v: Verdict, k: Case): Verdict => {
  const c = v.top?.c, knee = groupsOf(k.places).includes('kolano'); if (!c || !knee || v.kind === 'pilne' || !(k.tests['t-obrzek'] === 'tak' || k.signs.includes('obrzek')) || (c.id === 'k-kolano-zwyrodnienie' && daily(k.sport))) return v;
  return { ...v, kind: 'lekarz', fluid: true, fit: v.fit === 'mocno' ? 'dosc' : v.fit, hands: c.massage !== 'nie' && !!k.seen, waits: c.massage !== 'nie', soon: v.soon ?? 'tydzien', because: 'Mięsień ani pasmo nie robią płynu w kolanie. Robi go podrażniony staw: łąkotka, chrząstka albo świeży uraz. Najpierw niech ktoś to zbada, potem masaż.' };
};
export function decide(k: Case): Verdict {
  const v = settle(k), irr = irritable(k); return irr ? { ...v, irr, spots: spotsFor(k) } : v;
}
function settle(k: Case): Verdict {
  const v = wet(judge(k), k), c = v.top?.c;
  if (v.kind !== 'pilne' && !v.gate) {
    const land = groinLanding(k), calf = calfToday(k); if (calf || land || hipToday(k)) { const clot = calf ? rank(k).find((x) => x.c.id === CLOT) : undefined; const bad = calf || hipToday(k) || irritable(k) === 'duza' || k.about?.includes('kuleje') || k.signs.includes('malo-energii') || k.when.some((x) => x === 'noc' || x === 'ciagle'); if (!bad) return { ...v, kind: 'lekarz', hands: false, odd: true, step: true, soon: 'tydzien', waits: false, fit: 'slabo', because: 'Pachwina, która boli przy lądowaniu, to u osoby biegającej lub skaczącej możliwe pęknięcie zmęczeniowe, dopóki badanie go nie wykluczy. Umów wizytę w ciągu 1–3 dni. Do tego czasu bez biegania, podskoków i ćwiczeń. Zaczynasz utykać albo boli w nocy? Jedź dziś na SOR.' }; return { ...v, ...(clot ? { top: clot, also: v.top && v.top.c.id !== CLOT ? [v.top] : [] } : {}), kind: 'pilne', hands: false, soon: 'dzis', fit: 'slabo', because: calf ? 'Łydka boli stale i coraz mocniej, a urazu nie było. Najczęściej to mięsień, ale zakrzep wygląda tak samo, a rozróżnia je dopiero badanie. Do tego czasu bez masażu i bez biegania.' : land ? 'Głęboki ból z przodu biodra przy lądowaniu, bez jednego urazu, u kogoś, kto biega lub skacze, traktuje się jak możliwe pęknięcie zmęczeniowe, dopóki badanie go nie wykluczy. Do tego czasu bez biegania, podskoków i ćwiczeń.' : 'Biodro boli też w spoczynku i zmienia chód. Tak może się zachowywać pęknięta kość albo chory staw, a zwłoka szkodzi. Do badania nie obciążaj tej nogi.' }; }
  }
  // Narasta i nie cichnie w spoczynku: najpierw lekarz, nawet gdy reszta pasuje do przeciążenia.
  const strange = odd(k), step = !strange && eachStep(k);
  if ((strange || step) && (v.kind === 'praca' || (strange && v.kind === 'nie-wiem'))) { const may = v.kind === 'praca' && v.hands; if (k.seen && may) return { ...v, waits: true }; return { ...v, kind: 'lekarz', hands: false, odd: true, step, soon: 'tydzien', waits: may, ...(strange ? { fit: 'slabo' as const } : {}), because: strange ? `${k.trend === 'gorzej' ? 'Ból narasta i nie cichnie w spoczynku' : 'Ból jest mocny, stały i budzi w nocy'}. Zwykłe przeciążenie tak się nie zachowuje, więc najpierw niech zbada to lekarz.${k.ease?.includes('tabletka') ? ' To, że tabletka pomaga, niczego nie wyklucza.' : ''}` : 'Mocny i narastający ból przy każdym kroku może być początkiem pęknięcia zmęczeniowego kości. Najpierw badanie, potem masaż i trening.' }; }
  // Plecy od miesięcy, bez związku z jedzeniem: „ból z wnętrza brzucha” wygrywa tu samym miejscem i porą, a niczego konkretnego nie wiadomo.
  if (strange && v.kind === 'pilne' && !v.because && c?.id === 'g-brzuch-narzady' && (k.since === 'miesiace' || k.since === 'dlugo') && !k.moves.includes('posilek') && groupsOf(k.places).every((g) => g === 'plecy')) { const top = rank(k).find((x) => x.c.urgency === 'sam'); if (top) return { ...v, top, kind: 'lekarz', odd: true, fit: 'slabo', soon: 'tydzien', because: 'Ból nie cichnie w spoczynku i trwa od miesięcy. Zwykłe przeciążenie tak się nie zachowuje, więc najpierw niech zbada to lekarz. Dojdzie gorączka, wymioty albo silny ból brzucha? Jedź dziś na SOR.' }; }
  if (strange && v.kind === 'lekarz' && !v.hands) return { ...v, odd: true, fit: v.fit === 'mocno' ? 'dosc' : v.fit };
  if (!v.hands || !c || v.fluid) return v;
  if (freshInjury(k)) return { ...v, hands: false, fresh: true };
  const unsure = Object.entries(k.tests).find(([t, a]) => a === 'nie-wiem' && ALARM.has(t)); if (unsure) return { ...v, kind: 'lekarz', hands: false, because: `Test „${TEST[unsure[0]]!.name}” to pytania o coś poważnego, a odpowiedź brzmi „nie wiem”. Bez jasnej odpowiedzi nie pokażę masażu. Cofnij się i odpowiedz, a jeśli dalej nie masz pewności, zapytaj lekarza.` };
  if (!apart(c)) return v; const drop = c.hands.filter((p) => sore(k, p)); if (!drop.length) return v; return drop.length === c.hands.length ? { ...v, drop, hands: false, bare: true } : { ...v, drop };
}
function judge(k: Case): Verdict {
  const gate = gatesFor(k.places, k.sport, k.head).filter((g) => k.gates.includes(g.id)).sort((a, b) => SOON[a.urgency] - SOON[b.urgency])[0] ?? null; const all = rank(k), top = all[0] ?? null, r = all.filter((x) => x === top || !top || !twin(x.c.id, top.c.id)); const none: Verdict = { kind: 'nie-wiem', gate, top: null, also: [], rule: [], fit: 'slabo', hands: false, reason: 'Odpowiedzi nie pasują wyraźnie do niczego, co znam.' };
  if (gate) return { ...none, kind: gate.urgency === 'tydzien' ? 'lekarz' : 'pilne', reason: gate.title }; if (!top) return none;
  const clot = swollen(k) ? all.find((x) => x.c.id === CLOT) : undefined; if (clot) return { ...none, kind: 'pilne', top: clot, also: r.filter((x) => x !== clot).slice(0, 2), fit: 'dosc', reason: clot.c.name, soon: 'dzis', because: `${k.onset === 'nagle' ? 'Jedna łydka puchnie, a trzasku ani siniaka nie było.' : 'Jedna łydka puchnie, a urazu nie było.'} Tak samo wygląda naciągnięcie i zakrzep, a rozróżnia je dopiero badanie. Dlatego bez masażu i bez biegania, nawet jeśli reszta pasuje do przeciążenia.` };
  const lead = top.score - (r[1]?.score ?? 0); const against = Object.entries(k.tests).some(([t, a]) => a === 'nie' && (top.c.tests?.[t]?.[1] ?? 0) < 0);   // test, który mówi „raczej nie to”, odbiera najwyższą pewność
  // Najwyższa pewność tylko z dowodem: test, który odtworzył ból, albo objaw typowy dla tego problemu.
  const proof = top.why.some((w) => w[0] === 's') || Object.entries(k.tests).some(([t, a]) => a === 'tak' && (top.c.tests?.[t]?.[0] ?? 0) > 0);
  const done = Object.entries(k.tests).filter(([t]) => t in (top.c.tests ?? {})), miss = done.filter(([t, a]) => a === 'nie' && top.c.tests![t]![1] < 0).length >= 2 && !done.some(([, a]) => a === 'tak');   // żaden z zrobionych testów nie odtworzył bólu
  const fit: Fit = top.score >= 10 && lead >= 2 && !against && !miss && proof && !untested(k) ? 'mocno' : top.score >= 7 && !miss ? 'dosc' : 'slabo';
  // Groźny problem blisko czoła, którego nic nie potwierdza poza miejscem, nie blokuje pracy; potwierdzony dwiema odpowiedziami już tak.
  // Przy skąpych odpowiedziach pilny problem z tego samego miejsca i tak dostaje ostrzeżenie, gdy zgadza się sport albo początek bólu.
  const signsFor = (x: Match) => x.why.length + (k.sport && x.c.sports?.includes(k.sport) ? 1 : 0) + (k.onset && x.c.onset === k.onset ? 1 : 0);
  const rule = r.filter((x) => x !== top && grave(x.c) && x.score > top.score - 3 && (x.why.length >= 2 || (x.place >= 2 && x.c.urgency !== 'tydzien' && signsFor(x) >= 2))).slice(0, 3); const block = rule.filter((x) => x.score > top.score - 1.6 && x.why.length >= 2 && (x.c.urgency === 'teraz' || x.c.urgency === 'dzis' || x.c.massage === 'nie'));
  const also = r.filter((x) => x !== top && !rule.includes(x) && x.score > top.score - 3 && x.score > 4).slice(0, 2);
  const soonest = [top, ...block].map((x) => x.c.urgency).sort((a, b) => SOON[a] - SOON[b])[0]!, soon = soonest === 'sam' ? {} : { soon: soonest };
  const legs = k.signs.includes('obie-strony') && k.signs.some((x) => ['mrowienie', 'slabosc', 'promieniuje'].includes(x)) && groupsOf(k.places).some((x) => ['plecy', 'biodro', 'udo', 'podudzie'].includes(x));
  if (NERVE.has(top.c.id) && (legs || k.signs.includes('slabosc'))) return { kind: 'pilne', gate, top, also, rule, fit, hands: false, reason: top.c.name, soon: legs ? 'teraz' : 'dzis', because: legs ? 'Mrowienie, słabość lub ból schodzący do obu nóg naraz może znaczyć ucisk wielu nerwów w kręgosłupie. Liczą się godziny.' : 'Nowe osłabienie razem z bólem od nerwu trzeba sprawdzić jeszcze dziś, zanim ktoś zacznie masować.' };
  // Ból w nocy lub w spoczynku przy bieganiu i skakaniu: najpierw kość, dopiero potem mięśnie. Wyjątek: boczne biodro, które boli od leżenia na nim.
  const rest = k.when.includes('noc') && !!k.sport && IMPACT.includes(k.sport) && groupsOf(k.places).some((x) => ['biodro', 'udo', 'kolano', 'podudzie', 'stopa'].includes(x)) && !(k.night === 'bok' && sideHip(k)) && !(k.night === undefined && top.c.id === 'k-kretarz' && k.moves.includes('lezenie-bok')) && top.c.id !== 's-kurcz';
  if (rest && top.c.urgency === 'sam') return { kind: 'lekarz', gate, top, also, rule, fit, hands: false, reason: top.c.name, soon: soon.soon ?? 'tydzien', because: 'Boli w nocy lub w spoczynku. Zwykłe przeciążenie wtedy cichnie, więc najpierw trzeba wykluczyć pęknięcie zmęczeniowe kości.' };
  if (top.c.urgency === 'teraz' || top.c.urgency === 'dzis') return { kind: 'pilne', gate, top, also, rule, fit, hands: false, reason: top.c.name, ...soon };
  if (top.c.id === CHEST && k.tests[HEART] !== 'nie') return { kind: 'lekarz', gate, top, also, rule, fit, hands: false, reason: top.c.name, ...soon, ...(k.tests[HEART] === 'tak' ? { soon: 'teraz' as const } : {}), because: k.tests[HEART] === 'tak' ? 'Twoja odpowiedź w teście o serce pasuje do bólu, który idzie z serca lub płuc.' : 'Ból klatki może iść od serca. Bez jasnej odpowiedzi na test o serce nie pokażę pracy na klatce. Cofnij się i odpowiedz.' };
  // Serce wydaje się spokojne, ale każdy nowy ból klatki najpierw ocenia lekarz. Masaż pokazujemy od razu tylko przy bólu znanym od miesięcy.
  if (top.c.id === CHEST && k.since !== 'dlugo') return { kind: 'lekarz', gate, top, also, rule, fit: fit === 'mocno' ? 'dosc' : fit, hands: !!k.seen && !block.length, waits: true, reason: top.c.name, soon: 'tydzien', because: 'Objawów zawału nie zaznaczasz, ale nowy ból w klatce najpierw ocenia lekarz. Tkliwy mięsień nie wyklucza serca ani płuc.' };
  // Samo miejsce i sport to za mało, żeby kłaść na kimś ręce.
  if (fit === 'slabo' && (top.score < 5.2 || !top.why.length)) return { ...none, top, also, rule };
  if ((top.c.id === 'g-rwa' || top.c.id === 'k-rwa-kulszowa') && mildRoot(k) && !block.length) return { kind: 'praca', gate, top, also, rule, fit, hands: true, reason: top.c.name };
  // Skoro trzeba to pokazać komuś w tym tygodniu, masaż czeka na badanie.
  if (top.c.urgency === 'tydzien') { const may = top.c.massage !== 'nie' && !block.length; return { kind: 'lekarz', gate, top, also, rule, fit, hands: may && !!k.seen, reason: top.c.name, ...soon, ...(may ? { waits: true } : {}) }; }
  return { kind: block.length ? 'lekarz' : 'praca', gate, top, also, rule, fit, hands: !block.length && top.c.massage !== 'nie', reason: block.length ? block[0]!.c.name : top.c.name, ...soon };
}
/** Punkty bezpieczne też wtedy, gdy prawdziwy okaże się drugi na liście problem. */
export function plan(v: Verdict): string[] { return v.top && v.hands ? [...new Set(v.top.c.hands)].filter((p) => !POINT_MUSCLE[p]?.look && !v.drop?.includes(p)).slice(0, v.spots) : []; }

/** Sam ruch do porównania, jednym krótkim zdaniem: skalę widać obok, a dalsze uwagi są niżej. */
export const retestMove = (t: string): string => t.split(/(?<=[^0-9])\. (?=[A-ZŁŚŻ])/)[0]!.replace(/(?:,? i|[,:])?\s*(?:oceń |jego |trudność i |uczucie )?(?:ból|ile boli|ile ma w skali|ile|siła|twardości|ocen[aę])(?: w guzku| skroni| czoła lub ucha|(?: czubka)? głowy)?\s*(?:od )?0(?:–| do )10.*$/, '').replace(/\.$/, '');
export const retestMore = (t: string): string => t.split(/(?<=[^0-9])\. (?=[A-ZŁŚŻ])/).slice(1).join('. ');
/** Ocena po pracy: ten sam ruch, ból 0–10 przed i po. */
export function outcome(before: number, after: number, all = false): { id: 'lepiej' | 'bez-zmian' | 'gorzej' | 'brak'; title: string; text: string } {
  const d = before - after; if (before === 0) return { id: 'brak', title: 'Nie ma czego porównać', text: 'Ruch nie bolał przed pracą. Wybierz inny ruch, który odtwarza ból.' };
  if (d >= 2) return { id: 'lepiej', title: 'Działa', text: `Ból spadł o ${d} ${d < 5 ? 'punkty' : 'punktów'}. Skończ na dziś, powtórz jutro albo pojutrze. Ulga po masażu zwykle jest krótka: na dłużej utrwalają ją ćwiczenia.` };
  if (d >= 0) return { id: 'bez-zmian', title: 'Bez wyraźnej zmiany', text: all ? 'Wszystkie miejsca z planu już za Tobą, więc na dziś dość: więcej nacisku nie pomoże. Powtórz raz za dwa dni. Jeśli znów nic, to nie jest właściwe miejsce: popraw odpowiedzi albo pokaż to fizjoterapeucie.' : 'Spróbuj jeszcze jednego miejsca z planu. Jeśli też nic nie zmieni, skończ: więcej nacisku nie pomoże.' };
  return { id: 'gorzej', title: 'Gorzej, przerwij', text: 'Nie pracuj dziś więcej w tym miejscu. Jeśli ból nie wróci do poprzedniego poziomu w 24 godziny, pokaż to fizjoterapeucie.' };
}
