import type { GearId, Side } from './types';
import type { Case } from './engine/triage';
import type { MyShoe, Run } from './engine/buty';
import { cleanBack, type Back, type SportId } from './data/powrot';
import type { Ocena } from './data/masaze';
import type { Tear } from './engine/noga';
import { cleanDone, type Dawn, type Done } from './engine/trening';
import { cleanGlowa, cleanBole, type BolDzien, type Glowa } from './engine/glowa';

export interface Entry { id: string; at: string; kind: 'bol' | 'miesien' | 'emocja'; ref: string; title: string; side: Side | null; before: number | null; after: number | null; next: number | null; note: string }
export interface AppState { v: 1; agreed: boolean; gear: GearId[]; sound: boolean; voice: boolean;
  /** Większe litery w całej apce. */
  big: boolean; log: Entry[]; draft: { k: Case; step: string } | null; shoes: MyShoe[]; runs: Run[]; back: Back | null; other: Partial<Record<SportId, Back>>; done: Done[]; mine: string[];
  /** Kiedy ostatnio skończył się dany masaż przed albo po sporcie: następnym razem apka proponuje inny. */
  masaze: Record<string, string>;
  /** Masaż na macie na podłodze zamiast na stole. */
  mata: boolean;
  /** Jak było po tym masażu. */
  oceny: Record<string, Ocena>;
  /** Wywiad o bólu głowy i dzienniczek dni z bólem. */
  glowa: Glowa | null; bole: BolDzien[];
  /** Kiedy odpowiedzi pasowały do zakrzepu. Do odwołania nie ma masażu nóg. */
  clot: string | null;
  /** Świeże naderwanie: ta część nogi czeka na badanie, więc bez ucisku. */
  tear: { at: string; part: Tear } | null;
  /** Wiek osoby, którą boli: zdejmuje z listy pytania nie dla niej. */
  age: Age | null }
export type Age = 'do17' | 'dorosly' | 'od50';
export const EMPTY: AppState = { v: 1, agreed: false, gear: [], sound: true, voice: false, big: false, log: [], draft: null, shoes: [], runs: [], back: null, other: {}, done: [], mine: [], masaze: {}, mata: false, oceny: {}, glowa: null, bole: [], clot: null, tear: null, age: null };
export type Action =
  | { t: 'agree' } | { t: 'gear'; id: GearId } | { t: 'sound' } | { t: 'voice' } | { t: 'mata'; na: boolean } | { t: 'big' } | { t: 'draft'; draft: AppState['draft'] }
  | { t: 'age'; age: Age } | { t: 'log'; e: Entry } | { t: 'next'; id: string; next: number } | { t: 'note'; id: string; note: string } | { t: 'drop'; id: string } | { t: 'shoe'; shoe: MyShoe } | { t: 'unshoe'; id: string } | { t: 'run'; run: Run } | { t: 'unrun'; id: string } | { t: 'back'; back: Back | null; sport?: SportId } | { t: 'done'; d: Done } | { t: 'dawn'; ids: string[]; next: Dawn } | { t: 'masaz'; id: string; at: string; ocena?: Ocena } | { t: 'undone'; id: string } | { t: 'mine'; id: string } | { t: 'clot'; at: string | null } | { t: 'tear'; tear: AppState['tear'] } | { t: 'glowa'; k: Glowa | null } | { t: 'bol'; d: BolDzien } | { t: 'unbol'; dzien: string } | { t: 'wipe' };

export function reduce(s: AppState, a: Action): AppState {
  switch (a.t) {
    case 'agree': return { ...s, agreed: true };
    case 'gear': return { ...s, gear: s.gear.includes(a.id) ? s.gear.filter((x) => x !== a.id) : [...s.gear, a.id] };
    case 'sound': return { ...s, sound: !s.sound };
    case 'mata': return { ...s, mata: a.na };
    case 'voice': return { ...s, voice: !s.voice };
    case 'big': return { ...s, big: !s.big };
    case 'draft': return { ...s, draft: a.draft };
    case 'log': return { ...s, log: [a.e, ...s.log.filter((x) => x.id !== a.e.id)].slice(0, 500) };
    case 'next': return { ...s, log: s.log.map((x) => (x.id === a.id ? { ...x, next: a.next } : x)) };
    case 'note': return { ...s, log: s.log.map((x) => (x.id === a.id ? { ...x, note: a.note } : x)) };
    case 'drop': return { ...s, log: s.log.filter((x) => x.id !== a.id) };
    case 'shoe': return { ...s, shoes: s.shoes.some((x) => x.id === a.shoe.id) ? s.shoes.map((x) => (x.id === a.shoe.id ? a.shoe : x)) : [...s.shoes, a.shoe] };
    case 'unshoe': return { ...s, shoes: s.shoes.filter((x) => x.id !== a.id), runs: s.runs.filter((x) => x.shoe !== a.id) };
    case 'run': return { ...s, runs: [a.run, ...s.runs.filter((x) => x.id !== a.run.id)].sort((x, y) => Date.parse(y.at) - Date.parse(x.at)).slice(0, 1000) };
    case 'unrun': return { ...s, runs: s.runs.filter((x) => x.id !== a.id) };
    case 'back': { if (!a.sport || a.sport === 'bieganie') return { ...s, back: a.back }; const other = { ...s.other }; if (a.back) other[a.sport] = a.back; else delete other[a.sport]; return { ...s, other }; }
    case 'done': return { ...s, done: [a.d, ...s.done.filter((x) => x.id !== a.d.id)].slice(0, 1000) };
    case 'dawn': return { ...s, done: s.done.map((x) => (a.ids.includes(x.id) ? { ...x, next: a.next } : x)) };
    case 'undone': return { ...s, done: s.done.filter((x) => x.id !== a.id) };
    case 'mine': return { ...s, mine: s.mine.includes(a.id) ? s.mine.filter((x) => x !== a.id) : [...s.mine, a.id].slice(-60) };
    case 'masaz': return { ...s, masaze: { ...s.masaze, [a.id]: a.at }, ...(a.ocena ? { oceny: { ...s.oceny, [a.id]: a.ocena } } : {}) };
    case 'clot': return { ...s, clot: a.at };
    case 'age': return { ...s, age: a.age };
    case 'tear': return { ...s, tear: a.tear };
    case 'glowa': return { ...s, glowa: a.k };
    case 'bol': return { ...s, bole: [a.d, ...s.bole.filter((x) => x.dzien !== a.d.dzien)].sort((x, y) => y.dzien.localeCompare(x.dzien)).slice(0, 400) };
    case 'unbol': return { ...s, bole: s.bole.filter((x) => x.dzien !== a.dzien) };
    case 'wipe': return { ...s, log: [], glowa: null, bole: [], done: [], masaze: {}, oceny: {}, draft: null, clot: null, tear: null };
  }
}
const KEY = 'masazysta';
/** Uszkodzony lub stary zapis nie może zatrzymać apki: co się nie zgadza, wraca do wartości domyślnych. */
export function clean(x: unknown): AppState {
  const o = (x && typeof x === 'object' ? x : {}) as Partial<AppState>; const num = (n: unknown) => (typeof n === 'number' && n >= 0 && n <= 10 ? n : null);
  const log = Array.isArray(o.log) ? o.log.filter((e): e is Entry => !!e && typeof e.id === 'string' && typeof e.at === 'string' && !Number.isNaN(Date.parse(e.at)) && typeof e.title === 'string').map((e) => ({ ...e, ref: String(e.ref ?? ''), note: String(e.note ?? ''), before: num(e.before), after: num(e.after), next: num(e.next) })) : [];
  const d = o.draft; const draft = d && d.k && Array.isArray(d.k.places) && Array.isArray(d.k.moves) && Array.isArray(d.k.when) && Array.isArray(d.k.signs) && Array.isArray(d.k.gates) && !!d.k.tests && (d.k.clear === undefined || Array.isArray(d.k.clear)) && (d.k.ease === undefined || Array.isArray(d.k.ease)) && (d.k.about === undefined || Array.isArray(d.k.about)) && typeof d.step === 'string' ? d : null;
  const shoes = Array.isArray(o.shoes) ? o.shoes.filter((x): x is MyShoe => !!x && typeof x.id === 'string' && typeof x.name === 'string').map(({ km0, ...x }) => ({ ...x, name: x.name.replace(/^ASICS /, ''), model: typeof x.model === 'string' ? x.model : null, ...(typeof km0 === 'number' && km0 > 0 && km0 < 1e4 ? { km0 } : {}) })) : [];
  const runs = Array.isArray(o.runs) ? o.runs.filter((r): r is Run => !!r && typeof r.id === 'string' && typeof r.km === 'number' && r.km > 0 && num(r.pain) !== null && !Number.isNaN(Date.parse(r.at)) && shoes.some((x) => x.id === r.shoe)).map(({ am, ...r }) => ({ ...r, ...(typeof am === 'number' && num(am) !== null ? { am } : {}), places: Array.isArray(r.places) ? r.places : [], ...(r.spots && typeof r.spots === 'object' ? { spots: Object.fromEntries(Object.entries(r.spots).filter(([, v]) => num(v) !== null)) } : {}) })) : [];
  const masaze = Object.fromEntries(Object.entries(o.masaze && typeof o.masaze === 'object' ? o.masaze : {}).filter((e): e is [string, string] => typeof e[1] === 'string' && !Number.isNaN(Date.parse(e[1]))));
  const oceny = Object.fromEntries(Object.entries(o.oceny && typeof o.oceny === 'object' ? o.oceny : {}).filter((e): e is [string, Ocena] => e[1] === 'lzej' || e[1] === 'bez' || e[1] === 'gorzej'));
  return { glowa: cleanGlowa(o.glowa), bole: cleanBole(o.bole), masaze, mata: o.mata === true, oceny, age: o.age === 'do17' || o.age === 'dorosly' || o.age === 'od50' ? o.age : null, v: 1, agreed: o.agreed === true, gear: Array.isArray(o.gear) ? o.gear : [], sound: o.sound !== false, voice: o.voice === true, big: o.big === true, log, draft, shoes, runs, back: cleanBack(o.back), other: Object.fromEntries((['plywanie', 'rower'] as const).flatMap((k) => { const b = cleanBack((o.other as Record<string, unknown> | undefined)?.[k]); return b ? [[k, b]] : []; })), done: cleanDone(o.done), mine: Array.isArray(o.mine) ? o.mine.filter((x): x is string => typeof x === 'string').slice(-60) : [], clot: typeof o.clot === 'string' && !Number.isNaN(Date.parse(o.clot)) ? o.clot : null, tear: o.tear && (o.tear.part === 'lydka' || o.tear.part === 'udo') && typeof o.tear.at === 'string' && !Number.isNaN(Date.parse(o.tear.at)) ? { at: o.tear.at, part: o.tear.part } : null };
}
export function load(): AppState { try { return clean(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return EMPTY; } }
export function save(s: AppState): boolean { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
/** Wpis z poprzedniego dnia, który czeka na pytanie „jak jest dzisiaj?”. */
export const pending = (s: AppState, now = Date.now()): Entry | null => s.log.find((e) => e.kind === 'bol' && e.after !== null && e.next === null && now - Date.parse(e.at) > 10 * 3600e3 && now - Date.parse(e.at) < 72 * 3600e3) ?? null;
