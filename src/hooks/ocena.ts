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
