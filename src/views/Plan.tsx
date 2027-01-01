import { useMemo, useState } from 'react';
import { PLACE } from '../data/places';
import { retestFor } from '../engine/wywiad';
import { decide, isBoth, outcome, plan, retestMove } from '../engine/triage';
import { hasLeg, planRoutine } from '../engine/prowadz';
import { POINT_MUSCLE } from '../data';
import { selfMotion, setup } from '../motion/sobie';
import { useApp } from '../hooks/app';
import { useStage } from '../hooks/stage';
import { useAlone } from '../hooks/sam';
import { score, useKeep } from '../hooks/ocena';
import { Fold, Icon, Note, Scale } from '../components/ui';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { CLOT_ASK } from '../components/Clot';
import { Guided } from './Routines';

const low = (x: string) => x.charAt(0).toLowerCase() + x.slice(1), BACK = { href: '/boli/wynik', label: 'Plan' };
/** „Prowadź nas”: plan z wyniku odtwarzany krok po kroku, z oceną tego samego ruchu przed pracą i po niej. */
export function PlanGuide({ only }: { only?: string | undefined }) {
  const { state } = useApp(); const { stage } = useStage(); const all = state.draft?.k; const k = useMemo(() => (all && only && all.places.includes(only) ? { ...all, places: [only] } : all), [all, only]); const v = useMemo(() => (k?.places.length ? decide(k) : null), [k]); const [solo] = useAlone();
  const mem = score(all?.places ?? []); const [before, setBefore] = useState(() => mem.get('przed')), [after, setAfter] = useState<number | null>(null); const mid = !!k?.places[0] && !!PLACE[k.places[0]]!.mid, [who, setWho] = useState<'R' | 'L' | 'obie'>(() => (k && (isBoth(k) || k.signs.includes('obie-strony')) ? 'obie' : k?.side ?? 'R')), side = who === 'obie' ? k?.side ?? 'R' : who; const keep = useKeep(all ?? null, v);
  const wait = v?.irr === 'duza' && (before ?? 0) > 2; // ruch kontrolny boli ponad 2 na 10: ćwiczenia poczekają
  const r = useMemo(() => { if (!v?.top || !v.hands) return null; const able = (p: string) => { if (!stage) return true; const q = stage.point(p, 'R'), m = selfMotion(POINT_MUSCLE[p]!.id, { s: [q.s.x, q.s.y, q.s.z], d: [q.d.x, q.d.y, q.d.z] }); return m ? setup(m) : false; }; const x = planRoutine(v.top.c, plan(v), solo, able, who === 'obie', v.irr); return { ...x, ask: hasLeg(x) ? CLOT_ASK : [], steps: wait ? x.steps.filter((t) => !t.move) : x.steps }; }, [v, solo, stage, who, wait]);
  if (!k || !v?.top || !r?.steps.length) return <><Tools back={{ href: '/boli', label: 'Co boli?' }} plain /><Sheet id="plan-pusty" size="mid" foot={<a className="btn btn-main w-full" href="#/boli">Co boli?</a>}><h1 className="text-2xl">Nie ma jeszcze planu</h1><p className="mt-2 text-lg">Najpierw odpowiedz na pytania w „Co boli?”.</p></Sheet></>;
  const c = v.top.c, move = retestMove(retestFor(c, k)), o = before !== null && after !== null ? outcome(before, after, true) : null;
  return <Guided key={solo ? 'sam' : 'para'} cond={c} r={r} back={BACK} side={side} mid={mid && who === 'obie'} hold={before === null}
    start={<><fieldset><legend className="mb-1.5 font-semibold">Którą stronę robimy?</legend><div className="grid grid-cols-3 gap-2" role="radiogroup">{([['L', 'Lewą'], ['R', 'Prawą'], ['obie', 'Obie']] as const).map(([x, t]) => <button key={x} type="button" role="radio" aria-checked={who === x} className={`min-h-12 rounded-xl border-2 font-bold ${who === x ? 'border-main bg-main text-white' : 'border-main/50 text-main'}`} onClick={() => setWho(x)}>{t}</button>)}</div></fieldset><Scale label={`Zanim zaczniesz: ${low(move)}. Ile boli teraz?`} value={before} onChange={(n) => { setBefore(n); mem.set('przed', n); mem.drop('po'); }} /><Note tone="warn" title="Nie rób">{c.avoid}</Note></>}
    end={<><Scale label={`Zrób ten sam ruch: ${low(move)}. Ile boli po pracy?`} value={after} onChange={(n) => { setAfter(n); mem.set('po', n); if (r.steps.some((x) => x.move)) mem.set('seria', 1); keep(before, n); }} />{after !== null && <p className="flex items-center gap-2 font-semibold text-ok"><Icon name="check" className="size-5" />Zapisane w dzienniku. Jutro zapytam, czy ulga została.</p>}{o && <Note tone={o.id === 'lepiej' ? 'ok' : o.id === 'gorzej' ? 'stop' : 'warn'} title={o.title}>{o.text}</Note>}<div><Fold title="Skąd wiadomo, że to pomaga"><p>{c.evNote}</p></Fold></div></>} />;
}
