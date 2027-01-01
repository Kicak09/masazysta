import type { Group, Sport } from '../types';
/** Czy to odpowiedź „bez sportu”: biurko albo „nie wiem”. */
export const daily = (s: Sport | null): boolean => !s || s === 'biurko';
/** Rady pisane dla konkretnego sportu pokazujemy tylko tym, którzy go podali, i na początku. */
const ONLY: [RegExp, Sport][] = [[/^(Rower:|Na rowerze)/, 'rower'], [/^(Pływanie:|W wodzie (wybierz|odłóż))/, 'plywanie'], [/^Siłownia/, 'silownia'], [/^(Bieganie|Biegnij|Biegaj|Skróć (dystans|krok)|Na razie bez zbiegów|Częstszy krok)/, 'bieganie']];
export const forSport = (list: string[], s: Sport | null): string[] => { const of = (x: string) => ONLY.find(([r]) => r.test(x))?.[1], own = list.filter((x) => of(x) === s && s), rest = list.filter((x) => !of(x)); return s === 'bieganie' ? list.filter((x) => !of(x) || of(x) === s) : [...own, ...rest]; };

/** Co zmienić przy biurku. Dobierane do miejsca bólu. */
const BREAK = 'Co 30 minut zmień pozycję, a co godzinę wstań na 2–3 minuty.';
const BAND = 'Masz gumę do ćwiczeń? 2 minuty dziennie unoś z nią ręce w bok, od poniedziałku do piątku.';
const GLASSES = 'Okulary do czytania albo progresywne: ustaw ekran niżej, żeby nie zadzierać brody.';
const DESK: Partial<Record<Group, string[]>> = {
  plecy: [BREAK, 'Rozmowy telefoniczne prowadź na stojąco albo w marszu.', 'Oprzyj plecy o oparcie, a stopy połóż płasko na podłodze.', 'Wieczorem zrób „Po biurku”: kark, plecy i krzyż.'],
  szyja: [BREAK, 'Górny brzeg ekranu na wysokości oczu, a laptop na podstawce z osobną klawiaturą.', GLASSES, 'Przedramiona oprzyj na blacie, żeby barki mogły opaść.', BAND],
  bark: [BREAK, 'Przedramiona oprzyj na blacie, żeby barki mogły opaść.', 'Mysz trzymaj blisko klawiatury, nie z wyciągniętą ręką.', BAND],
  glowa: [BREAK, 'Górny brzeg ekranu na wysokości oczu.', GLASSES, 'Rozluźnij zęby: język na podniebieniu, zęby osobno.', BAND],
  reka: ['Mysz trzymaj blisko, a nadgarstek prosto.', 'Przedramię oprzyj na blacie na całej długości.', 'Co pół godziny puść mysz i kilka razy otwórz dłoń.'],
  biodro: [BREAK, 'Nie zakładaj nogi na nogę na długo i zmieniaj stronę.', 'Podłóż miękką poduszkę, jeśli boli od samego siedzenia.'],
  przod: [BREAK, 'Oprzyj plecy, żeby nie zapadać się w klatce.'],
};
const LEG = [BREAK, 'Pod biurkiem prostuj kolana i ruszaj stopami.'];
export const deskTips = (g: Group[]): string[] => [...new Set((g.length ? g : ['plecy' as Group]).flatMap((x) => DESK[x] ?? LEG))].slice(0, 5);
export const DESK_WHY: { t: string; url: string }[] = [
  { t: 'W badaniu 193 pracowników biurowych nowy ból krzyża w pół roku miało 9% osób, które robiły przerwy na ruch, 7% tych, które często zmieniały pozycję, i 33% tych, które siedziały jak dotąd. Ból karku: 17%, 17% i 44%.', url: 'https://doi.org/10.5271/sjweh.3949' },
  { t: 'U 198 dorosłych z częstym bólem karku i barków 2 minuty ćwiczeń z gumą dziennie, 5 razy w tygodniu, po 10 tygodniach zmniejszały ból o 1,4 punktu na 10 bardziej niż same porady.', url: 'https://doi.org/10.1016/j.pain.2010.11.016' },
];
