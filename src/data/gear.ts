import type { Gear, GearUse } from '../types';
export const GEAR: Gear[] = [];
/** id mięśnia -> sprzęt, który się do niego nadaje, w kolejności od najlepszego. */
export const GEAR_FOR: Record<string, GearUse[]> = {};
/** id mięśnia -> dlaczego tu nie wolno używać sprzętu. */
export const GEAR_NEVER: Record<string, string> = {};
