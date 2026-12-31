import { useEffect, useMemo, useState } from 'react';
import type { Side } from '../types';
import { BONE, BONE_AREAS, BONES, SPINE, type Bone } from '../data/atlas';
import { BONE_LAY } from '../data/palec';
import { HOLD } from '../data/kosci';
import type { Route } from '../engine/droga';
import { EMPTY as BARE } from '../scene/empty';
import { useAwake, useStage } from '../hooks/stage';
import { useApp } from '../hooks/app';
import { usePro } from '../hooks/nazwy';
import { Player, type PStep } from '../components/Player';
import { Sheet } from '../components/Sheet';
import { Tools, type View } from '../components/Tools';
import { Icon, Note, Page, Row, speak, Star } from '../components/ui';

const to = (id: string): Route => ({ from: null, legs: [{ to: { k: 'kosc', id } }], ...(HOLD[id] ? { hold: HOLD[id] } : {}) });
const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;

const Names = ({ pro, on }: { pro: boolean; on: (v: boolean) => void }) => <div className="flex items-center gap-2" role="radiogroup" aria-label="Które nazwy na górze"><span className="text-base text-mute">Nazwy:</span>{([['potoczne', false], ['fachowe', true]] as const).map(([t, v]) => <button key={t} type="button" role="radio" aria-checked={pro === v} className="chip" onClick={() => on(v)}>{t}</button>)}</div>;
export function Bones() { const [pro, setPro] = usePro(); return <Page title="Znajdź kość palcem" lead="Guzki, kolce i brzegi, od których zaczynasz szukanie. Przy każdym palec pokazuje drogę." back="/wiecej">
  <Card><Row href="/kosci/kregi" title="Policz kręgi" sub="Zjedź palcem od czaszki do krzyża, kolec po kolcu" /><Row href="/kosci/pod-rzad" title="Obejrzyj 15 pod rząd" sub="Palec sam szuka, co 10 sekund następne miejsce" /><Row href="/cwicz/kosci" title="Sprawdź się" sub="Traf w kość na modelu" /></Card>
  <div className="mt-5"><Names pro={pro} on={setPro} /></div>
  {BONE_AREAS.map((a) => <div key={a.id}><h2 className="mt-6 mb-2 text-xl">{a.name}</h2><Card>{BONES.filter((b) => b.area === a.id).map((b) => <Row key={b.id} href={`/kosci/${b.id}`} title={pro ? b.pro ?? b.name : b.name} {...(b.pro ? { sub: pro ? b.name : b.pro } : {})} />)}</Card></div>)}</Page>; }

const MID = new Set(['c7', 'c2', 'th7', 'l4', 'krzyzowa', 'ogonowa', 'potylica', 'wciecie-mostka', 'kat-mostka', 'mostek', 'mieczykowaty', 'lonowa']);
export function BoneGuide({ id, named }: { id: string; named?: boolean }) {
  const b = BONE[id]!, list = useMemo(() => BONES.filter((x) => x.area === b.area), [b]); const n = list.findIndex((x) => x.id === id), next: Bone = list[(n + 1) % list.length]!; const [side, setSide] = useState<Side>('R'), [pro0, setPro] = usePro(), [mine, setMine] = useState(!!named), pro = mine || pro0, title = pro ? b.pro ?? b.name : b.name;
  const steps = useMemo<PStep[]>(() => {
    const s0 = { pose: b.pose, at: id, bone: id, route: to(id), label: title, ...(BONE_LAY[id] ? { lay: BONE_LAY[id] } : {}) };
    return [
      { ...s0, t: title, ...(id === 'kolec-tylny' ? { dots: id } : {}), body: <><ol className="space-y-2">{b.find.map((f, i) => <li key={f} className="flex gap-3"><span className="num mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-raised text-sm font-bold">{i + 1}</span><span>{f}</span></li>)}</ol>{b.care && <Note tone="warn" title="Ostrożnie">{b.care}</Note>}</> },
      { ...s0, t: 'Czy to na pewno to?', view: b.area === 'tetno' ? 'nerwy' : 'kosci', body: <><p><b>Czujesz.</b> {b.feel}</p><p><b>Łatwo pomylić.</b> {b.mix}</p>{!b.move && <p><b>Po co Ci to.</b> {b.why}</p>}<Star id={`k:${id}`} /></> },
      ...(b.move ? [{ t: 'Sprawdź ruchem', pose: b.pose, at: id, bone: id, view: 'kosci' as const, d: id === 'c7' || b.area === 'tetno' ? 0.58 : 0.85, check: { kind: b.move[0], say: ['Osoba rusza', 'Powrót'] as [string, string] }, tags: b.tags ?? [[id, title]] as [string, string][], ...(b.tendon ? { tendon: b.tendon } : {}), ...(b.area === 'tetno' ? { vessel: true as const } : {}), body: <><p>{b.move[1]}</p><p><b>Po co Ci to.</b> {b.why}</p></> }] : []),
    ];
  }, [b, id, title]);
  return <Player id={`kosc-${id}`} title={(pro ? b.name : b.pro) ?? 'Znajdź kość palcem'} sub={<><p className="lat">{b.lat}</p>{b.pro && <Names pro={pro} on={(v) => { setMine(false); setPro(v); }} />}</>} steps={steps} side={side} onSide={setSide} {...(MID.has(id) ? { mid: true } : {})} back={{ href: '/kosci', label: 'Kości' }} next={{ href: `/kosci/${next.id}`, label: 'Następna' }} />;
}

/** Powtórka bez klikania: 15 miejsc, przy każdym palec pokazuje drogę, a po chwili pojawia się nazwa. Pauza zatrzymuje w dowolnym miejscu. */
const TURN = 10, TELL = 4;
export function Parade() {
  const { stage } = useStage(), { state } = useApp(); const list = useMemo(() => { const mine = BONES.filter((b) => state.mine.includes(`k:${b.id}`)), rest = BONES.filter((b) => b.area !== 'tetno' && !['lonowa', 'ogonowa'].includes(b.id) && !mine.includes(b)); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j]!, rest[i]!]; } return [...mine, ...rest].slice(0, 15); }, []); // eslint-disable-line
  const [n, setN] = useState(0), [t, setT] = useState(0), [hold, setHold] = useState(false), [view, setView] = useState<View>('skora'), b = list[n], said = t >= TELL; useAwake(!!b && !hold); const jump = (k: number) => { setT(0); setN(Math.max(0, Math.min(list.length, k))); };
  useEffect(() => { if (!b || hold) return; const id = setInterval(() => setT((x) => x + 0.25), 250); return () => clearInterval(id); }, [b, hold]);
  useEffect(() => { if (t >= TURN) jump(n + 1); }, [t]); // eslint-disable-line
  useEffect(() => { if (said && b && state.sound) speak(b.pro ?? b.name); }, [said, b]); // eslint-disable-line
  useEffect(() => { if (!stage || !b) return; stage.set({ ...BARE, pose: b.pose, layer: view === 'skora' ? 0 : view === 'miesnie' ? 1 : 4, trace: { id: `rzad-${b.id}`, side: 'R', route: to(b.id) } }); stage.restart(); stage.lookTrace(true); }, [stage, b, view]);
  useEffect(() => { stage?.pause(hold); return () => stage?.pause(false); }, [stage, hold]);
  if (!b) return <><Tools back={{ href: '/kosci', label: 'Kości' }} plain /><Sheet id="pod-rzad-koniec" size="mid" foot={<button type="button" className="btn btn-main w-full" onClick={() => jump(0)}><Icon name="replay" className="size-5" />Jeszcze raz</button>}><h1 className="text-2xl">15 miejsc za Tobą</h1><p className="mt-2">Teraz sprawdź, ile zostało w głowie.</p><Card><Row href="/cwicz/kosci" title="Sprawdź się" sub="Traf w kość na modelu" /></Card></Sheet></>;
  return <><Tools back={{ href: '/kosci', label: 'Kości' }} views={['skora', 'miesnie', 'kosci']} view={view} onView={setView} />
    <Sheet id="pod-rzad" size="mid" foot={<div className="flex gap-2"><button type="button" className="btn btn-quiet" aria-label="Poprzednie" disabled={n === 0} onClick={() => jump(n - 1)}><Icon name="back" className="size-5" /></button><button type="button" className="btn btn-main flex-1" onClick={() => setHold(!hold)}><Icon name={hold ? 'play' : 'pause'} className="size-5" />{hold ? 'Dalej' : 'Zatrzymaj'}</button><button type="button" className="btn btn-quiet" aria-label="Następne" onClick={() => jump(n + 1)}><Icon name="next" className="size-5" /></button></div>}>
      <div className="space-y-2"><p className="text-base text-mute">{n + 1} z {list.length}</p><div className="h-1.5 overflow-hidden rounded-full bg-raised"><div className="h-full bg-main" style={{ width: `${Math.min(100, (t / TURN) * 100)}%` }} /></div>{said ? <><h1 className="text-2xl">{b.pro ?? b.name}</h1><p className="lat">{b.lat}</p><p>{b.feel}</p></> : <><h1 className="text-2xl">Co to jest?</h1><p className="text-mute">Powiedz na głos. Nazwa zaraz się pojawi.</p></>}</div></Sheet></>;
}

/** Liczenie kolców: palec zjeżdża z jednego na drugi. */
export function CountSpine() {
  const { stage } = useStage(); const [n, setN] = useState(5), [was, setWas] = useState(4), [view, setView] = useState<View>('skora'); const v = SPINE[n]!;
  const go = (k: number) => { const x = Math.max(0, Math.min(SPINE.length - 1, k)); if (x === n) return; setWas(n); setN(x); };
  useEffect(() => { if (!stage) return; const from = SPINE[Math.abs(was - n) === 1 ? was : Math.max(0, n - 1)]!; const near = [n - 1, n, n + 1].filter((i) => SPINE[i]);
    stage.set({ ...BARE, pose: 'stoi', layer: view === 'skora' ? 0 : view === 'miesnie' ? 1 : 4, labels: near.map((i) => ({ at: stage.land(SPINE[i]!.id, 'R', view === 'kosci'), text: SPINE[i]!.name, col: true as const, ...(i === n ? { tone: 'ok' as const } : {}) })), trace: { id: `kreg-${from.id}-${v.id}`, side: 'R', route: { from: from.id === v.id ? null : { k: 'kosc', id: from.id }, legs: [{ to: { k: 'kosc', id: v.id } }] } } }); stage.restart();
  }, [stage, n, view]); // eslint-disable-line
  useEffect(() => { if (!stage) return; const q = stage.boneAt(v.id, 'R'); stage.look({ at: q.at, d: 0.6, az: 162, el: 6 }); }, [stage, n]); // eslint-disable-line
  return <><Tools back={{ href: '/kosci', label: 'Kości' }} views={['skora', 'miesnie', 'kosci']} view={view} onView={setView} motion />
    <Sheet id="kregi" size="mid" foot={<div className="flex gap-2"><button type="button" className="btn btn-quiet flex-1" disabled={n === 0} onClick={() => go(n - 1)}><Icon name="up" className="size-5" />Wyżej</button><button type="button" className="btn btn-main flex-1" disabled={n === SPINE.length - 1} onClick={() => go(n + 1)}><Icon name="down" className="size-5" />Niżej</button></div>}>
      <div className="space-y-3"><p className="text-base font-semibold text-mute">Policz kręgi</p><h1 className="text-3xl">{v.name}</h1><p className="text-lg">{v.hint}</p>
        <input type="range" className="scrub w-full" min={0} max={SPINE.length - 1} value={n} aria-label="Kręg" aria-valuetext={v.name} onChange={(e) => go(Number(e.currentTarget.value))} />
        <Note tone="main">Zacznij od C7 i jedź w dół, jeden kolec na jeden krok palca. Drugą dłoń trzymaj na ostatnim policzonym. Nawet wprawne osoby mylą się o jeden kręg, więc licz też od dołu.</Note></div></Sheet></>;
}
