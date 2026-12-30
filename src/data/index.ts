import { MUSCLES_GORA } from './muscles-gora';
import { MUSCLES_DOL } from './muscles-dol';
import { CONDITIONS_KOLANO, TESTS_KOLANO } from './conditions-kolano-biodro';
import { CONDITIONS_STOPA, TESTS_STOPA } from './conditions-lydka-stopa';
import { CONDITIONS_GORA, TESTS_GORA } from './conditions-gora';
import { CONDITIONS_SPORT, TESTS_SPORT } from './conditions-sport';
import type { Condition, Muscle, Test } from '../types';

export const MUSCLES: Muscle[] = [...MUSCLES_GORA, ...MUSCLES_DOL];
export const MUSCLE: Record<string, Muscle> = Object.fromEntries(MUSCLES.map((m) => [m.id, m]));
/** Punkt pracy -> mięsień, do którego należy. */
export const POINT_MUSCLE: Record<string, Muscle> = Object.fromEntries(MUSCLES.flatMap((m) => m.points.map((p) => [p.id, m])));
export const CONDITIONS: Condition[] = [...CONDITIONS_KOLANO, ...CONDITIONS_STOPA, ...CONDITIONS_GORA, ...CONDITIONS_SPORT];
export const CONDITION: Record<string, Condition> = Object.fromEntries(CONDITIONS.map((c) => [c.id, c]));
export const TESTS: Test[] = [...TESTS_KOLANO, ...TESTS_STOPA, ...TESTS_GORA, ...TESTS_SPORT];
export const TEST: Record<string, Test> = Object.fromEntries(TESTS.map((t) => [t.id, t]));
