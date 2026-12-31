import { useMemo, useState } from 'react';
import { PLACE } from '../data/places';
import { decide, outcome, plan, retestMove } from '../engine/triage';
import { hasCalf, planRoutine } from '../engine/prowadz';
import { POINT_MUSCLE } from '../data';
import { selfMotion } from '../motion/sobie';
import { useApp } from '../hooks/app';
import { useStage } from '../hooks/stage';
import { useAlone } from '../hooks/sam';
import { score } from '../hooks/ocena';
import { Fold, Note, Page, Scale } from '../components/ui';
import { CLOT } from './Guide';
import { Guided } from './Routines';

const low = (x: string) => x.charAt(0).toLowerCase() + x.slice(1), BACK = { href: '/boli/wynik', label: 'Plan' };
/** „Prowadź nas”: plan z wyniku odtwarzany krok po kroku, z oceną tego samego ruchu przed pracą i po niej. */
export function PlanGuide({ only }: { only?: string | undefined }) {
  const { state } = useApp(); const { stage } = useStage(); const all = state.draft?.k; const k = useMemo(() => (all && only && all.places.includes(only) ? { ...all, places: [only] } : all), [all, only]); const v = useMemo(() => (k?.places.length ? decide(k) : null), [k]); const [solo] = useAlone();
  const mem = score(all?.places ?? []); const [before, setBefore] = useState(() => mem.get('przed')), [after, setAfter] = useState<number | null>(null);
  const r = useMemo(() => { if (!v?.top || !v.hands) return null; const able = (p: string) => { if (!stage) return true; const q = stage.point(p, 'R'); return !!selfMotion(POINT_MUSCLE[p]!.id, { s: [q.s.x, q.s.y, q.s.z], d: [q.d.x, q.d.y, q.d.z] }); }; const x = planRoutine(v.top.c, plan(v), solo, able); return { ...x, ask: hasCalf(x) ? CLOT : [] }; }, [v, solo, stage]);
  if (!k || !v?.top || !r?.steps.length) return <Page title="Nie ma jeszcze planu" lead="Najpierw odpowiedz na pytania w „Co boli?”." back="/boli"><a className="btn btn-main w-full" href="#/boli">Co boli?</a></Page>;
  const c = v.top.c, o = before !== null && after !== null ? outcome(before, after) : null;
  return <Guided key={solo ? 'sam' : 'para'} r={r} back={BACK} side={k.side} mid={!!PLACE[k.places[0]!]!.mid} hold={before === null}
    start={<><Scale label={`Zanim zaczniesz: ${low(retestMove(c.retest))}. Ile boli teraz?`} value={before} onChange={(n) => { setBefore(n); mem.set('przed', n); mem.drop('po'); }} /><Note tone="warn" title="Nie rób">{c.avoid}</Note></>}
    end={<><Scale label={`Zrób ten sam ruch: ${low(retestMove(c.retest))}. Ile boli po pracy?`} value={after} onChange={(n) => { setAfter(n); mem.set('po', n); }} />{o && <Note tone={o.id === 'lepiej' ? 'ok' : o.id === 'gorzej' ? 'stop' : 'warn'} title={o.title}>{o.text}</Note>}<div><Fold title="Skąd wiadomo, że to pomaga"><p>{c.evNote}</p></Fold></div></>} />;
}
