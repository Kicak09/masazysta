import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Grip, Motion, Side } from '../types';
import type { BodyPose, Label, Mark, Pin, Show, Stage } from '../scene/stage';
import type { Motion as Clip } from '../motion/types';
import { checkMotion } from '../motion/checks';
import { mirror } from '../motion/mirror';
import type { Route } from '../engine/droga';
import { layOf, type Lay } from '../motion/ulozenia';
import { HOLD, LAND } from '../data/kosci';
import { BONE } from '../data/atlas';
import { LUMP, SPOTS } from '../data/nauka';
import { useAwake, useStage } from '../hooks/stage';
import { HEADSIDE, PLACE } from '../data/places';
import { POINT_MUSCLE } from '../data';
import { END_VIEW, FIELDS, fieldsOf, TWO } from '../data/przyczepy';
import type { Patch } from '../scene/pola';
import { Sheet } from './Sheet';
import { Tools, type View } from './Tools';
import { GRIP, Icon, MOTION, Timer } from './ui';

export interface Glide { hold: string; move: string; dir: [number, number, number]; spin?: boolean }
export interface PStep {
  t: string; body: ReactNode; pose: BodyPose; at: string;       // at: punkt pracy albo miejsce na ciele
  d?: number; view?: View; label?: string; land?: { id: string; name: string } | undefined; hands?: { grip: Grip; motion: Motion; both?: boolean | undefined; two?: boolean | undefined; cross?: boolean | undefined; via?: [number, number, number][] | undefined };
  places?: string[]; cool?: string[]; blanket?: [number, number]; tense?: string[]; timer?: { sec: number; reps?: number; hint?: string[] }; glide?: Glide; route?: Route;                  // route: droga palca po skórze
  bone?: string; check?: { kind: string; say?: [string, string]; bare?: true }; tags?: [string, string][]; move?: Clip;   // bone: guzek zamiast punktu; check: mały ruch z palcem na miejscu; move: osoba w ruchu (strona prawa)
  dots?: string;                                               // punkt kostny zaznaczony plamką po obu stronach, np. dołeczki nad pośladkami
  vessel?: true;                                               // w kroku z ruchem widać też tętnice
  tendon?: string;                                                             // mięsień, którego ścięgno ma się napiąć przy kości
  ends?: { a: string[]; b: string[]; id?: string };                          // nauka: kości początku i końca mięśnia, w dwóch kolorach
  pass?: { label: string; on: () => void };                    // przycisk zamiast „Dalej”: zapisuje odpowiedź i od razu idzie dalej
  gate?: true;                                                 // pytania o bezpieczeństwo: nagłówek z wyborami czeka na następny krok
  block?: boolean;                                             // dopóki true, nie da się przejść dalej
  lay?: Lay | Clip;                                                   // ułożenie, w którym palec szuka miejsca
  first?: ReactNode; clock?: 'top';                            // first: ważne zdanie nad zegarem; clock: zegar przed opisem, gdy opis jest długi
  after?: ReactNode;                                           // pod minutnikiem: rzeczy, które czyta się przed pracą albo w przerwie
}
/** Część modelu zlewająca wiele kości: zamiast koloru dostaje plamkę na samym miejscu. */
export const lump = (part: string): boolean => LUMP.has(part.replace(/\.[LR]$/, ''));
/** Kości przyczepów: gdzie znane jest pole, świeci pole, a nie cała kość. */
export function endsOf(stage: Stage, e: { a: string[]; b: string[]; id?: string }, side: Side): { a: string[]; b: string[]; patches: Patch[] } {
  const on = (l: string[]) => l.map((x) => stage.part(x, side)).filter((x): x is string => !!x && !lump(x)), spot = (p: string): [number, number, number] => { const q = stage.boneAt(p, 'R').q; return [q.x * 1000, -q.z * 1000, q.y * 1000]; };
  const cut = (k: 'a' | 'b', tone: 1 | -1) => { const l = e[k]; if (!e.id) return { whole: on(l), p: [] }; const r = fieldsOf(e.id, k, l.filter((x) => !LUMP.has(x)), spot); return { whole: on(r.whole), p: l.length ? r.fields.map((f): Patch => ({ f, side, tone })) : [] }; };
  const A = cut('a', -1), B = cut('b', 1); return { a: A.whole, b: B.whole.filter((x) => !A.whole.includes(x)), patches: [...A.p, ...B.p] };
}
/** Plamki na przyczepach mięśnia: początek pomarańczowy, koniec zielony. */
export function spotsOf(stage: Stage, id: string | undefined, side: Side, names: boolean): Pick<Show, 'pins' | 'labels'> & { pins: Pin[] } {
  const s = id ? SPOTS[id] : undefined, pins: Pin[] = [], labels: Label[] = []; if (!s) return { pins, labels };
  for (const [list, color] of [[s.a ?? [], '#db6b0f'], [s.b ?? [], '#0f766e']] as const) for (const p of list) { const q = stage.boneSpot(p, side), t = typeof p === 'string' ? BONE[p]!.pro ?? BONE[p]!.name : p[3]; pins.push({ at: q, q, color }); if (names && t) labels.push({ at: q, text: t.replace(/ \(.*$/, ''), color }); }
  return { pins, labels };
}
/** Skąd patrzeć na mięsień w nauce, gdy kierunek ucisku pokazałby go zza kości albo zza tułowia. Stopnie: 0 to przód, 180 tył, prawa strona ciała na minusie. */
const FACE: Record<string, number> = { 'flexores-carpi': -8, 'palmaris-longus': -8, 'pronator-teres': -8, 'tibialis-posterior': 168, 'flexores-longi-pedis': 168, popliteus: 172, soleus: 176, plantaris: 176, 'obliquus-externus': -48, 'obliquus-internus': -48, transversus: -48, subscapularis: -14, subclavius: -10, coracobrachialis: 6, 'extensor-hallucis-longus': -24, 'fibularis-tertius': -48 };
/** Jak duży jest guzek: promień koloru na kości, w metrach. */
const BUMP: Record<string, number> = { kretarz: 0.028, 'guz-kulszowy': 0.026, 'kat-dolny': 0.022, 'guz-pietowy': 0.026, rzepka: 0.026, 'glowa-strzalki': 0.02, lokiec: 0.02, 'kolec-tylny': 0.018, 'kolec-przedni': 0.018, sutkowaty: 0.02, lodkowata: 0.013, 'podporka-skokowa': 0.011, 'guzek-listera': 0.009, 'gesia-stopka': 0.02, kruczy: 0.014, 'guzek-mniejszy': 0.012, 'guzek-wiekszy': 0.018 };
/** Ruchy, przy których łopatka jedzie pod skórą, a palec zostaje. */
/** Tu skóra zjeżdża z kości podczas ruchu, więc palec trzyma się kości, a nie skóry. */
const RIDES = new Set(['guz-kulszowy', 'barkowy', 'lokiec', 'achilles', 'szczyt-kretarza', 'wyrostek-promieniowy', 'obojczyk', 'nadklykiec-przysrodkowy']);
const SLIDES = new Set(['reka-siad-gora', 'bark-siad-gora', 'bark-siad-przod', 'dlon-na-plecach']);
const RED = '#c2362b', TEAL = '#0f766e', BLUE = '#3d6fb0';
const arr = (v: { x: number; y: number; z: number }): [number, number, number] => [v.x, v.y, v.z];
const clips = new Map<string, Clip>();
/** Ruch pokazywany w tym kroku, już na właściwą stronę ciała. */
export function clipFor(stage: Stage, s: PStep, side: Side): Clip | null {
  if (s.move) return side === 'L' ? mirror(s.move) : s.move; if (!s.check) return null; const key = `${s.check.bare ? 'bez|' : ''}${s.check.kind}|${s.bone ?? s.at}|${side}|${s.check.say?.[0] ?? ''}`; let m = clips.get(key);
  if (!m) { const p = s.bone ? stage.boneAt(s.bone, 'R') : stage.point(s.at, 'R'); clips.set(key, (m = checkMotion(s.check.kind, arr('s' in p ? p.s : p.at), arr(p.d), { finger: s.bone ? HOLD[s.bone]?.pose ?? 'palec' : 'opuszki', ...(s.bone && HOLD[s.bone] ? { from: HOLD[s.bone]!.from } : {}), side, ...(s.d ? { d: s.d } : {}), ...(s.bone && RIDES.has(s.bone) && 'part' in p && p.part ? { part: p.part } : {}), ...(s.check.say ? { say: s.check.say } : {}) }))); if (s.check.bare) { const { hands: all, probe: _, ...rest } = m, res = (all ?? []).slice(1); /* zostaje tylko dłoń, która stawia opór */ clips.set(key, (m = { ...rest, person: true as const, ...(res.length ? { hands: res.map((x) => ({ ...x, say: 'stawia lekki opór' })) } : {}), view: { ...m.view, d: m.view.d * 1.12 }, views: [] })); } } return m;
}
export function toShow(stage: Stage, s: PStep, view: View, side: Side): Partial<Show> {
  const o: Partial<Show> = { ...show(stage, s, view, side), blanket: s.blanket && view === 'skora' ? s.blanket : null }; if (!s.lay || !s.route || o.move) return o; return { ...o, pose: 'stoi', move: typeof s.lay === 'string' ? layOf(s.lay, side) : side === 'L' ? mirror(s.lay) : s.lay };
}
function show(stage: Stage, s: PStep, view: View, side: Side): Partial<Show> {
  const clip = clipFor(stage, s, side);
  if (clip || s.bone) {
    const b = s.bone ? stage.boneAt(s.bone, side) : null, m = !b && stage.hasPoint(s.at) ? stage.point(s.at, side).m : ''; const layer = view === 'skora' ? 0 : view === 'miesnie' ? (m ? stage.layerOf(m) : 1) : 4, r = s.route;
    return { pose: clip ? 'stoi' : s.pose, layer, window: null, glow: m && layer ? [m] : s.check && s.tendon && layer ? [stage.part(s.tendon, side)].filter((x): x is string => !!x) : [], bones: s.glide && layer === 4 ? [stage.part(s.glide.move, side)].filter((x): x is string => !!x) : [], bump: b && layer === 4 && !s.glide ? { at: b.q, r: BUMP[s.bone!] ?? 0.017, ...(b.part ? { part: b.part } : {}) } : null, held: s.glide && layer === 4 ? stage.part(s.glide.hold, side) : null, only: view === 'miesnie' && !!m, marks: b && clip && !layer && !RIDES.has(s.bone!) ? [{ at: b.at, r: 0.013, color: TEAL, a: 1, style: 2 }] : s.dots && !layer ? (['R', 'L'] as const).map((x) => ({ at: stage.boneAt(s.dots!, x).at, r: 0.016, color: '#6b3216', a: 0.42, style: 0 as const })) : [], labels: clip && s.tags?.length ? [...s.tags.map(([id, text]) => { const part = stage.boneAt(id, side).part; return { at: stage.land(id, side, layer === 4), text, ...(part ? { part } : {}), ...(s.tags!.length > 1 ? { col: true as const } : {}) }; }), ...(b && SLIDES.has(s.check?.kind ?? '') && b.part?.startsWith('lopatka') ? [{ at: layer === 4 ? b.q : b.at, text: 'Tu był przed ruchem', part: 'mostek', color: '#64748b' }] : [])] : s.label && !clip ? [{ at: b ? (layer ? b.q : b.at) : layer ? stage.point(s.at, side).q : stage.point(s.at, side).s, text: s.label }] : [], ring: clip && s.timer && stage.hasPoint(s.at) ? { point: s.at, side } : null, trace: r && !clip ? { id: `${s.at}|${s.t}`, side, route: r } : null, work: null, hands: true, zones: view === 'nerwy', vessels: view === 'nerwy' || (!!s.vessel && layer > 0), arrows: [], tension: 1, move: clip };
  }
  const real = stage.hasPoint(s.at), p = stage.point(s.at, side), m = p.m || null; const labels: Label[] = [], marks: Mark[] = [];
  if (s.land) { const at = stage.land(s.land.id, side, view === 'kosci'); labels.push({ at, text: s.land.name }); marks.push({ at, r: 0.014, color: TEAL, a: 1, style: 2 }); }
  const r = s.route; if (r) { const seen = [...(r.from ? [r.from] : []), ...r.legs.map((l) => l.to), ...(r.line ?? []).map((x) => ({ k: 'kosc' as const, id: x }))]; for (const id of new Set(seen.map((w) => (w.k === 'kosc' ? w.id : '')).filter(Boolean))) labels.push({ at: stage.land(id, side, view === 'kosci'), text: LAND[id]!.split(/ \(|,/)[0]! }); }
  if (s.label) labels.push({ at: view === 'miesnie' || view === 'kosci' ? p.q : p.s, text: s.label, tone: 'stop' });   // bez skóry podpis siedzi na mięśniu, nie w powietrzu
  for (const id of s.tense ?? []) { const q = stage.place(id, side); marks.push({ at: q.at, r: q.r * 0.85, color: '#8a4b00', a: 0.95, style: 2 }); }
  for (const id of s.cool ?? []) for (const x of ['R', 'L'] as const) { const q = stage.place(id, x); marks.push({ at: q.at, r: q.r * 1.25, color: BLUE, a: 0.5, style: 0 }); }
  for (const id of s.places ?? []) { const q = stage.place(id, side); marks.push({ at: q.at, r: q.r * 1.1, color: RED, a: 0.55, style: 0 }); }
  if (!real) { const q = stage.place(s.at, side); marks.push({ at: q.at, r: q.r, color: s.hands ? TEAL : RED, a: 0.5, style: 0 }); }
  if (s.ends) { const { a, b, patches } = endsOf(stage, s.ends, side), w = view === 'skora' ? { pins: [], labels: [] } : spotsOf(stage, s.ends.a.length + s.ends.b.length ? s.ends.id : undefined, side, true), mu = (s.ends.id && stage.part(s.ends.id, side)) || m; const pair = view === 'miesnie' && mu ? stage.pair.get(mu) : undefined; if (pair) w.labels = pair.map((q, i) => ({ at: q.at, text: q.text, color: i ? '#6b2a8f' : '#c2362b' })); return { pose: s.pose, layer: view === 'skora' ? 0 : view === 'miesnie' ? (mu ? stage.layerOf(mu) : 1) : 4, window: null, glow: mu && view !== 'skora' ? [mu] : [], bones: b, held: a, patches: view === 'kosci' ? patches : null, only: false, marks: [], ...w, ring: null, trace: null, work: null, hands: false, zones: false, vessels: false, arrows: [], tension: 1, move: null }; }
  const g = s.glide, bones = g ? [g.hold, g.move].map((x) => stage.part(x, side)).filter((x): x is string => !!x) : [];
  const arrows = g && !g.spin ? [{ at: p.s.clone().addScaledVector(p.d, -0.05), dir: p.s.clone().set(side === 'L' ? -g.dir[0] : g.dir[0], g.dir[2], -g.dir[1]).normalize(), color: TEAL }] : [];
  const layer = view === 'skora' || view === 'okno' ? 0 : view === 'miesnie' ? (m ? stage.layerOf(m) : 1) : 4;
  return { pose: s.pose, layer, window: view === 'okno' && real ? { point: s.at, side } : null, glow: m && (layer || view === 'okno') ? [m] : [], bones, held: null, only: view === 'miesnie' && !!m, marks, labels, ring: real && !r ? { point: s.at, side } : null, trace: r ? { id: `${s.at}|${s.t}`, side, route: r, ...(m ? { part: m } : {}) } : null, work: s.hands && view !== 'okno' ? { point: s.at, side, ...s.hands } : null, hands: true, zones: view === 'nerwy', vessels: view === 'nerwy', arrows, tension: 1, move: null };
}
export function Player({ id, title, sub, steps, end, back, side, onSide, warn, mid: middle, next }: { mid?: boolean; next?: { href: string; label: string }; id: string; title: string; sub?: ReactNode; steps: PStep[]; end?: ReactNode; back: { href: string; label: string }; side: Side; onSide: (s: Side) => void; warn?: ReactNode }) {
  const { stage } = useStage(); const [i, setI] = useState(0), [pick, setPick] = useState<View | null>(null), [busy, setBusy] = useState(false); useAwake(busy);
  useEffect(() => { setI(0); setPick(null); }, [id]);
  const last = i >= steps.length, s = steps[Math.min(i, steps.length - 1)]!, view = pick ?? s.view ?? 'skora'; const mid = middle ?? !!PLACE[s.at]?.mid;
  useEffect(() => { if (!stage) return; stage.set(toShow(stage, s, view, side)); }, [stage, id, i, view, side, s.label]); // eslint-disable-line
  // Kamera rusza się tylko przy zmianie kroku lub strony. Zmiana podglądu zostawia ujęcie, które ustawił człowiek.
  const clip = stage ? clipFor(stage, s, side) : null, [cue, setCue] = useState(''), [far, setFar] = useState(false);
  useEffect(() => { if (!stage || !clip?.cues) { setCue(''); return; } const c = clip.cues; stage.onPhase = (k) => setCue([...c].reverse().find((x) => x.from <= k + 1e-6)?.text ?? c[0]!.text); return () => { stage.onPhase = null; }; }, [stage, clip]);
  const [where, setWhere] = useState(''), peek = useRef<() => void>(() => {}); useEffect(() => { if (!stage) return; stage.onCrew = setWhere; stage.onPeek = () => peek.current(); return () => { stage.onCrew = null; stage.onPeek = null; }; }, [stage]); useEffect(() => setWhere(''), [id, i]); peek.current = () => { if (clip) setFar(true); else { stage?.far(true); setFar(true); } };
  useEffect(() => () => { stage?.set({ move: null, trace: null }); }, [stage]);
  useEffect(() => { if (stage && clip) stage.lookMove(clip, (far ? clip.views?.[1]?.view : null) ?? clip.view); }, [far]); // eslint-disable-line
  useEffect(() => { if (!stage) return; setFar(false); if (clip) { stage.lookMove(clip, clip.view); stage.restart(); if (clip.place) stage.intro(); return; } if (s.route) { const first = i === 0; stage.lookTrace(first); stage.restart(); if (first) stage.intro(); return; } const p = stage.point(s.at, side), mu = s.ends ? (s.ends.id && stage.part(s.ends.id, side)) || p.m : ''; if (mu) { const e = stage.extent(mu), sole = s.pose === 'brzuch', at = e.c.clone(), n = p.d.clone().negate(); if (sole) at.z -= 0.035; else at.y += e.r * 0.3; const face = FACE[mu.replace(/\.[LR]$/, '')]; stage.look({ at, ...(face === undefined ? { n, see: [{ p: e.c, n }] } : { az: face * (side === 'L' ? -1 : 1), el: 6 }), d: Math.max(0.55, Math.min(2.7, e.r * 5)) }); stage.restart(); return; } if (s.hands && s.pose !== 'stoi') { stage.lookAtPoint(s.at, side, { point: s.at, side, ...s.hands }, s.d ?? 0.8); stage.intro(); } else stage.look({ at: p.s, n: p.d.clone().negate(), d: s.d ?? 0.9 }); stage.restart(); }, [stage, id, i, side]); // eslint-disable-line
  const step = (n: number) => { setI(Math.max(0, Math.min(steps.length + (end ? 0 : -1), n))); setPick(null); };
  const views: View[] = s.ends ? ['skora', 'miesnie', 'kosci'] : clip ? ['skora', 'miesnie', 'kosci'] : s.route ? ['skora', 'miesnie', 'kosci', 'nerwy'] : stage?.hasPoint(s.at) ? ['skora', 'okno', 'miesnie', 'kosci', 'nerwy'] : ['skora', 'miesnie', 'kosci', 'nerwy'];
  const clock = s.timer && <Timer key={`${id}-${i}`} sec={s.timer.sec} {...(s.timer.reps ? { reps: s.timer.reps } : {})} {...(s.timer.hint ? { hint: s.timer.hint } : {})} onRun={setBusy} />;
  return (
    <>
      <Tools views={views} view={view} onView={setPick} side={side} {...(mid ? {} : { onSide })} whole={!clip && !last && !s.hands && !s.ends} motion={(!!s.route || !!clip || (!!s.hands && view !== 'okno')) && !last} back={back} />
      <Sheet id={`${id}-${i}`} size={last ? 'true' : 'mid'} top={last ? 64 : clip ? 132 : 100} foot={
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-quiet" onClick={() => step(i - 1)} disabled={i === 0} aria-label="Poprzedni krok"><Icon name="back" className="size-5" /></button>
          <div className="flex flex-1 justify-center gap-1" aria-hidden="true">{steps.map((_, n) => <span key={n} className={`h-1.5 max-w-6 flex-1 rounded-full ${n === i ? 'bg-main' : n < i ? 'bg-main/45' : 'bg-line'}`} />)}</div>
          {i < steps.length - (end ? 0 : 1) ? <button type="button" className="btn btn-main" disabled={!!s.block && !s.pass} onClick={() => { s.pass?.on(); step(i + 1); }}>{s.pass?.label ?? 'Dalej'}<Icon name="next" className="size-5" /></button> : <a className="btn btn-main" href={`#${(next ?? back).href}`}>{next ? next.label : 'Gotowe'}{next && <Icon name="next" className="size-5" />}</a>}
        </div>}>
        {i > 0 && !last && steps.length > 1 ? <p className="truncate text-base text-mute">{`Krok ${i + 1} z ${steps.length}: `}<span className="font-semibold">{title}</span></p> : <p className="text-base font-semibold text-mute">{title}{!last && steps.length > 1 && <span className="block font-normal">{`Krok ${i + 1} z ${steps.length}`}</span>}</p>}
        {last ? end : (
          <div className="space-y-3">
            <h1 className="text-2xl" tabIndex={-1}>{s.t}</h1>
            {i === steps.findIndex((x) => !x.gate) && sub}
            {s.hands && <div className={`flex items-center gap-2 ${s.hands.grip === 'kolyska' ? 'flex-wrap' : ''}`}><p className={`flex flex-wrap ${s.hands.grip === 'kolyska' ? 'basis-full' : 'flex-1'} gap-x-2 rounded-xl bg-main/8 px-3 py-2 font-semibold text-deep`}><span>{GRIP[s.hands.grip]}:</span><span className="font-normal">{s.hands.via ? 'jeden długi, wolny ruch po strzałce' : MOTION[s.hands.motion]}</span></p>{s.hands.grip === 'kolyska' && !far && <Under key={i} stage={stage} />}{!clip && s.pose !== 'stoi' && <button type="button" className="hud-btn min-h-12 shrink-0 shadow-none" aria-pressed={far} onClick={() => { stage?.far(!far); setFar(!far); }}>{far ? 'Z bliska' : 'Jak stać'}</button>}</div>}
            {where && !last && (s.hands || clip?.place) && <p className="flex items-center gap-2"><Icon name="body" className="size-5 shrink-0 text-main" />{where}.</p>}
            {s.hands && far && !clip && <p className="rounded-xl bg-main/8 px-3 py-2">{stanceOf(s.hands.grip, s.pose, s.at)}</p>}
            {cue && !last && <div className="flex items-center gap-2"><p className="flex-1 rounded-xl bg-main/8 px-3 py-2 text-lg font-semibold text-deep" aria-live="off">{cue}</p>{(clip?.views?.length ?? 0) > 1 && <button type="button" className="hud-btn min-h-12 shadow-none" aria-pressed={far} onClick={() => setFar(!far)}>{far !== (clip!.views![0]!.name === 'Cała postać') ? 'Z bliska' : clip?.place ? 'Jak stać' : clip!.views!.some((x) => x.name === 'Od ściany') ? 'Gdzie piłka' : 'Całość'}</button>}</div>}
            {s.ends && <Ends key={`${id}-${i}`} stage={stage} id={s.ends.id} at={s.at} side={side} onBones={() => setPick('kosci')} />}
            {s.first}
            {s.clock === 'top' && clock}
            <div className="space-y-3">{s.body}</div>
            {s.clock !== 'top' && clock}
            {s.after}
            {i === 0 && warn}
          </div>
        )}
      </Sheet>
    </>
  );
}
/** Najazd na jeden przyczep: na stopie i dłoni całość jest za mała, żeby coś odczytać. */
function Ends({ stage, id, at, side, onBones }: { stage: Stage | null; id: string | undefined; at: string; side: Side; onBones: () => void }) {
  const [on, setOn] = useState<'a' | 'b' | null>(null), spots = (k: 'a' | 'b') => (!id ? [] : SPOTS[id]?.[k] ?? FIELDS[id]?.[k]?.flatMap((f) => f.near ?? []) ?? []); if (!stage || !id) return null; const list = (k: 'a' | 'b') => spots(k).map((p) => stage.boneSpot(p, side)); if (!list('a').length && !list('b').length) return null;
  // Z bliska liczy się samo miejsce na kości, więc mięsień na chwilę znika. Mięśnie w parze zostają, bo prowadzą do niego ścięgna.
  const part = stage.part(id, side); const bare = (off: boolean) => { if (part && !(id in TWO)) requestAnimationFrame(() => stage.set({ glow: off ? [] : [part] })); };
  const go = (k: 'a' | 'b') => { bare(on !== k); const v = list(k), c = v.reduce((x, y) => x.add(y), v[0]!.clone().multiplyScalar(0)).divideScalar(v.length), wide = Math.max(0, ...v.map((q) => q.distanceTo(c))); if (on === k) { setOn(null); stage.recenter(); return; } setOn(k); onBones(); const w = END_VIEW[`${id}.${k}`], n = stage.point(at, side).d.clone().negate(); if (w) n.set(w[0] * (side === 'L' ? -1 : 1), w[1], w[2]).normalize(); stage.closer(c, n, Math.max(0.42, wide * 5)); };
  return <div className="flex gap-2" role="group" aria-label="Pokaż z bliska">{(['a', 'b'] as const).filter((k) => list(k).length).map((k) => <button key={k} type="button" aria-pressed={on === k} aria-label={`${k === 'a' ? 'Początek' : 'Koniec'} z bliska`} className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border-2 px-2 font-semibold ${on === k ? 'border-main bg-main text-white' : 'border-main/40 text-main'}`} onClick={() => go(k)}><i className="size-3.5 rounded-full" style={{ background: k === 'a' ? '#db6b0f' : '#0f766e', boxShadow: '0 0 0 2px #fff' }} />{k === 'a' ? 'Początek' : 'Koniec'}<Icon name="plus" className="size-4" /></button>)}</div>;
}
/** Jak ustawić własne ciało, żeby naciskał ciężar, a nie kciuki. */
/** Podgląd od spodu stołu: gdzie dokładnie leżą opuszki, gdy głowa leży w dłoniach. */
export function Under({ stage }: { stage: Stage | null }) { const [on, setOn] = useState(false); return <button type="button" className="hud-btn min-h-12 shrink-0 shadow-none" aria-pressed={on} onClick={() => { stage?.below(!on); setOn(!on); }}>{on ? 'Z boku' : 'Palce od spodu'}</button>; }
const stanceOf = (grip: Grip, pose: BodyPose, at: string): string => grip === 'kolyska' || (pose === 'plecy' && HEADSIDE.test(at)) ? 'Siedzisz za głową, przedramiona leżą na stole. Pracuje ciężar rąk, barki masz luźne.' : grip === 'szczypta' ? 'Stań blisko, łokcie przy ciele. Mięsień trzymasz całymi opuszkami, bez wbijania paznokci.' : grip === 'przedramie' || grip === 'lokiec' ? 'Jedna stopa z przodu, plecy proste. Pochyl się całym ciałem i oprzyj ciężar na ręce, powoli.' : 'Jedna stopa z przodu, plecy i ręce proste. Nacisk bierze się z bioder: przenosisz ciężar do przodu, a kciuki i nadgarstki tylko go przekazują. Bolą Cię kciuki? Zmień na nasadę dłoni albo przedramię.';
export const muscleOf = (p: string) => POINT_MUSCLE[p];
