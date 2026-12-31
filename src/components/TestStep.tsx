import { useEffect, useMemo, useState } from 'react';
import type { Side, Test } from '../types';
import { LAND } from '../data/kosci';
import { PLACE } from '../data/places';
import { TEST_LAY, testRoute } from '../data/palec';
import { SOLO } from '../data/solotest';
import { TEST_GLOW, TEST_PRO } from '../data/testy';
import { layOf, type Lay } from '../motion/ulozenia';
import { soloClip, testClip } from '../motion/tests';
import { EMPTY as BARE } from '../scene/empty';
import { useStage } from '../hooks/stage';
import { Mover } from './Mover';
import { lump } from './Player';
import { Sheet } from './Sheet';
import { Tools, type View } from './Tools';
import { Fold, Note, OneByOne } from './ui';

export type Answer = 'tak' | 'nie' | 'nie-wiem';
interface P { t: Test; side: Side; n?: string; back: { href: string; label: string }; onAnswer?: (a: Answer, tests?: Record<string, 'tak' | 'nie'>) => void; onSkip?: () => void; onSide?: (s: Side) => void;
  /** Nikt nie pomaga: opis i ruch w wersji dla jednej osoby. */
  solo?: boolean; onAlone?: () => void }
/** Jeden test domowy: ruch na modelu, palec szukający miejsca albo same pytania. */
export function TestStep(p: P) {
  const own = p.solo && p.t.who === 'para' ? SOLO[p.t.id] : undefined; const t = useMemo<Test>(() => (own ? { ...p.t, who: 'sam', how: own.how } : p.t), [p.t, own]); const move = useMemo(() => (own ? soloClip : testClip)(t.id, p.side), [t, own, p.side]);
  const foot = p.onAnswer && t.pick ? <div><p className="mb-2 leading-snug font-semibold">Gdzie boli?</p><div className="flex gap-2">{t.pick.map((x) => <button key={x.t} type="button" className="btn btn-main flex-1 px-2" onClick={() => p.onAnswer!('tak', x.tests)}>{x.t}</button>)}</div><button type="button" className="btn btn-quiet mt-2 w-full" onClick={() => p.onAnswer!('nie-wiem')}>Nie wiem</button></div> : p.onAnswer && <div><p className="mb-2 leading-snug"><b>„Tak”, jeśli:</b> {t.positive.charAt(0).toLowerCase() + t.positive.slice(1)}</p><div className="flex gap-2">{([['tak', 'Tak'], ['nie', 'Nie'], ['nie-wiem', 'Nie wiem']] as const).map(([id, name]) => <button key={id} type="button" className={`btn flex-1 ${id === 'nie-wiem' ? 'btn-quiet' : 'btn-main'}`} onClick={() => p.onAnswer!(id)}>{name}</button>)}</div></div>;
  const top = <p className="text-base font-semibold text-mute">{p.n}<span className="font-normal">{p.n ? ', ' : ''}{t.who === 'sam' ? 'zrobisz sam lub sama' : 'potrzebna druga osoba'}</span>{TEST_PRO[t.id] && <span className="block font-normal">Nazwa podręcznikowa: <b className="font-semibold">{TEST_PRO[t.id]}</b></span>}</p>;
  const more = <>{/^Pytania/.test(t.name) ? <ul className="space-y-2">{t.how.map((x) => <li key={x} className="rounded-xl bg-raised px-3 py-2 text-lg">{x}</li>)}</ul> : <OneByOne list={t.how} />}{t.safety && <Note tone="warn">{t.safety}</Note>}{!p.onAnswer && <Note tone="main" title="Co oznacza wynik „tak”">{t.positive}</Note>}<div><Fold title="Ile wart jest ten test?"><p>{t.worth}</p></Fold></div>{t.who === 'para' && p.onAlone && (p.onAnswer || SOLO[t.id]) && <button type="button" className="btn btn-quiet w-full" onClick={p.onAlone}>Nie ma kto pomóc</button>}{p.onSkip && <button type="button" className="min-h-11 font-semibold text-main" onClick={p.onSkip}>Pomiń testy i pokaż wynik</button>}</>;
  if (move) return <Mover id={`test-${t.id}`} title={t.name} back={p.back} variants={[{ name: 'Test', move, ...(TEST_GLOW[t.id] ? { glow: TEST_GLOW[t.id]! } : {}) }]} speed={1} foot={foot} top={top} {...(p.onSide ? { side: p.side, onSide: p.onSide } : {})}>{more}</Mover>;
  return <Finger {...p} t={t} lay={own ? own.lay : TEST_LAY[t.id]} foot={foot} top={top} more={more} />;
}
function Finger({ t, side, back, lay, foot, top, more }: P & { lay?: Lay | undefined; foot: React.ReactNode; top: React.ReactNode; more: React.ReactNode }) {
  const { stage } = useStage(); const route = useMemo(() => testRoute(t), [t]), [view, setView] = useState<View>('skora'), layer = view === 'miesnie' ? 1 : view === 'kosci' ? 4 : 0; useEffect(() => { setView('skora'); }, [t]);
  useEffect(() => {
    if (!stage) return; const q = stage.place(t.focus, side), names = (route?.legs ?? []).flatMap((l) => (l.to.k === 'kosc' ? [l.to.id] : []));
    stage.set({ ...BARE, pose: t.pose, layer, bones: layer === 4 ? names.flatMap((id) => stage.boneAt(id, side).part ?? []).filter((x) => !lump(x)) : [], marks: route ? [] : [{ at: q.at, r: q.r * 1.1, color: '#c2362b', a: 0.55, style: 0 }], labels: names.length ? names.map((id) => ({ at: stage.land(id, side), d: stage.boneAt(id, side).d, text: LAND[id]!.split(/ \(|,/)[0]! })) : [{ at: q.at, text: PLACE[t.focus]!.name, tone: 'stop' }], trace: route ? { id: t.id, side, route } : null, ...(route && lay ? { pose: 'stoi' as const, move: layOf(lay, side) } : {}) });
  }, [stage, t, side, route, layer, lay]);
  useEffect(() => { if (!stage) return; const q = stage.place(t.focus, side); if (route) { stage.lookTrace(); stage.restart(); } else stage.look({ at: q.at, n: q.n, d: 1.1 }); return () => stage.set({ move: null, trace: null }); }, [stage, t, side, route]);
  return <><Tools back={back} motion={!!route} plain={!route} {...(route ? { views: ['skora', 'miesnie', 'kosci'] as View[], view, onView: setView } : {})} /><Sheet id={`test-${t.id}`} size={route ? 'mid' : 'true'} foot={foot}><div className="space-y-3">{top}<h1 className="text-2xl">{t.name}</h1>{more}</div></Sheet></>;
}
