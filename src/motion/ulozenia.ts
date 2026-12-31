import { add, type V3 } from './math';
import { J, solve, type LimbPose, type Pose } from './rig';
import { CHAIR, crook, fig4, MAT, MATX, MATZ, near, onSide, PILLOW_SIDE, prone, reach, sit, stand, supine } from './clips';
import { SOLE } from './gait';
import { mirror } from './mirror';
import type { Motion, Prop } from './types';

/** Ułożenia, w których szuka się miejsca palcem. Ciało leży lub siedzi nieruchomo, a palec idzie po nim swoją drogą. */
export type Lay = 'kolano-zgiete' | 'kolano-luzne' | 'siad' | 'kostka-na-kolanie' | 'stopa-na-krzesle' | 'noga-prosta' | 'na-boku' | 'dlon-w-gore' | 'dlon-w-dol' | 'lokiec-zgiety' | 'kark-w-dol' | 'reka-na-krzyzu' | 'goldeb';
export const DESK = 0.76, DESK_PROPS: Prop[] = [{ kind: 'stopien', at: [-0.12, DESK - 0.03, 0.42], size: [0.92, 0.03, 0.56] }, ...[-0.52, 0.28].flatMap((x) => [0.2, 0.64].map((z): Prop => ({ kind: 'stopien', at: [x, SOLE, z], size: [0.05, DESK - SOLE - 0.03, 0.05] })))];
const desk = (skret: number, zgiecie: number, at: V3 = [-0.34, DESK + 0.045, 0.42]): Pose => reach(sit({ trunk: { ledzwie: [6, 0, 0], klatka: [6, 0, 0], szyja: [6, 0, 0] } }), { R: at, L: [0.24, DESK + 0.045, 0.36] }, 24, { dlon: { zgiecie, skret }, palce: 10 });
const loose: LimbPose = { biodro: { zgiecie: 14, rot: -8 }, kolano: 26, kostka: { grzbiet: -20 } };
const CUSHION = (p: Pose): Prop => { const s = solve(p), k = s.p[J['podudzie.R']]!; return { kind: 'poduszka', at: [k[0], SOLE, k[2] - 0.02], size: [0.24, Math.max(0.05, k[1] - 0.075 - SOLE), 0.16] }; };
/** Skąd patrzeć, po kolei: pierwsze ujęcie, z którego widać całą drogę palca. */
const EYE: Record<Lay, [number, number][]> = {
  'kolano-zgiete': [[-64, 20], [84, 26], [-110, 22]], 'kolano-luzne': [[-66, 26], [80, 34], [-100, 24]], siad: [[-58, 14], [-96, 10], [38, 14], [-128, 16], [160, 10], [180, 8]], 'kostka-na-kolanie': [[-18, 28], [24, 34], [-58, 20], [64, 22]], 'stopa-na-krzesle': [[-52, 26], [44, 28], [-96, 18]], 'noga-prosta': [[-52, 30], [44, 32], [-96, 22]], 'na-boku': [[26, 40], [150, 34], [-30, 36]],
  'dlon-w-gore': [[44, 8], [56, 10], [30, 6], [10, 20], [-20, 30]], 'dlon-w-dol': [[-72, 28], [44, 36], [-24, 40], [20, 40]], 'lokiec-zgiety': [[-112, 6], [-150, 8], [-70, 4]], 'kark-w-dol': [[156, 14], [-156, 14], [180, 20]], 'reka-na-krzyzu': [[-140, 50], [140, 50]], goldeb: [[-120, 26], [-88, 20], [120, 26]],
};
const MAKE: Record<Lay, () => { pose: Pose; props: Prop[] }> = {
  'kolano-zgiete': () => ({ pose: { ...crook({ legs: { L: {} } }) }, props: [MATZ] }),
  'kolano-luzne': () => { const pose = supine({ legs: { R: loose } }); return { pose, props: [MATZ, CUSHION(pose)] }; },
  siad: () => ({ pose: sit({}), props: [CHAIR] }),
  'kostka-na-kolanie': () => ({ pose: fig4({}, 0), props: [CHAIR] }),
  'stopa-na-krzesle': () => { const p = sit({ legs: { R: { biodro: { zgiecie: 84, bok: 6 }, kolano: 22, kostka: { grzbiet: -8 } } } }), f = solve(p).p[J['stopa.R']]!; return { pose: p, props: [CHAIR, { kind: 'poduszka', at: [f[0], SOLE, f[2] - 0.02], size: [0.34, Math.max(0.1, f[1] - 0.055 - SOLE), 0.34] }] }; },
  'noga-prosta': () => { const p = sit({ legs: { R: { biodro: { zgiecie: 82, bok: 5 }, kolano: 5, kostka: { grzbiet: -10 } } } }), f = solve(p).p[J['stopa.R']]!; return { pose: p, props: [CHAIR, { kind: 'poduszka', at: [f[0], SOLE, f[2] - 0.04], size: [0.32, Math.max(0.1, f[1] - 0.05 - SOLE), 0.3] }] }; },
  'na-boku': () => ({ pose: onSide({ legs: { R: { biodro: { zgiecie: 44, bok: 4 }, kolano: 62 }, L: { biodro: { zgiecie: 36 }, kolano: 60 } } }), props: [MATX, PILLOW_SIDE] }),
  'dlon-w-gore': () => ({ pose: sit({ arms: { R: { ramie: { zgiecie: 24, bok: 58, rot: -10 }, lokiec: 38, dlon: { skret: -50, zgiecie: 6 }, palce: 16 }, L: { ramie: { zgiecie: 26, bok: 4 }, lokiec: 62, palce: 16 } } }), props: [CHAIR] }),
  'dlon-w-dol': () => ({ pose: desk(92, -30), props: [CHAIR, ...DESK_PROPS] }),
  'lokiec-zgiety': () => ({ pose: stand({ arms: { R: { ramie: { zgiecie: 30, bok: 34, rot: 6 }, lokiec: 88, palce: 24 }, L: { ramie: { zgiecie: 4, bok: 8 }, lokiec: 10, palce: 14 } } }), props: [] }),
  'kark-w-dol': () => ({ pose: sit({ trunk: { ledzwie: [2, 0, 0], klatka: [8, 0, 0], szyja: [24, 0, 0], glowa: [12, 0, 0] } }), props: [CHAIR] }),
  'reka-na-krzyzu': () => { const p = prone({}); return { pose: { ...p, R: { ...p.R, ramie: { zgiecie: -26, bok: 14, rot: 62 }, lokiec: 78, palce: 20 } }, props: [MATZ] }; },
  goldeb: () => { const p = prone({ legs: { R: { kolano: 88, kostka: { grzbiet: 0 } } } }); return { pose: p, props: [MATZ] }; },
};
const made = new Map<string, Motion>(); void add; void MAT;
export function layOf(id: Lay, side: 'R' | 'L' = 'R'): Motion {
  const key = `${id}.${side}`; let m = made.get(key); if (!m) { const { pose, props } = MAKE[id](); const base: Motion = { id: `uloz:${id}`, dur: 4, still: true, pose: () => pose, props, view: near(...EYE[id][0]!, 1.6, [0, 0.6, 0]), views: EYE[id].map(([az, el], i) => ({ name: `${i}`, view: near(az, el, 1.6, [0, 0.6, 0]) })) }; m = side === 'L' ? mirror(base) : base; made.set(key, m); } return m;
}
export const LAYS = Object.keys(MAKE) as Lay[];
