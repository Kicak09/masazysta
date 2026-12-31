import { useEffect, useState, type ReactNode } from 'react';
import type { Grip, Motion, Side } from '../types';
import type { BodyPose, Label, Mark, Show, Stage } from '../scene/stage';
import type { Route } from '../engine/droga';
import { LAND } from '../data/kosci';
import { useAwake, useStage } from '../hooks/stage';
import { PLACE } from '../data/places';
import { POINT_MUSCLE } from '../data';
import { Sheet } from './Sheet';
import { Tools, type View } from './Tools';
import { GRIP, Icon, MOTION, Timer } from './ui';

export interface Glide { hold: string; move: string; dir: [number, number, number]; spin?: boolean }
export interface PStep {
  t: string; body: ReactNode; pose: BodyPose; at: string;       // at: punkt pracy albo miejsce na ciele
  d?: number; view?: View; label?: string; land?: { id: string; name: string } | undefined; hands?: { grip: Grip; motion: Motion };
  places?: string[]; timer?: { sec: number; reps?: number; hint?: string[] }; glide?: Glide; route?: Route;                  // route: droga palca po skórze
  after?: ReactNode;                                           // pod minutnikiem: rzeczy, które czyta się przed pracą albo w przerwie
}
const RED = '#c2362b', TEAL = '#0f766e';
export function toShow(stage: Stage, s: PStep, view: View, side: Side): Partial<Show> {
  const real = stage.hasPoint(s.at), p = stage.point(s.at, side), m = p.m || null; const labels: Label[] = [], marks: Mark[] = [];
  if (s.land) { const at = stage.land(s.land.id, side); labels.push({ at, text: s.land.name }); marks.push({ at, r: 0.014, color: TEAL, a: 1, style: 2 }); }
  const r = s.route; if (r) { const seen = [...(r.from ? [r.from] : []), ...r.legs.map((l) => l.to), ...(r.line ?? []).map((x) => ({ k: 'kosc' as const, id: x }))]; for (const id of new Set(seen.map((w) => (w.k === 'kosc' ? w.id : '')).filter(Boolean))) labels.push({ at: stage.land(id, side), text: LAND[id]!.split(/ \(|,/)[0]! }); }
  if (s.label) labels.push({ at: p.s, text: s.label, tone: 'stop' });
  for (const id of s.places ?? []) { const q = stage.place(id, side); marks.push({ at: q.at, r: q.r * 1.1, color: RED, a: 0.55, style: 0 }); }
  if (!real) { const q = stage.place(s.at, side); marks.push({ at: q.at, r: q.r, color: s.hands ? TEAL : RED, a: 0.5, style: 0 }); }
  const g = s.glide, bones = g ? [g.hold, g.move].map((x) => stage.part(x, side)).filter((x): x is string => !!x) : [];
  const arrows = g && !g.spin ? [{ at: p.s.clone().addScaledVector(p.d, -0.05), dir: p.s.clone().set(side === 'L' ? -g.dir[0] : g.dir[0], g.dir[2], -g.dir[1]).normalize(), color: TEAL }] : [];
  const layer = view === 'skora' || view === 'okno' ? 0 : view === 'miesnie' ? (m ? stage.layerOf(m) : 1) : 4;
  return { pose: s.pose, layer, window: view === 'okno' && real ? { point: s.at, side } : null, glow: m && (layer || view === 'okno') ? [m] : [], bones, only: view === 'miesnie' && !!m, marks, labels, ring: real && !r ? { point: s.at, side } : null, trace: r ? { id: `${s.at}|${s.t}`, side, route: r, ...(m ? { part: m } : {}) } : null, work: s.hands && view !== 'okno' ? { point: s.at, side, ...s.hands } : null, hands: true, zones: view === 'nerwy', vessels: view === 'nerwy', arrows, tension: 1, move: null };
}
export function Player({ id, title, sub, steps, end, back, side, onSide, warn }: { id: string; title: string; sub?: ReactNode; steps: PStep[]; end?: ReactNode; back: { href: string; label: string }; side: Side; onSide: (s: Side) => void; warn?: ReactNode }) {
  const { stage } = useStage(); const [i, setI] = useState(0), [pick, setPick] = useState<View | null>(null), [busy, setBusy] = useState(false); useAwake(busy);
  useEffect(() => { setI(0); setPick(null); }, [id]);
  const last = i >= steps.length, s = steps[Math.min(i, steps.length - 1)]!, view = pick ?? s.view ?? 'skora'; const mid = !!PLACE[s.at]?.mid;
  useEffect(() => { if (!stage) return; stage.set(toShow(stage, s, view, side)); }, [stage, id, i, view, side]); // eslint-disable-line
  // Kamera rusza się tylko przy zmianie kroku lub strony. Zmiana podglądu zostawia ujęcie, które ustawił człowiek.
  useEffect(() => { if (!stage) return; if (s.route) { stage.lookTrace(); stage.restart(); return; } const p = stage.point(s.at, side); if (s.hands && s.pose !== 'stoi') stage.lookAtPoint(s.at, side, { point: s.at, side, ...s.hands }, s.d ?? 0.8); else stage.look({ at: p.s, n: p.d.clone().negate(), d: s.d ?? 0.9 }); stage.restart(); }, [stage, id, i, side]); // eslint-disable-line
  const step = (n: number) => { setI(Math.max(0, Math.min(steps.length + (end ? 0 : -1), n))); setPick(null); };
  const views: View[] = s.route ? ['skora', 'miesnie', 'kosci', 'nerwy'] : stage?.hasPoint(s.at) ? ['skora', 'okno', 'miesnie', 'kosci', 'nerwy'] : ['skora', 'miesnie', 'kosci', 'nerwy'];
  return (
    <>
      <Tools views={views} view={view} onView={setPick} side={side} {...(mid ? {} : { onSide })} motion={(!!s.route || (!!s.hands && view !== 'okno')) && !last} back={back} />
      <Sheet id={`${id}-${i}`} size={last ? 'true' : 'mid'} foot={
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-quiet" onClick={() => step(i - 1)} disabled={i === 0} aria-label="Poprzedni krok"><Icon name="back" className="size-5" /></button>
          <div className="flex flex-1 justify-center gap-1" aria-hidden="true">{[...steps, ...(end ? [0] : [])].map((_, n) => <span key={n} className={`h-1.5 max-w-6 flex-1 rounded-full ${n === i ? 'bg-main' : n < i ? 'bg-main/45' : 'bg-line'}`} />)}</div>
          {i < steps.length - (end ? 0 : 1) ? <button type="button" className="btn btn-main" onClick={() => step(i + 1)}>Dalej<Icon name="next" className="size-5" /></button> : <a className="btn btn-main" href={`#${back.href}`}>Gotowe</a>}
        </div>}>
        <p className="text-base font-semibold text-mute">{title}{!last && steps.length > 1 && <span className="block font-normal">{`Krok ${i + 1} z ${steps.length}`}</span>}</p>
        {last ? end : (
          <div className="space-y-3">
            <h1 className="text-2xl" tabIndex={-1}>{s.t}</h1>
            {i === 0 && sub}
            {s.hands && <p className="flex flex-wrap gap-x-2 rounded-xl bg-main/8 px-3 py-2 font-semibold text-deep"><span>{GRIP[s.hands.grip]}:</span><span className="font-normal">{MOTION[s.hands.motion]}</span></p>}
            <div className="space-y-3">{s.body}</div>
            {s.timer && <Timer key={`${id}-${i}`} sec={s.timer.sec} {...(s.timer.reps ? { reps: s.timer.reps } : {})} {...(s.timer.hint ? { hint: s.timer.hint } : {})} onRun={setBusy} />}
            {s.after}
            {i === 0 && warn}
          </div>
        )}
      </Sheet>
    </>
  );
}
export const muscleOf = (p: string) => POINT_MUSCLE[p];
