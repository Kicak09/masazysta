import { useMemo, useState } from 'react';
import type { Side } from '../types';
import { CRISIS, EMOTION_FRAME, EMOTION_TRUTH, EMOTIONS, GROUNDING } from '../data/emotions';
import { SOMATICS } from '../data/somatics';
import { PLACE } from '../data/places';
import { useApp, uid } from '../hooks/app';
import { Player, type PStep } from '../components/Player';
import { EV, Evidence, Fold, Icon, Items, Note, Page, Row } from '../components/ui';
import { extraClip } from '../motion/sobie';
import { HINT } from './Guide';

const Crisis = () => <ul className="space-y-3">{CRISIS.map((c) => <li key={c.name}>{/\d{3}/.test(c.num) ? <a className="font-bold text-stop underline" href={`tel:${c.num.replace(/\s/g, '')}`}>{c.num}</a> : <b>{c.num}</b>} <b>{c.name}.</b> {c.when}</li>)}</ul>;
export const Emotions = () => (
  <Page title="Emocje w ciele" lead="Gdzie ludzie je czują, co się wtedy napina i jak pomóc dotykiem.">
    <div className="rounded-2xl bg-panel px-4">{EMOTIONS.map((e) => <Row key={e.id} href={`/emocje/${e.id}`} title={e.name} sub={e.short} />)}</div>
    <h2 className="mt-8 mb-2 text-xl">Zanim położysz dłonie</h2><ol className="space-y-3">{EMOTION_FRAME.map((f, i) => <li key={f.t} className="flex gap-3"><span className="num grid size-7 shrink-0 place-items-center rounded-full bg-main text-sm font-bold text-white">{i + 1}</span><p><b>{f.t}.</b> {f.d}</p></li>)}</ol>
    <div className="mt-6 rounded-2xl bg-panel px-4"><Fold title="Co jest prawdą, a co legendą"><Items list={EMOTION_TRUTH} /></Fold><Fold title="Gdy emocji robi się za dużo"><Items list={GROUNDING} num /></Fold><Fold title="Telefony, gdy ktoś jest w kryzysie"><Crisis /></Fold></div>
    <h2 className="mt-8 mb-1 text-xl">Metody pracy z emocjami przez ciało</h2><p className="mb-3 text-mute">Co z nich brać do domu, a co zostawić terapeucie.</p>
    <div className="rounded-2xl bg-panel px-4">{SOMATICS.map((s) => <Fold key={s.id} title={s.name} tag={<span className={`rounded-md border px-1.5 py-0.5 text-sm font-semibold ${EV[s.ev].c}`}>{EV[s.ev].t}</span>}><div className="space-y-3"><p>{s.idea} <span className="text-mute">{s.origin}</span></p>{s.take.length > 0 && <div><p className="mb-1 font-semibold">W domu</p><Items list={s.take} /></div>}<p><b>Zostaw terapeucie:</b> {s.leave}</p><p className="text-base text-mute">{s.evNote}</p></div></Fold>)}</div>
  </Page>
);
const HANDS = new Set(['dlon', 'palce-reki']);
export function EmotionGuide({ id }: { id: string }) {
  const e = EMOTIONS.find((x) => x.id === id)!; const { dispatch } = useApp(); const [side, setSide] = useState<Side>('R'), [note, setNote] = useState(''), [kept, setKept] = useState(false);
  const steps = useMemo<PStep[]>(() => {
    const map = (t: string, places: string[], text: string): PStep[] => (text ? [{ t, pose: 'stoi', at: places[0] ?? 'klatka', places, d: 2.4, body: <p>{text}</p> }] : []);
    return [
      ...map('Gdzie ludzie to czują', [...e.felt, ...(e.cool ?? [])], e.feltText), ...map('Co się wtedy napina', e.muscle, e.muscleText), ...map('Co mówi tradycja', e.tradition, e.traditionText).map((s) => ({ ...s, body: <>{s.body}<p className="text-base text-mute">To wierzenia i szkoły terapii, nie wynik badań.</p></> })),
      ...e.steps.map((s, i): PStep => ({ t: PLACE[s.place]!.name, pose: s.pose, at: s.place, d: HANDS.has(s.place) ? 0.72 : 0.95, ...(s.clip ? { move: extraClip(s.clip)! } : { hands: { grip: s.grip, motion: s.motion } }), timer: { sec: s.sec, hint: HINT[s.motion] }, body: <><p>{s.t}</p>{i === 0 && <p><b>Oddech.</b> {e.breath}</p>}</>, after: <div><Fold title="Co mówić"><Items list={e.say} /></Fold><Fold title="Na co uważać"><p>{e.watch}</p></Fold></div> })),
    ];
  }, [e]);
  const end = <div className="space-y-4"><h1 className="text-2xl">Po czym poznasz, że puściło</h1><Items list={e.done} />{e.never && <Note tone="stop" title="Tego nie rób">{e.never}</Note>}
    <div><label htmlFor="notatka" className="mb-1.5 block font-semibold">Co zauważyliście?</label><textarea id="notatka" className="field min-h-24 py-2" value={note} onChange={(x) => { setNote(x.target.value); setKept(false); }} placeholder="Zostaje tylko na tym urządzeniu" /></div>
    <button type="button" className="btn btn-quiet w-full" disabled={kept} onClick={() => { dispatch({ t: 'log', e: { id: uid(), at: new Date().toISOString(), kind: 'emocja', ref: e.id, title: e.name, side: null, before: null, after: null, next: null, note } }); setKept(true); }}><Icon name={kept ? 'check' : 'plus'} className="size-5" />{kept ? 'Zapisane w dzienniku' : 'Zapisz w dzienniku'}</button>
    <div><Fold title="Gdy emocji robi się za dużo"><Items list={GROUNDING} num /></Fold><Fold title="Telefony, gdy ktoś jest w kryzysie"><Crisis /></Fold><Evidence ev={e.ev} note={e.evNote} /></div></div>;
  return <Player id={`emocja-${id}`} title={e.name} sub={<p className="text-mute">{e.short}</p>} steps={steps} end={end} back={{ href: '/emocje', label: 'Emocje' }} side={side} onSide={setSide} />;
}
