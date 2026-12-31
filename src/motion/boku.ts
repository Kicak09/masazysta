import { add, cross, dot, mul as scale, ramp, sub, unit, type V3 } from './math';
import { carry, influence, J, JOINTS, solve, type LimbPose, type Pose } from './rig';
import { clip, near, names, onSide, shot, tempo } from './clips';
import { SOLE } from './gait';
import { mirror } from './mirror';
import type { Help, Motion, Prop } from './types';

/** Praca na kimś, kto leży na boku: przy tych mięśniach to najlepsza pozycja. Bolącą stroną do góry, z poduszką między kolanami. */
const H = 0.66, f = new Float32Array(JOINTS.length); const jointAt = (v: V3): number => { influence(v[0], v[1], v[2], f); let b = 0; f.forEach((x, i) => { if (x > f[b]!) b = i; }); return b; };
interface Way { arm?: LimbPose; hip?: number; knee?: number; pose: Help['pose']; thumbs?: true; from: V3; view: [number, number, number]; slide?: number; push?: V3; say?: string }
const REACH: LimbPose = { ramie: { zgiecie: 132, bok: 6, rot: 10 }, lokiec: 62, palce: 14 };
export const SIDE_WAY: Record<string, Way> = {
  'gluteus-medius': { pose: 'kciuk', thumbs: true, from: [0.12, 0.75, -0.65], view: [28, 38, 1.35] },
  'gluteus-minimus': { pose: 'kciuk', thumbs: true, from: [0.12, 0.75, -0.65], view: [28, 38, 1.35] },
  fibulares: { pose: 'opuszki', from: [0.1, 0.8, 0.6], view: [-24, 36, 1.2], hip: 34, knee: 48 },
  'serratus-anterior': { pose: 'opuszki', from: [-0.55, 0.8, 0.25], view: [30, 34, 1.25], arm: REACH, slide: 0.05 },
  'quadratus-lumborum': { pose: 'opuszki', from: [0.1, 0.7, -0.75], view: [150, 34, 1.35], arm: REACH },
};
const LEGS: Prop[] = [-0.86, 0.86].flatMap((x) => [-0.28, 0.28].map((z): Prop => ({ kind: 'stopien', at: [x, SOLE, z], size: [0.06, H - SOLE - 0.08, 0.06] })));
const TABLE: Prop[] = [...LEGS, { kind: 'poduszka', at: [0, H - 0.09, 0], size: [1.98, 0.09, 0.74], color: '#4f9d8c' }, { kind: 'poduszka', at: [0.66, H, 0.05], size: [0.3, 0.1, 0.42] }];
const lift = (p: Pose): Pose => ({ ...p, at: add(p.at!, [0, H, 0]) });
const made = new Map<string, Motion>();
export function sideMotion(id: string, p: { s: V3; d: V3 }, side: 'R' | 'L' = 'R'): Motion | null {
  const w = SIDE_WAY[id]; if (!w) return null; const key = `${id}|${p.s.map((x) => x.toFixed(2)).join()}`; let m = made.get(key);
  if (!m) {
    const hip = w.hip ?? 48, knee = w.knee ?? 68; const body = lift(onSide({ legs: { R: { biodro: { zgiecie: hip, bok: 6 }, kolano: knee }, L: { biodro: { zgiecie: hip - 14 }, kolano: knee - 8 } }, ...(w.arm ? { arms: { R: w.arm } } : {}) }));
    const s = solve(body), j = jointAt(p.s), at = carry(s, j, p.s), n = unit(sub(at, carry(s, j, add(p.s, scale(p.d, 0.02))))); const kn = s.p[J['podudzie.R']]!, lo = s.p[J['podudzie.L']]!, y = lo[1] + 0.05;
    let from = unit(w.from); const k = dot(from, n); if (k < 0.3) from = unit(add(from, scale(n, 0.45 - k)));
    const t = tempo([1, 2.6, 'Dociskaj powoli, całym ciałem'], [1, 6, w.slide ? 'Jedź wolno wzdłuż żebra' : 'Trzymaj i czekaj, aż zmięknie'], [0, 2.4, 'Puszczaj powoli'], [0, 1, 'Przesuń o szerokość palca']);
    const slide = w.slide ? { slide: (q: number): V3 => [0, w.slide! * (0.5 - ramp(q, 0.2, 0.75)), 0] } : {}; const one: Help = { pose: w.pose, at: p.s, push: p.d, from, hand: 'R', ...slide };
    const c = unit(cross(n, from)), turned = unit(add(scale(from, 0.6), scale(c, 0.8))); const hands: Help[] = w.thumbs ? [one, { ...one, at: sub(p.s, scale(p.d, 0.0165)), from: turned, hand: 'L' }] : [one];
    const props: Prop[] = [...TABLE, { kind: 'poduszka', at: [(kn[0] + lo[0]) / 2 - 0.1, y, (kn[2] + lo[2]) / 2 - 0.02], size: [0.46, Math.max(0.05, kn[1] - y - 0.05), 0.24], color: '#e9efe9' }];
    m = { ...clip(`bok:${id}:${p.s.map((x) => x.toFixed(2)).join()}`, t, () => body, { props, views: names(['Z bliska', near(n[2] < -0.35 && w.thumbs ? 148 : w.view[0], w.view[1], w.view[2], at)], ['Cała postać', shot(w.view[0] * 0.8, 20, 3.4, [0, 0.72, 0])]) }), hands }; made.set(key, m);
  }
  return side === 'L' ? mirror(m) : m;
}
/** Samo ułożenie, widziane w całości, jeszcze bez dłoni. */
export const wide = (m: Motion): Motion => { const { hands: _h, cues: _c, ...rest } = m; void _h; void _c; return { ...rest, id: `${m.id}:uloz`, view: m.views![1]!.view, views: [...m.views!].reverse() }; };
