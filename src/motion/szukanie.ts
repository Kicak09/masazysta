import type { Muscle } from '../types';
import type { Route } from '../engine/droga';
import { BONE_LAY } from '../data/palec';
import { mirror } from './mirror';
import { PALM, sideMotion, wide } from './boku';
import type { V3 } from './math';
import type { Motion } from './types';
import { layOf, type Lay } from './ulozenia';

/** W jakim ułożeniu palec szuka mięśnia: to samo na ekranie mięśnia i w prowadzonym planie. `i` to numer kroku szukania. */
export function findLay(m: Muscle, route: Route, i: number, at: { s: V3; d: V3 } | null): Lay | Motion | undefined {
  if (PALM(m.id)) return 'dlon-w-gore'; const lies = at && sideMotion(m.id, at); if (lies) return wide(lies); if (m.id === 'suboccipitales') return 'kark-w-dol';
  return i === 0 && route.legs.some((l) => l.to.k === 'kosc' && l.to.id === 'c7') ? BONE_LAY.c7 : undefined;
}
export const layMotion = (lay: Lay | Motion, side: 'R' | 'L'): Motion => (typeof lay === 'string' ? layOf(lay, side) : side === 'L' ? mirror(lay) : lay);
