import type { Exercise } from '../data/exercises';
import { EXERCISE, LESS } from '../data/exercises';
import type { Run, MyShoe } from './buty';
import { HURT } from './buty';

/** Jedno zrobione ćwiczenie. `n` to powtórzenia albo sekundy w ostatniej serii, `next` to odpowiedź z następnego ranka. */
export type Dawn = 'lepiej' | 'tak' | 'gorzej';
export interface Done { id: string; at: string; ex: string; n: number; kg: number; pain: number; next: Dawn | null }
export const DAWNS: { id: Dawn; name: string }[] = [{ id: 'lepiej', name: 'Lepiej' }, { id: 'tak', name: 'Bez zmian' }, { id: 'gorzej', name: 'Gorzej' }];
/** Do tylu na 10 ból w ćwiczeniu siłowym uznajemy za spokojny. */
export const OK_PAIN = 3;
/** Czy do ćwiczenia dokłada się ciężar. */
export const heavy = (e: Exercise): boolean => /ciężar|hantl|kilogram|plecak/i.test(`${e.more} ${e.gear ?? ''}`);
/** Przerwa między seriami: siła odpoczywa minutę lub dłużej, rozciąganie prawie wcale. */
export const restOf = (e: Exercise): number => e.rest ?? (e.id.startsWith('rozciaganie') || e.id === 'reka-w-poprzek' ? 15 : e.sec ? 45 : 60);
export const history = (done: Done[], ex: string): Done[] => done.filter((d) => d.ex === ex).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
export const amount = (e: Exercise, d: Pick<Done, 'n' | 'kg'>): string => `${d.n} ${e.sec ? 's' : 'powt.'}${d.kg ? `, ${String(d.kg).replace('.', ',')} kg` : ''}`;
export interface Tip { tone: 'ok' | 'warn' | 'main'; title: string; text: string }
/** Rada na następny raz: gorszy ranek albo ból ponad 3/10 cofa, dwa spokojne pełne treningi podnoszą. */
export function advise(e: Exercise, done: Done[]): Tip | null {
  const [a, b] = history(done, e.id); if (!a) return null; const full = e.reps ?? e.sec ?? 1;
  if (a.next === 'gorzej' || a.pain > OK_PAIN) return { tone: 'warn', title: 'Dziś lżej', text: `Ostatnio ${a.next === 'gorzej' ? 'rano było gorzej' : `bolało ${a.pain}/10`}. ${a.kg ? 'Zdejmij około połowy ciężaru.' : 'Zrób jedną serię mniej.'} ${e.less ?? LESS}` };
  const calm = (d: Done | undefined) => !!d && d.n >= full && d.pain <= OK_PAIN && d.next !== 'gorzej';
  if (calm(a) && calm(b)) return { tone: 'ok', title: 'Czas dołożyć', text: `Dwa razy z rzędu poszło spokojnie. ${e.more}` };
  return { tone: 'main', title: 'Dziś tyle samo', text: `Ostatnio: ${amount(e, a)}, ból ${a.pain}/10. Dwa spokojne treningi z rzędu i dołożysz.` };
}
/** Ćwiczenia z ostatniego dnia, które czekają na pytanie „jak dziś rano?”. */
export function morning(done: Done[], now = Date.now()): Done[] {
  const late = done.filter((d) => d.next === null && now - Date.parse(d.at) > 8 * 3600e3 && now - Date.parse(d.at) < 72 * 3600e3); if (!late.length) return []; const day = (d: Done) => new Date(d.at).toDateString(); const last = late.reduce((a, b) => (Date.parse(b.at) > Date.parse(a.at) ? b : a)); return late.filter((d) => day(d) === day(last));
}
export const cleanDone = (x: unknown): Done[] => (Array.isArray(x) ? x : []).filter((d): d is Done => !!d && typeof d.id === 'string' && !!EXERCISE[d.ex] && typeof d.n === 'number' && d.n > 0 && typeof d.pain === 'number' && d.pain >= 0 && d.pain <= 10 && !Number.isNaN(Date.parse(d.at))).map((d) => ({ ...d, kg: typeof d.kg === 'number' && d.kg > 0 ? d.kg : 0, next: DAWNS.some((q) => q.id === d.next) ? d.next : null })).slice(0, 1000);

/** Zwykły dystans i para, w której najrzadziej boli: z zapisanych biegów, o ile są. */
export function usual(runs: Run[], shoes: MyShoe[]): { km: number | null; shoe: string | null } {
  const l = runs.slice(0, 10).map((r) => r.km).sort((a, b) => a - b), km = l.length >= 2 ? l[Math.floor(l.length / 2)]! : null; const s = shoes.map((x) => { const r = runs.filter((q) => q.shoe === x.id); return { name: x.name, n: r.length, bad: r.filter((q) => q.pain >= HURT).length / (r.length || 1) }; }).filter((x) => x.n >= 2).sort((a, b) => a.bad - b.bad || b.n - a.n);
  return { km, shoe: s.length > 1 && s[0]!.bad < s[1]!.bad ? s[0]!.name : null };
}
