/** Powrót do sportu po bólu. Układ stopni to praktyka fizjoterapeutów, nie wynik badań: najpierw ruch bez bólu, potem krótkie odcinki, na końcu tempo. */
export interface Rung { run: number; walk: number; times: number }   // bieg i rower: minuty, pływanie: metry w odcinku
export type SportId = 'bieganie' | 'plywanie' | 'rower';
export type Felt = 'dobrze' | 'troche' | 'zle';
export interface Ladder {
  id: SportId; title: string; lead: string; rungs: Rung[]; ready: string[]; other: string;
  ask: string; free: { name: string; v: number }[]; skip: string;         // ile idzie bez bólu; skip: komu drabinka niepotrzebna
  hold: string; tip: string; rules: string[]; next: string;
}
const r = (...a: [number, number, number][]): Rung[] => a.map(([run, walk, times]) => ({ run, walk, times }));
const DAYS = 'Dwa dobre treningi: stopień wyżej. Gorszy ranek: stopień niżej.';
export const LADDERS: Record<SportId, Ladder> = {
  bieganie: { id: 'bieganie', title: 'Powrót do biegania', lead: 'Bieg przeplatany marszem, co drugi dzień.', rungs: r([1, 2, 10], [2, 2, 7], [3, 2, 6], [4, 1, 6], [6, 1, 4], [9, 1, 3], [14, 1, 2], [30, 0, 1]),
    ready: ['30 minut szybkiego marszu bez bólu', '20 wspięć na palce na bolącej nodze, bez przerwy', 'Dwa spokojne poranki z rzędu: pierwsze kroki najwyżej 2/10 i nie gorzej niż zwykle'], other: 'Rower i pływanie bez bólu możesz robić dalej.',
    ask: 'Ile minut biegniesz teraz bez bólu?', free: [{ name: 'Jeszcze nie biegam', v: 0 }, { name: 'Około 10', v: 10 }, { name: 'Około 20', v: 20 }, { name: 'Około 30', v: 30 }, { name: '45 i więcej', v: 45 }], skip: 'Najbliższy bieg skróć o jedną piątą i sprawdź ranek. Spokojnie? Wróć do swojego dystansu.',
    hold: 'Utykanie albo ból w spoczynku mogą znaczyć pęknięcie zmęczeniowe kości. Nie biegaj i pokaż to lekarzowi lub fizjoterapeucie w tym tygodniu.', tip: 'Biegnij tak wolno, żeby dało się rozmawiać.',
    rules: ['Trenuj co drugi dzień. W dni bez biegu ćwicz siłę.', 'Ból do 2/10 w biegu jest w porządku, jeśli rano jest spokojnie.', DAYS, 'Najpierw po płaskim i miękko. Górki, tempo i nowe buty dopiero po ostatnim stopniu.'], next: 'Biegasz 30 minut bez przerwy. Teraz dokładaj dystans, na końcu tempo i górki.' },
  plywanie: { id: 'plywanie', title: 'Powrót do pływania', lead: 'Krótkie odcinki z przerwami, co drugi dzień.', rungs: r([25, 0, 8], [50, 0, 8], [100, 0, 6], [200, 0, 4], [300, 0, 4], [500, 0, 3], [750, 0, 2], [1500, 0, 1]),
    ready: ['Podnosisz rękę nad głowę bez bólu', '15 pompek przy ścianie bez bólu', 'Dwie spokojne noce z rzędu: bark Cię nie budzi'], other: 'Nogi możesz ćwiczyć dalej: bieg albo rower, jeśli nie bolą.',
    ask: 'Ile metrów płyniesz teraz bez bólu?', free: [{ name: 'Jeszcze nie pływam', v: 0 }, { name: 'Około 250', v: 250 }, { name: 'Około 500', v: 500 }, { name: 'Około 1000', v: 1000 }, { name: '2000 i więcej', v: 2000 }], skip: 'Najbliższy trening skróć o jedną piątą i sprawdź ranek. Spokojnie? Wróć do swojego dystansu.',
    hold: 'Ból w nocy albo słabnąca ręka mogą znaczyć, że bark trzeba zbadać. Nie pływaj i pokaż to lekarzowi lub fizjoterapeucie w tym tygodniu.', tip: 'Między odcinkami odpocznij 30–60 sekund. Co drugi odcinek płyń na plecach.',
    rules: ['Trenuj co drugi dzień. W dni bez basenu ćwicz bark gumą.', 'Ból do 2/10 jest w porządku, jeśli rano jest spokojnie.', DAYS, 'Łapki, deska na wyprostowanych rękach i sprinty dopiero po ostatnim stopniu.'], next: 'Płyniesz 1500 metrów bez przerwy. Teraz dokładaj dystans, na końcu tempo i łapki.' },
  rower: { id: 'rower', title: 'Powrót na rower', lead: 'Lekkie przełożenie, szybkie nogi, co drugi dzień.', rungs: r([15, 0, 1], [25, 0, 1], [35, 0, 1], [45, 0, 1], [60, 0, 1], [75, 0, 1], [90, 0, 1], [120, 0, 1]),
    ready: ['Wchodzisz po schodach bez bólu', '10 minut jazdy na lekkim przełożeniu bez bólu', 'Dwa spokojne poranki z rzędu'], other: 'Spacer i pływanie bez bólu możesz robić dalej.',
    ask: 'Ile minut jedziesz teraz bez bólu?', free: [{ name: 'Jeszcze nie jeżdżę', v: 0 }, { name: 'Około 30', v: 30 }, { name: 'Około 60', v: 60 }, { name: 'Około 90', v: 90 }, { name: '2,5 godziny i więcej', v: 150 }], skip: 'Najbliższą jazdę skróć o jedną piątą i sprawdź ranek. Spokojnie? Wróć do swojego dystansu.',
    hold: 'Utykanie, ból w spoczynku albo drętwienie, które nie mija, trzeba zbadać. Nie jedź i pokaż to lekarzowi lub fizjoterapeucie w tym tygodniu.', tip: 'Kręć lekko, 80–90 obrotów na minutę.',
    rules: ['Jeździj co drugi dzień. W dni bez roweru ćwicz siłę.', 'Ból do 2/10 jest w porządku, jeśli rano jest spokojnie.', DAYS, 'Podjazdy, twarde przełożenia i zmiany w ustawieniu roweru dopiero po ostatnim stopniu. Zmieniaj jedną rzecz naraz.'], next: 'Jedziesz 2 godziny bez bólu. Teraz dokładaj podjazdy i tempo, po jednej rzeczy naraz.' },
};
export const RUNGS = LADDERS.bieganie.rungs, READY = LADDERS.bieganie.ready;
export const minutes = (x: Rung) => (x.run + x.walk) * x.times;
/** Sam bieg, płynięcie albo jazda, bez marszu. */
export const work = (x: Rung) => x.run * x.times;
export const sayRung = (s: SportId, x: Rung): string => (s === 'plywanie' ? (x.times > 1 ? `${x.times} × ${x.run} m` : `${x.run} m bez przerwy`) : s === 'rower' ? `${x.run} min lekkiej jazdy` : x.walk ? `${x.times} × ${x.run} min biegu i ${x.walk} min marszu` : `${x.run} min biegu bez przerwy`);
export const sizeRung = (s: SportId, x: Rung): string => (s === 'plywanie' ? `Razem ${work(x)} metrów.` : `Razem ${minutes(x)} minut.`);
export const BREAKS: { name: string; top: number }[] = [{ name: 'Do 2 tygodni', top: 9 }, { name: '2–6 tygodni', top: 3 }, { name: 'Dłużej', top: 1 }];
/** Od którego stopnia zacząć: około 80% tego, co idzie bez bólu, a po długiej przerwie niżej. null: drabinka niepotrzebna. */
export function startAt(s: SportId, free: number, top: number): number | null {
  const l = LADDERS[s]; if (free >= work(l.rungs.at(-1)!) && top >= 9) return null;   // cały plan już umie, a przerwa była krótka
  let k = 0; l.rungs.forEach((x, i) => { if (work(x) <= free * 0.8) k = i; }); return Math.min(k, top);
}
/** Ile tygodni zostało, jeśli każdy trening pójdzie dobrze: dwa treningi na stopień, co drugi dzień. */
export const weeksLeft = (b: Pick<Back, 'step' | 'good'>, s: SportId): number => Math.max(1, Math.ceil(((LADDERS[s].rungs.length - b.step) * 2 - b.good) * 2 / 7));
/** Najdłuższy bieg tydzień po tygodniu: o 10% ponad najdłuższy z ostatnich 30 dni, co czwarty tydzień lżej. */
export function climb(from: number, goal: number): { km: number; easy: boolean }[] {
  const o: { km: number; easy: boolean }[] = []; let top = Math.max(2, from); for (let w = 1; top < goal && w < 80; w++) { if (w % 4 === 0) { o.push({ km: Math.round(top * 0.7 * 2) / 2, easy: true }); continue; } top = Math.min(goal, Math.max(top + 0.5, Math.floor(top * 1.1 * 2) / 2)); o.push({ km: top, easy: false }); } return o;
}
/** Najdłuższy bieg, który warto mieć za sobą przed startem, i ile tygodni przed nim już się nie dokłada. Praktyka trenerska, nie wynik badań. */
export interface Race { km: number; name: string; need: number; ease: number }
export const RACES: Race[] = [{ km: 5, name: '5 km', need: 5, ease: 0 }, { km: 10, name: '10 km', need: 9, ease: 1 }, { km: 21, name: 'Półmaraton', need: 18, ease: 1 }, { km: 42, name: 'Maraton', need: 30, ease: 2 }];
/** Czy zdążysz przed startem: `lag` to tygodnie, które zajmie jeszcze plan powrotu. */
export function race(days: number, goal: Race, from: number, lag = 0): { v: 'tak' | 'skroc' | 'nie'; km: number; instead: Race | null } {
  const reach = (r: Race): number => { const w = Math.floor(days / 7) - r.ease - lag; return w < 0 ? 0 : Math.max(from, ...climb(from, 60).slice(0, w).map((x) => x.km)); }; const ok = (r: Race) => reach(r) >= r.need;
  if (ok(goal)) return { v: 'tak', km: reach(goal), instead: null }; const instead = RACES.filter((r) => r.km < goal.km && ok(r)).at(-1) ?? null; return { v: instead ? 'skroc' : 'nie', km: reach(goal), instead };
}
export const FELT: { id: Felt; name: string; tone: 'ok' | 'warn' | 'stop'; then: string }[] = [
  { id: 'dobrze', name: 'Bez bólu albo do 2/10, rano spokojnie', tone: 'ok', then: 'Zaliczone. Po dwóch takich treningach przejdź dalej.' },
  { id: 'troche', name: '3/10 lub więcej albo rano gorzej', tone: 'warn', then: 'Plan cofnął się już o jeden stopień. Odpocznij 2 dni i zrób to, co widzisz powyżej.' },
  { id: 'zle', name: 'Utykam, boli w spoczynku albo w nocy', tone: 'stop', then: 'Przerwij plan. Pokaż to lekarzowi lub fizjoterapeucie w tym tygodniu.' },
];
/** `wait`: kiedy skończył się trening, który czeka na ocenę następnego ranka. `picked`: stopień startowy już wybrany. */
export interface Back { step: number; good: number; hold: boolean; ready: boolean[]; last: string | null; picked: boolean; wait: string | null; from?: number; part?: Part; low?: number }   // from: stopień, od którego ktoś zaczął
/** Co bolało: od tego zależy próba siły przed pierwszym biegiem. */
export type Part = 'kolano' | 'biodro' | 'stopa';
export const PART: { id: Part; name: string; test: string }[] = [
  { id: 'kolano', name: 'Kolano', test: '10 wolnych zejść ze stopnia na bolącej nodze: ból do 2/10, kolano nie ucieka do środka' },
  { id: 'biodro', name: 'Biodro lub pośladek', test: '30 sekund na bolącej nodze: ból do 2/10, miednica nie opada' },
  { id: 'stopa', name: 'Łydka, goleń, stopa', test: '20 wspięć na palce na bolącej nodze, bez przerwy' },
];
/** Lista „Czy to już czas?”, z próbą dobraną do miejsca bólu. */
export const readyOf = (s: SportId, part: Part): string[] => LADDERS[s].ready.map((t, i) => (s === 'bieganie' && i === 1 ? PART.find((p) => p.id === part)!.test : t));
export const NEW_BACK: Back = { step: 0, good: 0, hold: false, ready: [false, false, false], last: null, picked: false, wait: null };
/** Ocena dopiero rano: osiem godzin po treningu. */
export const dawn = (b: Back, now = Date.now()): boolean => !!b.wait && now - Date.parse(b.wait) >= 8 * 3600e3;
/** Dwa dobre treningi podnoszą o stopień, gorszy cofa o jeden, utykanie zatrzymuje plan. */
export function after(b: Back, f: Felt, at: string, len = RUNGS.length): Back {
  if (f === 'troche' && b.step === 0) return { ...b, good: 0, low: (b.low ?? 0) + 1, last: at, wait: null };   // niżej już nie ma: tydzień przerwy, a za drugim razem fizjoterapeuta
  if (f === 'zle') return { ...b, good: 0, hold: true, last: at, wait: null }; if (f === 'troche') return { ...b, step: Math.max(0, b.step - 1), good: 0, last: at, wait: null };
  const { low: _, ...ok } = b; return b.good >= 1 ? { ...ok, step: Math.min(len, b.step + 1), good: 0, last: at, wait: null } : { ...ok, good: 1, last: at, wait: null };
}
const when = (x: unknown): string | null => (typeof x === 'string' && !Number.isNaN(Date.parse(x)) ? x : null);
export const cleanBack = (x: unknown): Back | null => { const b = x as Partial<Back> | null; if (!b || typeof b.step !== 'number' || b.step < 0 || b.step > RUNGS.length || !Array.isArray(b.ready)) return null; return { step: Math.floor(b.step), good: b.good === 1 ? 1 : 0, hold: b.hold === true, ready: [0, 1, 2].map((i) => b.ready![i] === true), last: when(b.last), picked: b.picked === true || b.step > 0 || b.good === 1, wait: when(b.wait), ...(typeof b.from === 'number' ? { from: b.from } : {}), ...(PART.some((p) => p.id === b.part) ? { part: b.part! } : {}), ...(typeof b.low === 'number' && b.low > 0 ? { low: Math.floor(b.low) } : {}) }; };
/** Pierwszy stopień okazał się za trudny: `tydzien` to przerwa do podanego dnia, `fizjo` to drugi raz z rzędu. */
export const pauseOf = (b: Back, now = Date.now()): { kind: 'tydzien'; until: number } | { kind: 'fizjo' } | null => { if (!b.low || b.step > 0) return null; if (b.low >= 2) return { kind: 'fizjo' }; const until = Date.parse(b.last ?? '') + 7 * 864e5; return until > now ? { kind: 'tydzien', until } : null; };
