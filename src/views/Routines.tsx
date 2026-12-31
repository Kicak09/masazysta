import { RunMorning, TodayCard } from '../components/Morning';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Condition, Routine, RoutineStep, Side } from '../types';
import { GAP, ROUTINES, total } from '../data/routines';
import { EMPTY as BARE } from '../scene/empty';
import { clipOf } from '../motion/clips';
import { mirror } from '../motion/mirror';
import type { Motion } from '../motion/types';
import { useApp } from '../hooks/app';
import { Under } from '../components/Player';
import { useAwake, useStage } from '../hooks/stage';
import { POINT_MUSCLE } from '../data';
import { ownClip, selfMotion } from '../motion/sobie';
import { scenes } from '../engine/droga';
import { gentle, hasLeg } from '../engine/prowadz';
import { findLay, layMotion } from '../motion/szukanie';
import { ClotStop, TearStop } from '../components/Clot';
import { selfFind } from '../data/sobie';
import { sideMotion } from '../motion/boku';
import type { Stage } from '../scene/stage';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { Evidence, Fold, GRIP, Icon, Items, mmss, MOTION, Note, Page, Row, Sound, czas, ding, speak, wake, low } from '../components/ui';

const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;
const mins = (r: Routine) => `około ${Math.round(total(r) / 60)} min`;
const list = (who: Routine['who'], sport?: string) => <Card>{ROUTINES.filter((r) => r.who === who && (!sport || r.sport === sport)).map((r) => <Row key={r.id} href={`/po/${r.id}`} title={r.name.split(',')[0]!} sub={`${mins(r)}, ${r.steps.length} ${r.steps.length < 5 ? 'kroki' : 'kroków'}`} />)}</Card>;
export const Routines = () => <Page title="Trening" lead="Jeśli coś konkretnie boli, zacznij od „Co boli?”.">
  <div className="mb-6 space-y-3 empty:hidden"><RunMorning /><TodayCard /></div>
  <div className="mb-6"><Card><Row href="/cwiczenia" title="Ćwiczenia" sub="Każde pokazane w ruchu, z dawką i typowym błędem" /><Row href="/bieganie" title="Jak biegać" sub="Technika, dystanse, buty i błędy, po których boli" /><Row href="/plywanie" title="Jak pływać kraulem" sub="Ruch w wodzie i cztery błędy, przy których bolą barki i kark" /><Row href="/powrot" title="Powrót do sportu po bólu" sub="Bieganie, pływanie albo rower, krok po kroku" /><Row href="/bieganie/buty" title="Moje buty" sub="W której parze częściej boli?" /></Card></div>
  <h2 className="mb-2 text-xl">Rozluźnianie: robię to sobie</h2>{list('sam')}<h2 className="mt-6 mb-2 text-xl">Rozluźnianie: pomagam komuś</h2>{list('para')}</Page>;

export const AFTER: Record<string, { t: string; ex?: string; run?: boolean }> = { biurko: { t: 'Po biurku' }, bieganie: { t: 'Po bieganiu', run: true }, plywanie: { t: 'Po pływaniu' }, rower: { t: 'Po rowerze' } };
/** Jedno wejście „po czym?”: sam, we dwoje, a dla biurka także krótka przerwa w pracy. */
export const After = ({ id }: { id: string }) => { const a = AFTER[id]!; return <Page title={a.t} lead="Procedura prowadzi sama: pokazuje ruch, liczy czas i mówi, co dalej.">
  <h2 className="mb-2 text-xl">Robię to sobie</h2>{list('sam', id)}<h2 className="mt-6 mb-2 text-xl">Pomagam komuś</h2>{list('para', id)}
  <h2 className="mt-6 mb-2 text-xl">{id === 'biurko' ? 'W ciągu dnia' : 'Poza tym'}</h2><Card>{id === 'biurko' && <><Row href="/cwiczenia/broda-siad" title="Cofanie brody" sub="Na siedząco, kilka razy dziennie" /><Row href="/cwiczenia/skret-siedzac" title="Skręt na krześle" sub="Na sztywny środek pleców" /><Row href="/cwiczenia/rece-bokiem" title="Ręce bokiem" sub="2 minuty dziennie zmniejszały ból karku i barków" /></>}{id === 'plywanie' && <><Row href="/plywanie" title="Jak pływać kraulem" sub="Ruch w wodzie, błędy i poprawki" /><Row href="/powrot/plywanie" title="Powrót do pływania po bólu" sub="Od 25 metrów, krok po kroku" /></>}{id === 'rower' && <Row href="/powrot/rower" title="Powrót na rower po bólu" sub="Od 15 minut, krok po kroku" />}{a.run && <><Row href="/bieganie" title="Jak biegać" sub="Technika, dystanse, buty" /><Row href="/powrot" title="Powrót do biegania po bólu" sub="Plan krok po kroku" /></>}<Row href="/boli" title="Boli jedno konkretne miejsce" sub="Pytania, testy i plan" /></Card></Page>; };

/** Tyle sekund na zmianę pozycji w pojedynkę, zanim zegar ruszy sam. */
const SELF = 20;
const PLACEHOLD = 'Ustaw się tak jak na ekranie.';
interface Turn { step: RoutineStep; side: Side; n: number; both: boolean; rep: number; first: boolean }
/** Masaż drugiej osoby: najpierw cała jedna noga, potem druga, w tej samej pozycji. Praca na sobie: strona po stronie w każdym kroku, bo każdy krok to inne ustawienie. */
const turnsOf = (r: Routine, one: Side): Turn[] => {
  const groups: { step: RoutineStep; n: number }[][] = []; r.steps.forEach((step, n) => { const g = groups.at(-1), was = g?.at(-1)?.step; if (g && r.who === 'para' && step.both && was!.both && !step.set && step.pose === was!.pose && !!step.point) g.push({ step, n }); else groups.push([{ step, n }]); });
  const out = groups.flatMap((g) => (g[0]!.step.both ? (['R', 'L'] as const) : [one]).flatMap((side) => g.flatMap(({ step, n }) => Array.from({ length: step.reps ?? 1 }, (_, rep) => ({ step, side, n, both: !!step.both, rep }))))); return out.map((t, i) => ({ ...t, first: out.findIndex((x) => x.n === t.n) === i }));
};
const at = (stage: Stage, p: string) => { const q = stage.point(p, 'R'); return { s: [q.s.x, q.s.y, q.s.z] as [number, number, number], d: [q.d.x, q.d.y, q.d.z] as [number, number, number] }; };
const moveOf = (s: RoutineStep, side: Side, stage: Stage | null): Motion | null => { if (s.own && s.point) { if (!stage) return null; const m = POINT_MUSCLE[s.point]!.id, w = at(stage, s.point); if (s.own === 'sam') return selfMotion(m, w, side); const l = sideMotion(m, w); return l && side === 'L' ? mirror(l) : l; } const m = s.clip ? ownClip(s.clip) : s.move ? clipOf(s.move) : null; return m && side === 'L' && s.both ? mirror(m) : m; };
const sideName = (t: Turn, one: Side | null) => (t.step.mid ? '' : t.both || (one && t.step.point) ? (t.side === 'R' ? 'prawa strona' : 'lewa strona') : '');
export function RoutineGuide({ id }: { id: string }) { const r = ROUTINES.find((x) => x.id === id)!; return <Guided key={id} r={r} back={{ href: '/po', label: 'Trening' }} />; }
interface GuidedProps { /** Problem z „Co boli?”: od niego zależy, czego nie robić z głową. */ cond?: Condition; r: Routine; back: { href: string; label: string }; side?: Side; mid?: boolean; start?: React.ReactNode; hold?: boolean; end?: React.ReactNode }
/** Procedura, która prowadzi sama: jeden Start, potem kroki zmieniają się po sygnale. */
export function Guided({ cond, r, back, side, mid, start: intro, hold, end: outro }: GuidedProps) {
  const id = r.id, one: Side = side ?? 'R', told = side && !mid ? side : null, turns = useMemo(() => turnsOf(r, one), [r, one]); const { state } = useApp(); const { stage } = useStage(); const torn = state.tear && hasLeg(r) ? state.tear.part : null, held = (!!state.clot && hasLeg(r)) || !!torn;
  const [i, setI] = useState(-1), [left, setLeft] = useState(0), [gap, setGap] = useState(false), [run, setRun] = useState(false), [wait, setWait] = useState(false), [seek, setSeek] = useState(false), [slow, setSlow] = useState(false), [leg, setLeg] = useState(0), go_ = useRef<() => void>(() => {}); const end = useRef(0), sound = useRef(state.sound); sound.current = state.sound; useAwake(run);
  const over = i >= turns.length, t = turns[Math.max(0, Math.min(i, turns.length - 1))]!, s = t.step, move = useMemo(() => moveOf(s, t.side, stage), [s, t.side, stage]), next = turns[i + 1], long = !!s.from && !!s.to, way = useMemo(() => (seek && s.point && !long ? scenes(POINT_MUSCLE[s.point]!, s.point) : []), [seek, s]), here = Math.min(leg, way.length - 1);
  const start = (n: number, rest: boolean) => { if (n >= turns.length) { setI(n); setRun(false); if (sound.current) { ding(2); speak('Koniec. Dobra robota.'); } return; } const x = turns[n]!, was = turns[n - 1], move = (!!x.step.set || (n === 0 && r.who === 'sam')) && x.first; setSeek(false); setI(n); if (move) { setWait(true); setRun(false); setGap(true); setLeft(GAP); if (sound.current) speak(x.step.set ?? PLACEHOLD); return; } setWait(false); setGap(rest); setLeft(rest ? GAP : x.step.sec); end.current = Date.now() + (rest ? GAP : x.step.sec) * 1000; if (rest && sound.current) speak(x.rep ? 'Puść powoli. Jeszcze raz to samo.' : was?.n === x.n ? 'Druga strona, to samo.' : !x.first ? `${was && was.side !== x.side ? 'Teraz lewa strona. ' : ''}${x.step.name}.` : `${x.step.name}${x.both ? ', prawa strona' : ''}. ${x.step.t}${x.step.warn ? ` Uwaga: ${x.step.warn}` : ''}`); };
  useEffect(() => { if (!run) return; end.current = Date.now() + left * 1000; const f = setInterval(() => { const l = (end.current - Date.now()) / 1000; if (l > 0) { setLeft(l); return; } if (sound.current) ding(gap ? 1 : 2); if (gap) { setGap(false); setLeft(s.sec); end.current = Date.now() + s.sec * 1000; } else start(i + 1, true); }, 200); return () => clearInterval(f); }, [run, i, gap]); // eslint-disable-line
  useEffect(() => {
    if (!stage || over) return;
    if (seek && long) { const a = stage.mm(s.from!, t.side), b = stage.mm(s.edge ?? s.to!, t.side), n = stage.point(s.point!, t.side).d.clone().negate(); if (s.pose === 'plecy') n.x += t.side === 'R' ? -1.5 : 1.5; stage.set({ ...BARE, pose: s.pose!, marks: [{ at: a, r: 0.02, color: '#0f766e', a: 0.9, style: 2 }, { at: b, r: 0.02, color: '#c2362b', a: 0.9, style: 2 }], labels: [{ at: a, text: 'Zacznij tutaj', col: true }, { at: b, text: s.stop ?? 'Skończ tutaj', tone: 'stop' }] }); stage.look({ at: a.clone().lerp(b, 0.5), n: n.normalize(), d: 1.05 }); return; }
    if (seek && s.point) { const m = POINT_MUSCLE[s.point]!, road = way[here]!.route, end = here === way.length - 1, lay = findLay(m, road, here, at(stage, s.point)); stage.set({ ...BARE, pose: m.pose, labels: end ? [{ at: stage.point(s.point, t.side).s, text: m.points.find((x) => x.id === s.point)!.name, tone: 'stop' }] : [], trace: { id: `szukaj-${s.point}-${here}`, side: t.side, route: road, part: stage.point(s.point, t.side).m }, ...(lay ? { pose: 'stoi' as const, move: layMotion(lay, t.side) } : {}) }); stage.lookTrace(); stage.restart(); let was = 0; if (!end) stage.onPhase = (k) => { if (k < was - 0.5 || k > 0.985) { stage.onPhase = null; setLeg(here + 1); } was = k; }; return () => { stage.onPhase = null; }; }
    if (move) { stage.set({ ...BARE, pose: 'stoi', move }); stage.view3(move.views?.[0]?.view ?? move.view); stage.restart(); return; }
    const work = { point: s.point!, side: t.side, grip: s.grip!, motion: s.motion!, from: s.from, to: s.to, two: s.two }; const stop = s.stop && s.to ? stage.mm(s.edge ?? s.to, t.side) : null; // edge: tu dochodzą opuszki, gdy środek dłoni jest w `to`
    stage.set({ ...BARE, pose: s.pose!, work, marks: stop ? [{ at: stop, r: 0.02, color: '#c2362b', a: 0.9, style: 2 }] : [], labels: stop ? [{ at: stop, text: s.stop!, tone: 'stop' }] : [] });
    if (s.from && s.to) { const p = stage.point(s.point!, t.side), n = p.d.clone().negate(); if (s.pose === 'plecy') n.x += t.side === 'R' ? -1.5 : 1.5; /* przód uda z boku, nie znad pachwiny */ stage.look({ at: stage.mm(s.from, t.side).lerp(stage.mm(s.to, t.side), s.pose === 'plecy' ? 0.05 : 0.3), n: n.normalize(), d: 1.0 }); } else stage.lookAtPoint(s.point!, t.side, work, 0.95); stage.restart();
  }, [stage, s, t.side, move, over, seek, here]); // eslint-disable-line
  // Zmiana pozycji: najpierw widać, jak stanąć przy osobie, a po „Gotowe” kamera podjeżdża do dłoni.
  const helps = !over && i >= 0 && (move ? !!move.place : !!s.grip); const wide = wait || (gap && (t.first || turns[i - 1]?.side !== t.side)); useEffect(() => { if (stage && helps && !seek) stage.far(wide); }, [stage, wide, helps, i, t.side, seek]); // eslint-disable-line
  // Piłka przy ścianie: przy ustawianiu widać całą osobę z boku, a w pracy widok od strony ściany, z piłką na wierzchu.
  const ball = !over && !seek && move?.views?.find((x) => x.name === 'Od ściany')?.view; useEffect(() => { if (stage && ball) stage.view3(wide ? move!.views![0]!.view : ball); }, [stage, ball, wide]); // eslint-disable-line
  useEffect(() => { stage?.pause(!run && !wait && !seek && i >= 0 && !over); }, [stage, run, wait, seek, i, over]);   // jedna pauza: staje i zegar, i model
  // W pojedynkę ręce są zajęte, więc po zmianie pozycji zegar rusza sam, chyba że trzeba się położyć. We dwoje czeka na „Gotowe”, bo druga osoba też musi się ułożyć.
  const down = /[Pp]ołóż się|macie|na plecach|na brzuchu|Uklęknij/.test(s.set ?? ''), self = wait && r.who === 'sam' && !slow && !seek && !down; useEffect(() => { if (!self) return; const till = Date.now() + SELF * 1000; setLeft(SELF); const f = setInterval(() => { const l = (till - Date.now()) / 1000; setLeft(Math.max(0, l)); if (l <= 0) { clearInterval(f); go_.current(); } }, 200); return () => clearInterval(f); }, [self, i]);
  useEffect(() => { setSlow(false); setLeg(0); }, [i, seek]);
  useEffect(() => () => { stage?.set({ move: null, work: null, trace: null }); }, [stage]);
  const ready = () => { wake(); if (sound.current && !seek) speak(`${s.name}. ${s.t}${s.warn ? ` Uwaga: ${s.warn}` : ''}`); setSeek(false); setWait(false); setLeft(3); setGap(true); setRun(true); }; go_.current = ready; const jump = (n: number) => { const k = Math.max(0, Math.min(turns.length, n)), x = turns[k], stops = !!x && x.first && (!!x.step.set || (k === 0 && r.who === 'sam')), going = run || wait; start(k, false); if (x && !stops && going) setRun(true); };
  if (held) return <><Tools back={back} plain /><Sheet id={`po-${id}-stop`} size="true"><div className="space-y-4"><h1 className="text-2xl">{r.name}</h1>{torn && !state.clot ? <TearStop part={torn} /> : <ClotStop />}</div></Sheet></>;
  if (i < 0) return <><Tools back={back} motion /><Sheet id={`po-${id}`} size="mid" foot={<button type="button" className="btn btn-main min-h-14 w-full text-lg" onClick={() => { if (hold) { document.getElementById('ocena')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; } wake(); start(0, true); if (!turns[0]!.step.set && r.who !== 'sam') setRun(true); }}><Icon name={hold ? 'down' : 'play'} />{hold ? 'Najpierw zaznacz ból' : r.ask.length ? 'Nic z tego, start' : 'Start'}</button>}>
    <div className="space-y-4"><div><h1 className="text-2xl">{r.name}</h1><p className="mt-1 text-mute">{mins(r)}. {r.who === 'sam' ? 'Kroki zmieniają się same, po sygnale.' : 'Czas liczy się sam. Przy zmianie pozycji zegar czeka na „Gotowe”.'}</p></div>
      {r.need.length > 0 && <p className="rounded-xl bg-main/8 px-3 py-2"><b>Przygotuj:</b> {r.need.map(low).join(', ')}.</p>}
      {r.ask.length > 0 && <Note tone="stop" title="Nie zaczynaj, jeśli jest"><Items list={r.ask} /></Note>}{intro && <div id="ocena" className="space-y-4">{intro}</div>}
      <ol className="space-y-1.5">{r.steps.map((x, n) => <li key={x.name + n} className="flex items-baseline gap-3"><span className="num w-5 text-mute">{n + 1}</span><span className="flex-1 font-semibold">{x.name}</span><span className="num text-mute">{x.both || (x.reps ?? 1) > 1 ? `${(x.both ? 2 : 1) * (x.reps ?? 1)} × ${x.sec} s` : czas(x.sec)}</span></li>)}</ol>
      <div><Fold title="Co to da?"><p>{r.claim}</p></Fold></div></div></Sheet></>;
  if (over) return <><Tools back={back} plain /><Sheet id={`po-${id}-koniec`} size="true" foot={<a className="btn btn-main w-full" href={`#${back.href}`}>{outro ? 'Wróć do planu' : 'Gotowe'}</a>}><div className="space-y-4"><h1 className="text-2xl">Koniec</h1>{outro ?? <p>Zrób ruch, który wcześniej ciągnął, i porównaj. Dopij wodę, jeśli chce Ci się pić.</p>}<Note tone="main">Jutro mięśnie mogą być trochę tkliwe. Jeśli jedno miejsce boli coraz bardziej albo puchnie, nie masuj go dalej i sprawdź „Co boli?”.</Note><button type="button" className="btn btn-quiet w-full" onClick={() => { start(0, true); if (!turns[0]!.step.set && r.who !== 'sam') setRun(true); }}><Icon name="replay" className="size-5" />Jeszcze raz</button>{!outro && <Evidence ev="B" note={r.claim} />}</div></Sheet></>;
  const all = wait ? SELF : gap ? GAP : s.sec, solo = r.who === 'sam';
  return <><Tools back={back} replay /><Sheet id={`po-${id}-${i}`} size="mid" foot={<div className="flex items-center gap-2">
      <button type="button" className="btn btn-quiet" aria-label="Poprzedni krok" disabled={i === 0} onClick={() => jump(i - 1)}><Icon name="back" className="size-5" /></button>
      <button type="button" className={`btn flex-1 ${run ? 'btn-quiet' : 'btn-main'}`} onClick={() => { if (wait) return ready(); wake(); setRun(!run); }}><Icon name={run ? 'pause' : 'play'} className="size-5" />{wait ? 'Gotowe' : run ? 'Pauza' : 'Wznów'}</button>
      <button type="button" className="btn btn-quiet" aria-label="Następny krok" onClick={() => jump(i + 1)}><Icon name="next" className="size-5" /></button></div>}>
    <div className="space-y-3">
      <div className="flex items-center gap-3"><div className="min-w-0 flex-1"><p className="text-base font-semibold text-mute">{wait ? 'Zmiana pozycji' : gap ? 'Przygotuj się' : `Krok ${i + 1} z ${turns.length}`}{sideName(t, told) && <span className="text-main">, {sideName(t, told)}</span>}</p><h1 className="text-2xl leading-tight">{s.name}</h1>{s.sub && s.sub !== s.name && <p className="text-base text-mute">{s.sub}</p>}</div><div className={`num text-5xl leading-none font-bold ${gap ? 'text-warn' : ''}`} role="timer" aria-label={`${Math.ceil(left)} sekund`}>{wait && !self ? '' : mmss(Math.ceil(left))}</div></div>
      {wait && !seek && <Note tone="main" title={s.set ?? PLACEHOLD}>{self ? <span className="flex items-center gap-3"><span className="flex-1">Ruszę za chwilę.</span><button type="button" className="btn btn-quiet shrink-0" onClick={() => setSlow(true)}>Poczekaj</button></span> : 'Zegar czeka. Naciśnij „Gotowe”, gdy będzie wygodnie.'}</Note>}
      <div className={`h-2 overflow-hidden rounded-full bg-line ${seek || (wait && !self) ? 'hidden' : ''}`}><div className={`h-full ${gap ? 'bg-warn' : 'bg-main'}`} style={{ width: `${Math.min(100, ((all - left) / all) * 100)}%` }} /></div>
      {!seek && s.grip && !s.from && !s.two && <p className="rounded-xl bg-main/8 px-3 py-2 font-semibold text-deep">{GRIP[s.grip]}: <span className="font-normal">{MOTION[s.motion!]}</span></p>}
      {seek && long && <p className="text-lg">Zielony znak to początek, czerwony to koniec. {s.t}</p>}
      {seek && way[here] && <div aria-live="polite"><p className="text-base font-semibold text-main">Jak tam trafić: {here + 1} z {way.length}</p><p className="text-lg">{way[here]!.t.map((x) => gentle(solo ? selfFind(x) : x, cond)).join(' ')}</p>{here === way.length - 1 && way.length > 1 && <button type="button" className="min-h-11 font-semibold text-main underline" onClick={() => setLeg(0)}>Pokaż jeszcze raz</button>}</div>}
      {s.grip === 'kolyska' && !seek && !wide && <Under key={i} stage={stage} />}
      {s.point && <button type="button" className="btn btn-quiet w-full" aria-pressed={seek} onClick={() => { if (!seek) setRun(false); setSeek(!seek); }}><Icon name={seek ? 'back' : 'target'} className="size-5" />{seek ? 'Wróć do pracy' : 'Pokaż, gdzie to jest'}</button>}
      {!seek && <><p className="text-lg">{s.t}</p>{s.warn && <Note tone="warn">{s.warn}</Note>}</>}
      <div className="flex items-center gap-3"><p className="flex-1 text-base text-mute">{next ? `Potem: ${next.n === t.n ? (next.side === t.side ? 'jeszcze raz to samo' : 'ta sama praca, lewa strona') : `${low(next.step.name)}${next.both && next.side !== t.side ? `, ${next.side === 'R' ? 'prawa' : 'lewa'} strona` : ''}`}` : 'To ostatni krok'}</p><Sound /></div>
    </div></Sheet></>;
}
