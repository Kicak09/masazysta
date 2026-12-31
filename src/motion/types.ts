import type { Pose } from './rig';
import type { V3 } from './math';

/** Rzeczy w gabinecie, które pojawiają się tylko z danym ruchem. Wymiary w metrach, układ jak ciało. */
export type Prop =
  | { kind: 'bieznia'; slope?: number; camber?: number }
  | { kind: 'mata'; z?: number; long?: 'x' | 'z' }
  | { kind: 'stopien'; at: V3; size: V3 }
  | { kind: 'sciana'; z: number }
  | { kind: 'krzeslo'; z: number }
  | { kind: 'poduszka'; at: V3; size: V3; color?: string }
  | { kind: 'pilka'; between: [Anchor, Anchor]; r: number }
  | { kind: 'hantel'; at: Anchor }
  | { kind: 'guma'; path: (Anchor | V3)[] }
  | { kind: 'pion'; at: Anchor; color?: string }               // pionowa linia od miejsca na ciele do podłoża
  | { kind: 'laczy'; a: Anchor; b: Anchor; more?: number; color?: string } // linia przez dwa miejsca, przedłużona na boki
  | { kind: 'tor'; x: number; color?: string }                 // linia na taśmie bieżni
  | { kind: 'slad'; side: 'R' | 'L'; color?: string }          // gdzie stopa dotyka ziemi
  | { kind: 'fala'; side: 'R' | 'L' }                          // głośne lądowanie
  | { kind: 'buty'; stack: [number, number]; color: string; plate?: boolean };
/** Miejsce na ciele, które jedzie razem z ruchem. */
export interface Anchor { on: V3 }
export interface View { az: number; el: number; d: number; at: V3 }
/** Dłoń drugiej osoby: trzyma, daje opór albo uciska miejsce, które jedzie razem z ciałem. `at` i `push` ze stania, `from` (skąd wychodzi przedramię) w układzie sceny. */
export interface Help { at: V3; push: V3; from: V3; pose: 'dlon' | 'kciuk' | 'palec' | 'opuszki' | 'szczypta'; hand?: 'R' | 'L'; show?(k: number): number }
/** Jeden ruch w pętli. `pose(k)` dostaje część cyklu 0–1. */
export interface Motion {
  id: string; dur: number; pose(k: number): Pose; lift?: number;
  /** Bieg: która noga jest w podporze i w jakiej części. */
  phase?(k: number, side: 'L' | 'R'): { stance: boolean; k: number };
  props?: Prop[]; belt?: number; view: View; views?: { name: string; view: View }[];
  hands?: Help[];
  /** Fazy z krótkim podpisem, żeby było wiadomo, co teraz robić. */
  cues?: { from: number; text: string }[];
}
