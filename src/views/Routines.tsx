import { useEffect, useMemo, useRef, useState } from 'react';
import type { Routine, RoutineStep, Side } from '../types';
import { GAP, ROUTINES, total } from '../data/routines';
import { EMPTY as BARE } from '../scene/empty';
import { clipOf } from '../motion/clips';
import { selfClip } from '../motion/self';
import { mirror } from '../motion/mirror';
import type { Motion } from '../motion/types';
import { useApp } from '../hooks/app';
import { useAwake, useStage } from '../hooks/stage';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { Evidence, Fold, GRIP, Icon, Items, mmss, MOTION, Note, Page, Row, Sound, czas, ding, speak, wake, low } from '../components/ui';

const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;
const mins = (r: Routine) => `około ${Math.round(total(r) / 60)} min`;
const list = (who: Routine['who'], sport?: string) => <Card>{ROUTINES.filter((r) => r.who === who && (!sport || r.sport === sport)).map((r) => <Row key={r.id} href={`/po/${r.id}`} title={r.name.split(',')[0]!} sub={`${mins(r)}, ${r.steps.length} ${r.steps.length < 5 ? 'kroki' : 'kroków'}`} />)}</Card>;
export const Routines = () => <Page title="Trening" lead="Jeśli coś konkretnie boli, zacznij od „Co boli?”.">
  <div className="mb-6"><Card><Row href="/cwiczenia" title="Ćwiczenia" sub="Każde pokazane w ruchu, z dawką i typowym błędem" /><Row href="/bieganie" title="Jak biegać" sub="Technika, dystanse, buty i błędy, po których boli" /><Row href="/powrot" title="Powrót do biegania po bólu" sub="Plan marszu i biegu, krok po kroku" /><Row href="/bieganie/buty" title="Moje buty" sub="W której parze częściej boli?" /></Card></div>
  <h2 className="mb-2 text-xl">Rozluźnianie: robię to sobie</h2>{list('sam')}<h2 className="mt-6 mb-2 text-xl">Rozluźnianie: pomagam komuś</h2>{list('para')}</Page>;

export const AFTER: Record<string, { t: string; ex?: string; run?: boolean }> = { biurko: { t: 'Po biurku' }, bieganie: { t: 'Po bieganiu', run: true }, plywanie: { t: 'Po pływaniu' }, rower: { t: 'Po rowerze' } };
/** Jedno wejście „po czym?”: sam, we dwoje, a dla biurka także krótka przerwa w pracy. */
export const After = ({ id }: { id: string }) => { const a = AFTER[id]!; return <Page title={a.t} lead="Procedura prowadzi sama: pokazuje ruch, liczy czas i mówi, co dalej.">
  <h2 className="mb-2 text-xl">Robię to sobie</h2>{list('sam', id)}<h2 className="mt-6 mb-2 text-xl">Pomagam komuś</h2>{list('para', id)}
  <h2 className="mt-6 mb-2 text-xl">{id === 'biurko' ? 'W ciągu dnia' : 'Poza tym'}</h2><Card>{id === 'biurko' && <><Row href="/cwiczenia/broda-siad" title="Cofanie brody" sub="Na siedząco, kilka razy dziennie" /><Row href="/cwiczenia/skret-siedzac" title="Skręt na krześle" sub="Na sztywny środek pleców" /><Row href="/cwiczenia/rece-bokiem" title="Ręce bokiem" sub="2 minuty dziennie zmniejszały ból karku i barków" /></>}{a.run && <><Row href="/bieganie" title="Jak biegać" sub="Technika, dystanse, buty" /><Row href="/powrot" title="Powrót do biegania po bólu" sub="Plan krok po kroku" /></>}<Row href="/boli" title="Boli jedno konkretne miejsce" sub="Pytania, testy i plan" /></Card></Page>; };

interface Turn { step: RoutineStep; side: Side; n: number; both: boolean }
const turnsOf = (r: Routine): Turn[] => r.steps.flatMap((step, n) => (step.both ? (['R', 'L'] as const) : (['R'] as const)).map((side) => ({ step, side, n, both: !!step.both })));
const moveOf = (s: RoutineStep, side: Side): Motion | null => { const m = s.clip ? selfClip(s.clip) : s.move ? clipOf(s.move) : null; return m && side === 'L' && s.both ? mirror(m) : m; };
const sideName = (t: Turn) => (t.both ? (t.side === 'R' ? 'prawa strona' : 'lewa strona') : '');
/** Procedura po treningu, która prowadzi sama: jeden Start, potem kroki zmieniają się po sygnale. */
export function RoutineGuide({ id }: { id: string }) {
  const r = ROUTINES.find((x) => x.id === id)!, turns = useMemo(() => turnsOf(r), [r]); const { state } = useApp(); const { stage } = useStage();
  const [i, setI] = useState(-1), [left, setLeft] = useState(0), [gap, setGap] = useState(false), [run, setRun] = useState(false), [wait, setWait] = useState(false); const end = useRef(0), sound = useRef(state.sound); sound.current = state.sound; useAwake(run);
  const over = i >= turns.length, t = turns[Math.max(0, Math.min(i, turns.length - 1))]!, s = t.step, move = useMemo(() => moveOf(s, t.side), [s, t.side]), next = turns[i + 1];
  const start = (n: number, rest: boolean) => { if (n >= turns.length) { setI(n); setRun(false); if (sound.current) { ding(2); speak('Koniec. Dobra robota.'); } return; } const x = turns[n]!, move = !!x.step.set && (!n || turns[n - 1]!.n !== x.n); setI(n); if (move) { setWait(true); setRun(false); setGap(true); setLeft(GAP); if (sound.current) speak(x.step.set!); return; } setWait(false); setGap(rest); setLeft(rest ? GAP : x.step.sec); end.current = Date.now() + (rest ? GAP : x.step.sec) * 1000; if (rest && sound.current) speak(`${n && turns[n - 1]!.n === x.n ? 'Druga strona' : x.step.name}${x.both && (!n || turns[n - 1]!.n !== x.n) ? ', prawa strona' : ''}`); };
  useEffect(() => { if (!run) return; end.current = Date.now() + left * 1000; const f = setInterval(() => { const l = (end.current - Date.now()) / 1000; if (l > 0) { setLeft(l); return; } if (sound.current) ding(gap ? 1 : 2); if (gap) { setGap(false); setLeft(s.sec); end.current = Date.now() + s.sec * 1000; } else start(i + 1, true); }, 200); return () => clearInterval(f); }, [run, i, gap]); // eslint-disable-line
  useEffect(() => {
    if (!stage || over) return;
    if (move) { stage.set({ ...BARE, pose: 'stoi', move }); stage.view3(move.views?.[0]?.view ?? move.view); stage.restart(); return; }
    const work = { point: s.point!, side: t.side, grip: s.grip!, motion: s.motion!, from: s.from, to: s.to, two: s.two }; const stop = s.stop && s.to ? stage.mm(s.to, t.side) : null;
    stage.set({ ...BARE, pose: s.pose!, work, marks: stop ? [{ at: stop, r: 0.02, color: '#c2362b', a: 0.9, style: 2 }] : [], labels: stop ? [{ at: stop, text: s.stop!, tone: 'stop' }] : [] });
    if (s.from && s.to) { const p = stage.point(s.point!, t.side); stage.look({ at: stage.mm(s.from, t.side).lerp(stage.mm(s.to, t.side), 0.5), n: p.d.clone().negate(), d: 1.15 }); } else stage.lookAtPoint(s.point!, t.side, work, 0.95); stage.restart();
  }, [stage, s, t.side, move, over]); // eslint-disable-line
  useEffect(() => () => { stage?.set({ move: null, work: null }); }, [stage]);
  const back = { href: '/po', label: 'Trening' }; const ready = () => { wake(); setWait(false); setLeft(3); setGap(true); setRun(true); }; const jump = (n: number) => { const k = Math.max(0, Math.min(turns.length, n)); start(k, false); };
  if (i < 0) return <><Tools back={back} motion /><Sheet id={`po-${id}`} size="mid" foot={<button type="button" className="btn btn-main min-h-14 w-full text-lg" onClick={() => { wake(); start(0, true); if (!turns[0]!.step.set) setRun(true); }}><Icon name="play" />Nic z tego, start</button>}>
    <div className="space-y-4"><div><h1 className="text-2xl">{r.name}</h1><p className="mt-1 text-mute">{mins(r)}. Kroki zmieniają się same, po sygnale.</p></div>
      <Note tone="stop" title="Nie zaczynaj, jeśli jest"><Items list={r.ask} /></Note>
      <div><p className="mb-1 font-semibold">Przygotuj</p><p>{r.need.join(', ')}.</p></div>
      <ol className="space-y-1.5">{r.steps.map((x, n) => <li key={x.name + n} className="flex items-baseline gap-3"><span className="num w-5 text-mute">{n + 1}</span><span className="flex-1 font-semibold">{x.name}</span><span className="num text-mute">{x.both ? `2 × ${x.sec} s` : czas(x.sec)}</span></li>)}</ol>
      <div><Fold title="Co to da?"><p>{r.claim}</p></Fold></div></div></Sheet></>;
  if (over) return <><Tools back={back} plain /><Sheet id={`po-${id}-koniec`} size="true" foot={<a className="btn btn-main w-full" href="#/po">Gotowe</a>}><div className="space-y-4"><h1 className="text-2xl">Koniec</h1><p>Zrób ruch, który wcześniej ciągnął, i porównaj. Dopij wodę, jeśli chce Ci się pić.</p><Note tone="main">Jutro mięśnie mogą być trochę tkliwe. Jeśli jedno miejsce boli coraz bardziej albo puchnie, nie masuj go dalej i sprawdź „Co boli?”.</Note><button type="button" className="btn btn-quiet w-full" onClick={() => { start(0, true); if (!turns[0]!.step.set) setRun(true); }}><Icon name="replay" className="size-5" />Jeszcze raz</button><Evidence ev="B" note={r.claim} /></div></Sheet></>;
  const all = gap ? GAP : s.sec;
  return <><Tools back={back} motion /><Sheet id={`po-${id}-${i}`} size="mid" foot={<div className="flex items-center gap-2">
      <button type="button" className="btn btn-quiet" aria-label="Poprzedni krok" disabled={i === 0} onClick={() => jump(i - 1)}><Icon name="back" className="size-5" /></button>
      <button type="button" className={`btn flex-1 ${run ? 'btn-quiet' : 'btn-main'}`} onClick={() => { if (wait) return ready(); wake(); setRun(!run); }}><Icon name={run ? 'pause' : 'play'} className="size-5" />{wait ? 'Gotowe' : run ? 'Pauza' : 'Wznów'}</button>
      <button type="button" className="btn btn-quiet" aria-label="Następny krok" onClick={() => jump(i + 1)}><Icon name="next" className="size-5" /></button></div>}>
    <div className="space-y-3">
      <div className="flex items-center gap-3"><div className="min-w-0 flex-1"><p className="text-base font-semibold text-mute">{wait ? 'Zmiana pozycji' : gap ? 'Przygotuj się' : `Krok ${t.n + 1} z ${r.steps.length}`}{t.both && <span className="text-main">, {sideName(t)}</span>}</p><h1 className="text-2xl leading-tight">{s.name}</h1></div><div className={`num text-5xl leading-none font-bold ${gap ? 'text-warn' : ''}`} role="timer" aria-label={`${Math.ceil(left)} sekund`}>{mmss(Math.ceil(left))}</div></div>
      {wait && <Note tone="main" title={s.set!}>Zegar czeka. Naciśnij „Gotowe”, gdy będzie wygodnie.</Note>}
      <div className="h-2 overflow-hidden rounded-full bg-line"><div className={`h-full ${gap ? 'bg-warn' : 'bg-main'}`} style={{ width: `${Math.min(100, ((all - left) / all) * 100)}%` }} /></div>
      {s.grip && <p className="rounded-xl bg-main/8 px-3 py-2 font-semibold text-deep">{s.two ? 'Obie dłonie na zmianę' : GRIP[s.grip]}: <span className="font-normal">{s.from ? 'jedź po zaznaczonej drodze' : MOTION[s.motion!]}</span></p>}
      <p className="text-lg">{s.t}</p>{s.warn && <Note tone="warn">{s.warn}</Note>}
      <div className="flex items-center gap-3"><p className="flex-1 text-base text-mute">{next ? `Potem: ${next.n === t.n ? 'ta sama praca, lewa strona' : low(next.step.name)}` : 'To ostatni krok'}</p><Sound /></div>
    </div></Sheet></>;
}
