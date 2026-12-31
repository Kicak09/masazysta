/** Powrót do biegania po bólu. Układ odcinków to praktyka fizjoterapeutów, nie wynik badań: najpierw marsz bez bólu, potem marsz z biegiem, dystans przed tempem. */
export interface Rung { run: number; walk: number; times: number }
export const RUNGS: Rung[] = [
  { run: 1, walk: 2, times: 10 }, { run: 2, walk: 2, times: 7 }, { run: 3, walk: 2, times: 6 }, { run: 4, walk: 1, times: 6 },
  { run: 6, walk: 1, times: 4 }, { run: 9, walk: 1, times: 3 }, { run: 14, walk: 1, times: 2 }, { run: 30, walk: 0, times: 1 },
];
export const minutes = (r: Rung) => (r.run + r.walk) * r.times;
/** Najpierw te trzy rzeczy. Bez nich bieg jest za wcześnie. */
export const READY = ['30 minut szybkiego marszu bez bólu', '20 wspięć na palce na bolącej nodze, bez przerwy', 'Dwa spokojne poranki z rzędu: bez bólu przy pierwszych krokach'];
export type Felt = 'dobrze' | 'troche' | 'zle';
export const FELT: { id: Felt; name: string; tone: 'ok' | 'warn' | 'stop'; then: string }[] = [
  { id: 'dobrze', name: 'Bez bólu albo do 2/10, rano spokojnie', tone: 'ok', then: 'Zaliczone. Po dwóch takich treningach przejdź dalej.' },
  { id: 'troche', name: '3/10 lub więcej albo rano gorzej', tone: 'warn', then: 'Odpocznij 2 dni i cofnij się o jeden stopień.' },
  { id: 'zle', name: 'Utykam albo boli w spoczynku', tone: 'stop', then: 'Nie biegaj. Pokaż to lekarzowi lub fizjoterapeucie w tym tygodniu.' },
];
export interface Back { step: number; good: number; hold: boolean; ready: boolean[]; last: string | null }
export const NEW_BACK: Back = { step: 0, good: 0, hold: false, ready: [false, false, false], last: null };
/** Dwa dobre treningi podnoszą o stopień, gorszy cofa o jeden, utykanie zatrzymuje plan. */
export function after(b: Back, f: Felt, at: string): Back {
  if (f === 'zle') return { ...b, good: 0, hold: true, last: at }; if (f === 'troche') return { ...b, step: Math.max(0, b.step - 1), good: 0, last: at };
  return b.good >= 1 ? { ...b, step: Math.min(RUNGS.length, b.step + 1), good: 0, last: at } : { ...b, good: 1, last: at };
}
export const cleanBack = (x: unknown): Back | null => { const b = x as Partial<Back> | null; if (!b || typeof b.step !== 'number' || b.step < 0 || b.step > RUNGS.length || !Array.isArray(b.ready)) return null; return { step: Math.floor(b.step), good: b.good === 1 ? 1 : 0, hold: b.hold === true, ready: [0, 1, 2].map((i) => b.ready![i] === true), last: typeof b.last === 'string' && !Number.isNaN(Date.parse(b.last)) ? b.last : null }; };
