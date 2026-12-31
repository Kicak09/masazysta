import type { Pose } from './rig';
import type { V3 } from './math';

/** Rzeczy w gabinecie, które pojawiają się tylko z danym ruchem. Wymiary w metrach, układ jak ciało. */
export type Prop =
  | { kind: 'bieznia'; slope?: number; camber?: number }
  | { kind: 'mata'; z?: number; long?: 'x' | 'z' }
  | { kind: 'stopien'; at: V3; size: V3 }
  | { kind: 'sciana'; z: number }
  | { kind: 'krzeslo'; z: number; low?: boolean }
  | { kind: 'poduszka'; at: V3; size: V3; color?: string }
  | { kind: 'pilka'; between: [Anchor, Anchor]; r: number }
  | { kind: 'hantel'; at: Anchor }
  | { kind: 'walek'; at: V3 | ((k: number) => V3); r: number; len: number }            // wałek do masażu, oś w poprzek
  | { kind: 'kulka'; at: V3 | ((k: number) => V3); r: number }
  | { kind: 'narzedzie'; tool: 'pistolet' | 'orbita' | 'banka' | 'noz'; at: (k: number) => V3; push: V3 }   // sprzęt w dłoni, dotyka skóry w `at` i jedzie z ciałem
  | { kind: 'druga-osoba'; hips: V3; face: V3; lean: number; legs: 'kleczy' | 'stoi'; arms: Anchor[] }   // prosta sylwetka pomagającego: biodra, kierunek patrzenia, odchylenie, dłonie
  | { kind: 'guma'; path: (Anchor | V3)[]; r?: number; color?: string }   // guma albo pas: r to połowa grubości
  | { kind: 'luk'; at: Anchor | V3; axis: V3; from: V3; deg: number; r: number }   // obrót: łuk wokół osi, od kierunku `from` o `deg` stopni
  | { kind: 'strzala'; at: Anchor; dir: V3 }                    // kierunek przesunięcia, jedzie z ciałem
  | { kind: 'pion'; at: Anchor; color?: string }               // pionowa linia od miejsca na ciele do podłoża
  | { kind: 'laczy'; a: Anchor; b: Anchor; more?: number; color?: string } // linia przez dwa miejsca, przedłużona na boki
  | { kind: 'woda'; top: number }                               // kawałek basenu: powierzchnia na tej wysokości
  | { kind: 'linia'; a: V3; b: V3; color?: string }            // linia nieruchoma w scenie
  | { kind: 'tor'; x: number; color?: string }                 // linia na taśmie bieżni
  | { kind: 'slad'; side: 'R' | 'L'; color?: string }          // gdzie stopa dotyka ziemi
  | { kind: 'fala'; side: 'R' | 'L' }                          // głośne lądowanie
  | { kind: 'buty'; stack: [number, number]; color: string; plate?: boolean };
/** Miejsce na ciele, które jedzie razem z ruchem. */
export interface Anchor { on: V3 }
export interface View { az: number; el: number; d: number; at: V3 }
/** Dłoń drugiej osoby: trzyma, daje opór albo uciska miejsce, które jedzie razem z ciałem. `at` i `push` ze stania, `from` (skąd wychodzi przedramię) w układzie sceny. `own`: to ręka osoby na modelu, jej ramię dochodzi do dłoni samo. `dent`: o ile metrów skóra ugina się pod palcami, `wide`: jak szeroko, `say`: własny podpis dłoni, `lies`: dłoń leży na drugiej dłoni i sama skóry nie ugina. */
export interface Help { at: V3; push: V3; from: V3; pose: 'dlon' | 'kciuk' | 'palec' | 'dwa' | 'talia' | 'opuszki' | 'szczypta' | 'chwyt' | 'nasada' | 'grzbiet' | 'wglab' | 'objecie'; hand?: 'R' | 'L'; part?: string; own?: true; fix?: true; jedzie?: true; say?: string; /** Pcha w tę stronę: przy dłoni jest strzałka. Przedział: tylko w tej części ruchu. */ pcha?: true | [number, number]; /** W tej części ruchu to osoba lekko pcha w dłoń: strzałka idzie od ciała do dłoni. */ opor?: [number, number]; /** Dłoń leży na ręczniku, a nie na skórze. */ recznik?: true; dent?(k: number): number; wide?: number; lies?: true; show?(k: number): number; slide?(k: number): V3 }
/** Jeden ruch w pętli. `pose(k)` dostaje część cyklu 0–1. */
export interface Motion {
  id: string; dur: number; pose(k: number): Pose; lift?: number;
  /** Rusza się osoba, a dłoń tylko stawia opór: strzałka i podpis mówią o osobie. */
  person?: true;
  /** Kto prowadzi ruch, gdy nie wynika to z podpowiedzi: pomagający („ty”) albo osoba. */
  rusza?: 'ty' | 'osoba';
  /** Kierunek pokazują strzałki przy dłoniach, więc bez łuku przy głowie albo stopie. */
  bezLuku?: true;
  /** W tych częściach cyklu nic się nie rusza: strzałka przy ciele znika. */
  cisza?: [number, number][];
  /** Strzałka pokazuje drogę bioder, a nie rąk. */
  biodra?: true;
  /** Drobne potrząsanie: mała strzałka w obie strony przy dłoniach, a w czasie odciągu krótka strzałka w stronę masującego. */
  /** Łuk ruchu rysowany w tym miejscu ciała (staw i punkt w staniu), gdy koniec ręki albo nogi wypada poza kadr. */
  luk?: { j: string; p: V3; oba?: true };
  /** Strzałka idzie dokładnie za ruchem: znika, gdy ciało stoi, i pokazuje też drogę na drugą stronę. */
  wiernie?: true;
  drobno?: { koniec: string; bok: V3; obok: V3; ciag: V3; od: number; do: number; ciagOd: number };
  /** Osoba, która pracuje, klęczy obok. */
  kleczy?: true;
  /** Samo ułożenie, bez ruchu. Palec może wtedy szukać miejsca na tak ułożonym ciele. */
  still?: true;
  /** Bieg: która noga jest w podporze i w jakiej części. */
  phase?(k: number, side: 'L' | 'R'): { stance: boolean; k: number };
  /** Palec badającego leży na sprawdzanym miejscu: scena sama wybiera ujęcie i stronę, z której wchodzi ręka, żeby nic go nie zasłaniało. */
  probe?: true;
  props?: Prop[]; belt?: number; view: View; views?: { name: string; view: View }[];
  hands?: Help[];
  /** Gdzie stoi osoba, której dłonie widać. Wtedy z daleka widać całą jej sylwetkę. */
  place?: 'stol' | 'mata' | 'krzeslo';
  /** Ile razy wolniej płynie film w tej chwili ruchu (1 to normalnie): w ważnym momencie prawie staje. */
  linger?(k: number): number;
  /** Jak mocno napina się podświetlony mięsień (0–1): jaśnieje i pęcznieje. */
  flex?(k: number): number;
  /** Fazy z krótkim podpisem, żeby było wiadomo, co teraz robić. */
  cues?: { from: number; text: string }[];
}
