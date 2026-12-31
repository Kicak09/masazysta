import type { V3 } from '../motion/math';
import { armTo, solve, type Pose } from '../motion/rig';
import type { Side } from '../types';
import type { ZoneId } from './typy';

const cache = new Map<string, Pose>();
/** Ułożenie leżącej osoby inne niż zwykłe. Przy masażu przodu uda dłoń leży na brzuchu, żeby nie wchodziła w drogę dłoniom masującym. */
export function lyingPose(zone: ZoneId, side: Side): Pose | null {
  if (zone !== 'udo-przod') return null; const had = cache.get(side); if (had) return had;
  const m = side === 'R' ? -1 : 1, wrist: V3 = [m * 0.1, 1.09, 0.135], a = armTo(solve({}), side, wrist, 62), p: Pose = { [side]: { ramie: a.ramie, lokiec: a.lokiec, palce: 14 } }; cache.set(side, p); return p;
}
