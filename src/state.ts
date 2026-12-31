import type { GearId, Side } from './types';
import type { Case } from './engine/triage';
import type { MyShoe, Run } from './engine/buty';
import { cleanBack, type Back } from './data/powrot';

export interface Entry { id: string; at: string; kind: 'bol' | 'miesien' | 'emocja'; ref: string; title: string; side: Side | null; before: number | null; after: number | null; next: number | null; note: string }
export interface AppState { v: 1; agreed: boolean; gear: GearId[]; sound: boolean; log: Entry[]; draft: { k: Case; step: string } | null; shoes: MyShoe[]; runs: Run[]; back: Back | null }
export const EMPTY: AppState = { v: 1, agreed: false, gear: [], sound: true, log: [], draft: null, shoes: [], runs: [], back: null };
export type Action =
  | { t: 'agree' } | { t: 'gear'; id: GearId } | { t: 'sound' } | { t: 'draft'; draft: AppState['draft'] }
  | { t: 'log'; e: Entry } | { t: 'next'; id: string; next: number } | { t: 'note'; id: string; note: string } | { t: 'drop'; id: string } | { t: 'shoe'; shoe: MyShoe } | { t: 'unshoe'; id: string } | { t: 'run'; run: Run } | { t: 'unrun'; id: string } | { t: 'back'; back: Back | null } | { t: 'wipe' };

export function reduce(s: AppState, a: Action): AppState {
  switch (a.t) {
    case 'agree': return { ...s, agreed: true };
    case 'gear': return { ...s, gear: s.gear.includes(a.id) ? s.gear.filter((x) => x !== a.id) : [...s.gear, a.id] };
    case 'sound': return { ...s, sound: !s.sound };
    case 'draft': return { ...s, draft: a.draft };
    case 'log': return { ...s, log: [a.e, ...s.log.filter((x) => x.id !== a.e.id)].slice(0, 500) };
    case 'next': return { ...s, log: s.log.map((x) => (x.id === a.id ? { ...x, next: a.next } : x)) };
    case 'note': return { ...s, log: s.log.map((x) => (x.id === a.id ? { ...x, note: a.note } : x)) };
    case 'drop': return { ...s, log: s.log.filter((x) => x.id !== a.id) };
    case 'shoe': return { ...s, shoes: [...s.shoes.filter((x) => x.id !== a.shoe.id), a.shoe] };
    case 'unshoe': return { ...s, shoes: s.shoes.filter((x) => x.id !== a.id), runs: s.runs.filter((x) => x.shoe !== a.id) };
    case 'run': return { ...s, runs: [a.run, ...s.runs.filter((x) => x.id !== a.run.id)].slice(0, 1000) };
    case 'unrun': return { ...s, runs: s.runs.filter((x) => x.id !== a.id) };
    case 'back': return { ...s, back: a.back };
    case 'wipe': return { ...s, log: [], draft: null };
  }
}
const KEY = 'masazysta';
/** Uszkodzony lub stary zapis nie może zatrzymać apki: co się nie zgadza, wraca do wartości domyślnych. */
export function clean(x: unknown): AppState {
  const o = (x && typeof x === 'object' ? x : {}) as Partial<AppState>; const num = (n: unknown) => (typeof n === 'number' && n >= 0 && n <= 10 ? n : null);
  const log = Array.isArray(o.log) ? o.log.filter((e): e is Entry => !!e && typeof e.id === 'string' && typeof e.at === 'string' && !Number.isNaN(Date.parse(e.at)) && typeof e.title === 'string').map((e) => ({ ...e, ref: String(e.ref ?? ''), note: String(e.note ?? ''), before: num(e.before), after: num(e.after), next: num(e.next) })) : [];
  const d = o.draft; const draft = d && d.k && Array.isArray(d.k.places) && Array.isArray(d.k.moves) && Array.isArray(d.k.when) && Array.isArray(d.k.signs) && Array.isArray(d.k.gates) && !!d.k.tests && typeof d.step === 'string' ? d : null;
  const shoes = Array.isArray(o.shoes) ? o.shoes.filter((x): x is MyShoe => !!x && typeof x.id === 'string' && typeof x.name === 'string').map((x) => ({ ...x, model: typeof x.model === 'string' ? x.model : null })) : [];
  const runs = Array.isArray(o.runs) ? o.runs.filter((r): r is Run => !!r && typeof r.id === 'string' && typeof r.km === 'number' && r.km > 0 && num(r.pain) !== null && !Number.isNaN(Date.parse(r.at)) && shoes.some((x) => x.id === r.shoe)).map((r) => ({ ...r, places: Array.isArray(r.places) ? r.places : [] })) : [];
  return { v: 1, agreed: o.agreed === true, gear: Array.isArray(o.gear) ? o.gear : [], sound: o.sound !== false, log, draft, shoes, runs, back: cleanBack(o.back) };
}
export function load(): AppState { try { return clean(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return EMPTY; } }
export function save(s: AppState): boolean { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
/** Wpis z poprzedniego dnia, który czeka na pytanie „jak jest dzisiaj?”. */
export const pending = (s: AppState, now = Date.now()): Entry | null => s.log.find((e) => e.kind === 'bol' && e.after !== null && e.next === null && now - Date.parse(e.at) > 10 * 3600e3 && now - Date.parse(e.at) < 72 * 3600e3) ?? null;
