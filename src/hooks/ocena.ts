import { isBoth, type Case, type Verdict } from '../engine/triage';
import { PLACE } from '../data/places';
import { useApp, uid } from './app';
/** Oceny bólu do bieżącego wyniku: wspólne dla ekranu wyniku i prowadzonego planu, znikają po zamknięciu karty. */
export function score(places: string[]) {
  const key = (x: string) => `boli-${places.join()}-${x}`;
  return {
    text: (x: string): string | null => { try { return sessionStorage.getItem(key(x)); } catch { return null; } },
    get: (x: string): number | null => { try { const n = sessionStorage.getItem(key(x)); return n === null ? null : +n; } catch { return null; } },
    set: (x: string, n: string | number): void => { try { sessionStorage.setItem(key(x), String(n)); } catch { /* bez zapamiętania też działa */ } },
    drop: (...l: string[]): void => { try { l.forEach((x) => sessionStorage.removeItem(key(x))); } catch { /* nic */ } },
  };
}
/** Wpis do dziennika: jeden na wynik, poprawiana ocena nadpisuje go zamiast dokładać nowy. */
export function useKeep(k: Case | null, v: Verdict | null): (before: number | null, after: number | null) => void {
  const { state, dispatch } = useApp();
  return (before, after) => {
    if (!k?.places[0]) return; const mem = score(k.places), c = v?.kind === 'nie-wiem' ? undefined : v?.top?.c, was = state.log.find((e) => e.id === mem.text('wpis') && e.next === null), id = was?.id ?? uid(), p = PLACE[k.places[0]]!; mem.set('wpis', id);
    dispatch({ t: 'log', e: { id, at: was?.at ?? new Date().toISOString(), kind: 'bol', ref: c?.id ?? v?.gate?.id ?? '', title: `${p.name}${c ? `: ${c.name}` : ''}`, side: isBoth(k) ? null : k.side, before, after, next: null, note: was?.note ?? '' } });
  };
}
