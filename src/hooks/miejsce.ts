import type { Vector3 } from 'three';   // tylko typ: trójwymiar doładowuje się osobno
import { PLACE, PLACES } from '../data/places';
import type { Mark, Stage } from '../scene/stage';
import type { Side } from '../types';
import { isBoth, type Case, type Dot } from '../engine/triage';

export interface Near { id: string; away: number; gap: number }
/** Miejsca od najlepiej pasującego do stuknięcia. Liczy się odległość od brzegu miejsca, a nie od jego środka: duży mięsień nie przegrywa z małym guzkiem obok. Druga strona nogi jest blisko w centymetrach, więc liczy się też kierunek skóry. */
export const nearest = (stage: Stage, p: { at: Vector3; n: Vector3 }, side: Side): Near[] => PLACES.map((x) => { const q = stage.place(x.id, side), away = q.at.distanceTo(p.at), gap = Math.max(0, away - q.r) + 0.055 * (1 - q.n.dot(p.n)); return { id: x.id, away, gap, s: gap + away * 0.02 + Math.min(1, away / q.r) * 0.004 }; }).sort((a, b) => a.s - b.s).map(({ id, away, gap }) => ({ id, away, gap }));

/** Zapis stuknięcia: zawsze jak po prawej stronie, żeby „Lewa | Prawa” przenosiło znak w lustrze. */
export function dotOf(p: { at: Vector3; n: Vector3 }, list: Near[]): Dot {
  const f = p.at.x > 0 ? -1 : 1, r = (x: number) => Math.round(x * 1e4) / 1e4; const also = list.slice(1).filter((x) => x.gap < Math.max(0.008, list[0]!.gap + 0.006)).slice(0, 2).map((x) => x.id);
  return { at: [r(p.at.x * f), r(p.at.y), r(p.at.z)], n: [r(p.n.x * f), r(p.n.y), r(p.n.z)], ...(also.length ? { also } : {}) };
}
/** Stuknięcie z boku znaczy jedną stronę, także przy karku i potylicy: drugi znak pojawiałby się tam, gdzie nikt nie stuknął. */
export const oneSide = (p: { at: Vector3 }, place: string): false | undefined => (!PLACE[place]!.mid && Math.abs(p.at.x) > 0.012 ? false : undefined);
/** Gdzie dokładnie boli: tam, gdzie ktoś stuknął, a bez stuknięcia (wybór z listy) środek miejsca. */
export function spot(stage: Stage, k: Pick<Case, 'dots'>, place: string, side: Side): { at: Vector3; n: Vector3; r: number; exact: boolean } {
  const q = stage.place(place, side), d = k.dots?.[place]; if (!d) return { ...q, exact: false }; const f = side === 'L' ? -1 : 1;
  return { at: q.at.clone().set(d.at[0] * f, d.at[1], d.at[2]), n: q.n.clone().set(d.n[0] * f, d.n[1], d.n[2]), r: 0.016, exact: true };
}
const RED = '#c2362b';
export const painMarks = (stage: Stage, k: Case): Mark[] => k.places.flatMap((p) => (isBoth(k) && !PLACE[p]!.mid ? (['R', 'L'] as const) : [k.side]).flatMap((s): Mark[] => { const q = spot(stage, k, p, s); return q.exact ? [{ at: q.at, r: 0.03, color: RED, a: 0.55, style: 3 }, { at: q.at, r: 0.011, color: '#8f1d14', a: 1, style: 3 }] : [{ at: q.at, r: q.r * 1.1, color: RED, a: 0.62, style: 0 }]; }));
