/** Następny dzień: co znaczy dzisiejsza liczba i co z nią zrobić. */
export interface Next { title: string; text: string; tone: 'ok' | 'warn' | 'stop'; work: boolean }
export function nextDay(before: number, after: number, now: number): Next {
  if (now > before) return { title: 'Dziś gorzej niż przed pracą', tone: 'stop', work: false, text: 'Daj temu miejscu dzień spokoju, bez ucisku i rozciągania. Jutro nadal gorzej? Pokaż je fizjoterapeucie albo lekarzowi.' };
  if (now === before) return { title: now ? 'Ulga nie została na noc' : 'Dalej nie boli', tone: now ? 'warn' : 'ok', work: true, text: now ? 'Zrób to jeszcze raz, tylko lżej. Jeśli po drugim razie liczba znów wróci, to nie jest właściwe miejsce: popraw odpowiedzi albo pokaż to fizjoterapeucie.' : 'Wróć do zwykłych zajęć, dokładając po trochu.' };
  if (now <= after) return { title: 'Ulga się utrzymała', tone: 'ok', work: true, text: 'Dziś wystarczą ćwiczenia z planu. Masaż powtórz jutro albo pojutrze, jeśli liczba znów urośnie.' };
  return { title: 'Trzyma częściowo', tone: 'ok', work: true, text: 'Tak zwykle bywa: ucisk daje ulgę na godziny, a ćwiczenia ją utrwalają. Zrób dziś to samo i dołóż ćwiczenia z planu.' };
}
