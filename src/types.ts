import type { StrokeId, ZoneId } from './masaz/typy';
/** Siła dowodów: A przeglądy i RCT, B małe badania lub konsensus, C tradycja zawodowa, D badania temu przeczą. */
export type Ev = 'A' | 'B' | 'C' | 'D';
export type Side = 'L' | 'R';
export type Pose = 'plecy' | 'brzuch';                       // leży na plecach / na brzuchu
/** Chwyty, które umie pokazać scena. */
export type Grip = 'kciuk' | 'kciuki' | 'opuszki' | 'szczypta' | 'dlon' | 'nasada' | 'piesc' | 'przedramie' | 'lokiec' | 'kolyska' | 'oburacz';
/** Jak pracuje dłoń na mięśniu: nacisk w miejscu, wolne przesuwanie wzdłuż włókien, przecieranie w poprzek, trzymanie bez nacisku, ugniatanie. */
export type Motion = 'ucisk' | 'wzdluz' | 'w-poprzek' | 'trzymanie' | 'ugniatanie';
/** teraz = 112, dzis = SOR lub nocna pomoc, tydzien = lekarz/fizjo w tym tygodniu, sam = można pracować samodzielnie. */
export type Urgency = 'teraz' | 'dzis' | 'tydzien' | 'sam';
export type Sport = 'bieganie' | 'plywanie' | 'rower' | 'silownia' | 'pilka' | 'rakieta' | 'wspinaczka' | 'skoki' | 'narty' | 'walka' | 'gory' | 'wiosla' | 'taniec' | 'biurko';
export type Group = 'glowa' | 'szyja' | 'bark' | 'reka' | 'plecy' | 'przod' | 'biodro' | 'udo' | 'kolano' | 'podudzie' | 'stopa';

/** Miejsce na ciele: środek (mm, prawa strona, x lewo+, y tył+, z góra+) i promień. Do wskazania palcem, malowania bólu i map emocji. */
export interface Place { id: string; name: string; group: Group; at: [number, number, number]; r: number; mid?: boolean;
  /** Miejsca dokładniejsze niż w opisach problemów: `as` mówi, które reguły bezpieczeństwa obowiązują, `mix`, do których miejsc jest blisko i jak bardzo (0–1). */
  as?: string[]; mix?: Record<string, number> }

export interface MusclePoint { id: string; name: string; refers: string[]; refersText: string }
export interface Muscle {
  id: string; pl: string; lat: string;
  /** Jedno zdanie: co człowiek czuje, gdy ten mięsień jest przeciążony. */
  feels: string;
  pose: Pose; poseNote?: string;
  points: MusclePoint[];                                     // id zgodne z public/model/points.json
  grip: Grip; motion: Motion;
  /** Droga palców od łatwego punktu kostnego do mięśnia. `on` to punkt kostny z points.json (kosci). */
  find: { t: string; od?: [number, number, number]; on?: string; z?: string; to?: ([number, number, number] | 'cel')[]; pt?: number[] }[];   // `to`: miejsca po drodze w mm atlasu (strona prawa), 'cel' to sam punkt; `pt`: krok tylko dla tych punktów; `od`: skąd palec rusza na samym początku; `z`: palec wraca najpierw na tę kość
  /** Ruch, po którym poznasz, że masz pod palcem właśnie ten mięsień. */
  check: string;
  press: string;                                             // jak i w którą stronę naciskać
  sec: number; reps: number;
  done: string[];                                            // po czym poznasz, że puściło
  retest: string;                                            // ruch przed i po
  self: string;                                              // jak zrobić to na sobie
  avoid: string; zones?: string[];                           // strefy z points.json (strefy)
  ev: Ev; evNote: string;
  advanced?: boolean;
  /** Mięsień tylko do obejrzenia: dlaczego apka nie uczy go uciskać i co zrobić zamiast tego. */
  look?: string;
}

export type Onset = 'nagle' | 'stopniowo';
export type Spread = 'palec' | 'linia' | 'dlon' | 'miesien';
export interface Test {
  id: string; name: string;
  who: 'sam' | 'para';                                       // sam na sobie / potrzebna druga osoba
  how: string[]; positive: string;
  /** Uczciwa informacja, ile wart jest wynik. */
  worth: string;
  /** Co pokazać na modelu. */
  pose: Pose | 'stoi'; focus: string;                        // id miejsca
  safety?: string;
  /** Zamiast „tak” i „nie”: odpowiedzi, które same rozdzielają dwa problemy. */
  pick?: { t: string; tests: Record<string, 'tak' | 'nie'> }[];
  /** Połowa innego testu: osobno się nie pojawia. */
  part?: true;
}
/** Dopasowanie problemu. Punkty dodaje silnik: miejsce 3, ruch 2, pora 2, początek 1, objaw 2, test według wagi. */
export interface Condition {
  id: string; name: string; med: string;
  places: Record<string, number>;                            // miejsce -> 1..3 (3 = typowe)
  spread?: Spread[]; onset?: Onset; moves?: string[]; when?: string[]; signs?: string[];
  sports?: Sport[];
  /** Wynik testu -> punkty. [dodatni, ujemny], np. [3, -2]. Nigdy nie wykluczaj groźnego problemu ujemnym testem. */
  tests?: Record<string, [number, number]>;
  /** Objawy lub testy, bez których problem jest mało prawdopodobny. Bez żadnego z nich spada na liście, ale zostaje do sprawdzenia testem. */
  key?: string[];
  urgency: Urgency;
  /** Czy wolno pracować rękami. */
  massage: 'tak' | 'lekko' | 'nie';
  what: string;                                              // co to najpewniej jest, prostym językiem
  tellApart: string;                                         // co przemawiałoby za czymś innym
  /** Praca rękami: punkty (id z points.json bez strony), w kolejności. */
  hands: string[]; handsNote: string;
  avoid: string;
  now: string[];                                             // co pomaga od razu poza masażem
  /** Co daje trwałą poprawę: zmiana obciążenia i najwyżej 1–2 ćwiczenia z najlepszymi dowodami. Masaż daje ulgę, to leczy. Puste, gdy decyduje lekarz. */
  fix: string[];
  sport?: string;                                            // co z treningiem
  time?: string; retest: string;
  ev: Ev; evNote: string;
  doctorIf: string;
}
/** Pytanie bezpieczeństwa. Odpowiedź „tak” zamyka pracę rękami. */
export interface Gate { id: string; q: string; head: string; any: string[]; groups: Group[] | 'all'; places?: string[]; note?: string; sports?: Sport[]; urgency: Exclude<Urgency, 'sam'>; title: string; what: string }

export interface EmotionStep { t: string; place: string; grip: Grip; motion: Motion; pose: Pose; sec: number; clip?: string; both?: true; via?: [number, number, number][]; name?: string; max?: number }   // max: najwyższy ból na tym kroku; via: długi ruch przez kilka miejsc (mm atlasu, strona prawa); both: dwie dłonie naraz, po prawej i po lewej
/** Krok do zrobienia w pojedynkę: zawsze pokazany w ruchu. */
export interface SoloStep { t: string; place: string; clip: string; sec: number }
export interface Emotion {
  id: string; name: string; short: string;
  felt: string[]; feltText: string;                          // tu ludzie to czują (id miejsc)
  cool?: string[];                                           // tu ludzie czują mniej, ciężar
  muscle: string[]; muscleText: string;                      // co mierzono w mięśniach (id miejsc)
  tradition: string[]; traditionText: string;
  steps: EmotionStep[]; solo: SoloStep[];
  ask?: { q: string; then: string; now?: true; dwoje?: true }[];  // pytania przed pracą: jedno „tak” zatrzymuje; now: 112; dwoje: tylko przy pracy we dwoje
  breath: string; breathSolo?: string; say: string[]; watch: string; done: string[]; never?: string;
  ev: Ev; evNote: string;
}
export interface Technique {
  id: string; name: string; aka?: string; short: string;
  use: string; steps: string[]; dose: string; done: string; stop: string; myth?: string;
  ev: Ev; evNote: string;
  demo: { point: string; grip: Grip; motion: Motion; pose: Pose; cross?: true };   // cross: skrzyżowane ręce
}
export interface Zone { id: string; name: string; what: string; harm: string; instead: string }
export interface RoutineStep { name: string; sub?: string; t: string; warn?: string; sec: number; reps?: number; own?: 'sam' | 'bok'; set?: string; mid?: true; both?: boolean; clip?: string; move?: string; point?: string; from?: [number, number, number]; to?: [number, number, number]; edge?: [number, number, number]; stop?: string; two?: boolean; grip?: Grip; motion?: Motion; pose?: Pose;
  /** Najpierw trzeba coś znaleźć palcem: zegar czeka na „Mam miejsce”. */
  mam?: true;
  /** Napis na przycisku, który omija ten krok, zanim się zacznie. */
  pomin?: string;
  /** Masaż większego miejsca obiema dłońmi: gdzie i jaką techniką. */
  rub?: { zone: ZoneId; stroke: StrokeId };
  /** Co ile sekund jeden ruch, gdy na ekranie jest zwolniony: kropka miga w tym rytmie. */
  rytm?: number;
  /** Zmiana ułożenia przed drugą stroną, np. przewrócenie się na drugi bok. */
  obrot?: string }
/** Dyscypliny, po których i przed którymi można zrobić masaż. */
export type DyscId = 'bieganie' | 'plywanie' | 'rower' | 'silownia-dol' | 'silownia-gora' | 'pilka' | 'rakieta' | 'wspinaczka' | 'skoki' | 'narty' | 'gory';
export type Kiedy = 'przed' | 'po' | 'jutro';
export interface Routine { id: string; sport: Sport | null; who: 'sam' | 'para'; name: string; claim: string; need: string[]; ask: string[]; steps: RoutineStep[];
  /** Masaż sportowy: dla kogo, kiedy, jak się go czuje i do jakiej bolesności przy dotyku. */
  masaz?: { dla: DyscId[]; kiedy: Kiedy[]; czuc: string; max: 3 | 5 | 10; uwaga?: string } }
export type GearId = 'pistolet' | 'pilka' | 'walek' | 'banki' | 'noze' | 'hak' | 'olejek' | 'cieplo' | 'zimno' | 'tasma' | 'klin' | 'mata' | 'orbita' | 'kompresja' | 'tens' | 'pas';
export interface Gear {
  id: GearId; name: string; aka?: string; short: string;
  /** Ocena zakupu: kup = realnie pomaga albo bardzo ułatwia pracę, opcja = miły dodatek, odpusc = szkoda pieniędzy lub ryzyko. */
  verdict: 'kup' | 'opcja' | 'odpusc'; why: string;
  good: string[];                                            // do czego się nadaje
  steps: string[]; dose: string; settings?: string;
  done: string; stop: string[];                              // kiedy i gdzie nie używać
  brief: [string, string];                                   // to samo w dwóch zdaniach: gdzie nie, kiedy przerwać
  buy: string[]; price?: string;                             // na co patrzeć przy zakupie; cena orientacyjna, tylko jeśli znaleziona
  ev: Ev; evNote: string;
}
/** Jak użyć sprzętu na danym mięśniu. */
export interface GearUse { gear: GearId; how: string; sec: number }
/** Mobilizacja z ruchem (koncepcja Mulligana): bezbolesne przesunięcie jednej kości względem drugiej, w trakcie własnego ruchu osoby. */
export interface JointTech {
  id: string; name: string; short: string;
  joint: string;                                             // np. „staw skokowy”
  who: 'sam' | 'para' | 'fizjo';                             // fizjo = tylko opis, nie do zrobienia w domu
  belt: boolean;
  conditions: string[];                                      // id z conditions-*.ts, do których pasuje
  /** Dla sceny: miejsce chwytu, kość trzymana, kość przesuwana, kierunek przesunięcia w układzie atlasu (prawa strona: x lewo+, y tył+, z góra+). */
  place: string; hold: string; move: string; glide: [number, number, number];
  setup: string; steps: string[]; motion: string;            // ruch wykonywany przez osobę
  dose: string; done: string; retest: string; stop: string[];
  ev: Ev; evNote: string;
}
/** Metody pracy z emocjami przez ciało: skąd się wzięły, co z nich brać, co mówią badania. */
export interface Somatic {
  id: string; name: string; origin: string; idea: string;
  /** Co z tej metody da się bezpiecznie zrobić we dwoje w domu. */
  take: string[]; leave: string;                             // co zostawić terapeucie
  who: 'dom' | 'terapeuta'; ev: Ev; evNote: string;
}

/* ---------- jak biegać ---------- */
/** Błąd albo nawyk biegowy: jak go zauważyć, co obciąża i jak zmienić. */
export interface RunFault {
  id: string; name: string;
  see: string;                                               // jak to sprawdzić samemu, np. film telefonem z boku
  why: string;                                               // co się wtedy dzieje, prostym językiem
  loads: string[];                                           // id miejsc z places.ts, które dostają więcej
  conditions: string[];                                      // id z conditions-*.ts, z którymi bywa łączony
  fix: string[]; cue: string;                                // co zrobić; jedno krótkie hasło do powtarzania w biegu
  trade: string;                                             // co po zmianie zaczyna pracować mocniej
  ev: Ev; evNote: string;
}
export interface RunDistance { id: string; name: string; pace: string; form: string[]; shoe: string; mistakes: string[]; build: string; ev: Ev; evNote: string }
export interface ShoeType { id: string; name: string; what: string; good: string[]; care: string[]; shifts: string; loads: string[]; how: string[]; ev: Ev; evNote: string }
export interface Shoe { id: string; name: string; type: string; facts: { k: string; v: string }[]; text: string; vs?: string; maybe?: string[]; ev: Ev; evNote: string }
