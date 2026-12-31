import { RunMorning, TodayCard } from '../components/Morning';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Condition, DyscId, Kiedy, Routine, RoutineStep, Side } from '../types';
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
import { Seg } from '../components/Mover';
import { rubClip } from '../motion/masaz';
import { ZONES } from '../masaz/typy';
import { BOL, COVER, DYSC, KIEDY, MASAZ_ZRODLA, pick, RIG_COVER, type Bol } from '../data/masaze';
import { useAlone } from '../hooks/sam';
import { Tools } from '../components/Tools';
import { Evidence, Fold, GRIP, Icon, Items, mmss, MOTION, Note, Page, Row, Sound, czas, ding, speak, wake, low } from '../components/ui';

const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;
const mins = (r: Routine) => `około ${Math.round(total(r) / 60)} min`;
const kroki = (n: number) => `${n} ${n < 5 ? 'kroki' : 'kroków'}`;
const list = (who: Routine['who'], sport: string) => <Card>{ROUTINES.filter((r) => r.who === who && r.sport === sport && !r.masaz).map((r) => <Row key={r.id} href={`/po/${r.id}`} title={r.name.split(',')[0]!} sub={`${mins(r)}, ${kroki(r.steps.length)}`} />)}</Card>;
export const Routines = () => <Page title="Trening" lead="Jeśli coś konkretnie boli, zacznij od „Co boli?”.">
  <div className="mb-6 space-y-3 empty:hidden"><RunMorning /><TodayCard /></div>
  <h2 className="mb-1 text-xl">Masaż przed i po sporcie</h2><p className="mb-2 text-mute">Wybierz, po czym albo przed czym. Potem: sam czy we dwoje.</p>
  <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3">{[...DYSC, { id: 'biurko', n: 'Praca przy biurku' }].map((d) => <a key={d.id} href={`#/po/${d.id}`} className="grid min-h-14 place-items-center rounded-xl border border-line bg-panel px-2 text-center leading-tight font-semibold text-main active:bg-line">{d.n}</a>)}</div>
  <h2 className="mb-2 text-xl">Trenuj i wracaj po bólu</h2><Card><Row href="/cwiczenia" title="Ćwiczenia" sub="Każde pokazane w ruchu, z dawką i typowym błędem" /><Row href="/bieganie" title="Jak biegać" sub="Technika, dystanse, buty i błędy, po których boli" /><Row href="/plywanie" title="Jak pływać kraulem" sub="Ruch w wodzie i cztery błędy, przy których bolą barki i kark" /><Row href="/powrot" title="Powrót do sportu po bólu" sub="Bieganie, pływanie albo rower, krok po kroku" /><Row href="/bieganie/buty" title="Moje buty" sub="W której parze częściej boli?" /></Card></Page>;

export const AFTER: Record<string, string> = { biurko: 'Po biurku', ...Object.fromEntries(DYSC.map((d) => [d.id, d.po])) };
/** Ostatni wybór na ekranie masażu, żeby po powrocie z podglądu nic nie zniknęło. */
const was: { kiedy: Kiedy; bol: Bol } = { kiedy: 'po', bol: 'malo' }; let sport: DyscId = 'bieganie';
const days = (iso: string) => { const n = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 864e5); return n <= 0 ? 'dzisiaj' : n === 1 ? 'wczoraj' : `${n} dni temu`; };
const Pick = <T extends string>({ label, list: l, at, on, wide }: { label: string; list: readonly { id: T; n: string; sub?: string }[]; at: T; on: (v: T) => void; wide?: boolean }) => <div><p className="mb-1.5 font-semibold" id={`p-${label}`}>{label}</p><div className={`grid gap-2 ${wide ? 'grid-cols-2' : 'grid-cols-3'}`} role="radiogroup" aria-labelledby={`p-${label}`}>{l.map((x) => <button key={x.id} type="button" role="radio" aria-checked={at === x.id} onClick={() => on(x.id)} className={`min-h-12 rounded-xl border-2 px-2 py-1.5 leading-tight font-semibold ${at === x.id ? 'border-main bg-main text-white' : 'border-line bg-panel text-ink'}`}>{x.n}</button>)}</div></div>;
/** Jedno wejście dla sportu: kiedy, z kim i jak bardzo boli. Apka proponuje wersję, której dawno nie było. */
function Choose({ id }: { id: DyscId }) {
  sport = id; const d = DYSC.find((x) => x.id === id)!, { state } = useApp(), [solo, setSolo] = useAlone(), [kiedy, setK] = useState(was.kiedy), [bol, setB] = useState(was.bol);
  const l = pick(id, kiedy, solo ? 'sam' : 'para', bol, state.masaze, ROUTINES), top = l[0], done = ROUTINES.filter((r) => r.masaz && state.masaze[r.id] && r.masaz.dla.includes(id)).sort((a, b) => Date.parse(state.masaze[b.id]!) - Date.parse(state.masaze[a.id]!))[0]; const short = (r: Routine) => { const t = r.name.replace(/^[^:]+: /, ''); return r.id.startsWith('przed') || r.who === 'sam' ? r.name : t.charAt(0).toUpperCase() + t.slice(1); };
  return <Page title={kiedy === 'przed' ? d.przed : kiedy === 'po' ? d.po : `Dzień, dwa ${d.po.toLowerCase()}`} lead={KIEDY.find((x) => x.id === kiedy)!.sub + '.'}>
    <div className="space-y-4">
      <Pick label="Kiedy?" list={KIEDY} at={kiedy} on={(v) => { was.kiedy = v; setK(v); }} />
      <Pick label="Kto masuje?" wide list={[{ id: 'para', n: 'We dwoje' }, { id: 'sam', n: 'Robię to sobie' }] as const} at={solo ? 'sam' : 'para'} on={(v) => setSolo(v === 'sam')} />
      {kiedy !== 'przed' && <Pick label="Jak mięśnie bolą przy dotyku? (0–10)" list={BOL} at={bol} on={(v) => { was.bol = v; setB(v); }} />}
      {kiedy !== 'przed' && bol === 'mocno' && <Note tone="warn">Dziś tylko lekko, bez ugniatania. Ostry ból w jednym punkcie albo ciemny mocz: <a className="font-semibold text-main underline" href="#/pilne">sprawdź, czy to do lekarza</a>.</Note>}
      {top ? <div className="rounded-2xl border-2 border-main bg-panel p-4"><p className="font-semibold text-main">{!done ? 'Na początek' : done.id === top.id ? 'Jeszcze raz to samo' : 'Dziś proponuję inną wersję'}</p><h2 className="text-xl">{short(top)}</h2><p className="mt-1">{top.masaz!.czuc}</p><p className="mt-1 text-mute first-letter:uppercase">{mins(top)}, {kroki(top.steps.length)}{done && done.id !== top.id ? `. Ostatnio: ${short(done).toLowerCase()}, ${days(state.masaze[done.id]!)}` : ''}</p><a className="btn btn-main mt-3 min-h-14 w-full text-lg" href={`#/po/${top.id}`}><Icon name="play" />Pokaż i prowadź</a></div> : <Note tone="main">Na tę porę nie mam gotowego masażu.</Note>}
      {l.length > 1 && <div><h2 className="mb-2 text-xl">Inne wersje</h2><Card>{l.slice(1).map((r) => <Row key={r.id} href={`/po/${r.id}`} title={short(r)} sub={`${r.masaz!.czuc} ${mins(r).charAt(0).toUpperCase()}${mins(r).slice(1)}.${state.masaze[r.id] ? ` Ostatnio ${days(state.masaze[r.id]!)}.` : ''}`} />)}</Card></div>}
      <Fold title="Co to da i dlaczego są różne wersje?"><div className="space-y-2">{top && <p>{top.claim}</p>}<p>W badaniach żadna technika ani kolejność nie wygrała z innymi. Dlatego wersje się zmieniają: wybierz tę, po której jest Wam lżej.</p><ul className="space-y-1">{MASAZ_ZRODLA.map((x) => <li key={x.url}><a className="text-main underline" href={x.url} target="_blank" rel="noreferrer">{x.t}</a></li>)}</ul></div></Fold>
      <div><h2 className="mb-2 text-xl">Poza tym</h2><Card>{id === 'plywanie' && <><Row href="/plywanie" title="Jak pływać kraulem" sub="Ruch w wodzie, błędy i poprawki" /><Row href="/powrot/plywanie" title="Powrót do pływania po bólu" sub="Od 25 metrów, krok po kroku" /></>}{id === 'rower' && <Row href="/powrot/rower" title="Powrót na rower po bólu" sub="Od 15 minut, krok po kroku" />}{id === 'bieganie' && <><Row href="/bieganie" title="Jak biegać" sub="Technika, dystanse, buty" /><Row href="/powrot" title="Powrót do biegania po bólu" sub="Plan krok po kroku" /></>}<Row href="/boli" title="Boli jedno konkretne miejsce" sub="Pytania, testy i plan" /></Card></div>
    </div></Page>;
}
/** Jedno wejście „po czym?”: sam, we dwoje, a dla biurka także krótka przerwa w pracy. */
export const After = ({ id }: { id: string }) => id !== 'biurko' ? <Choose key={id} id={id as DyscId} /> : <Page title="Po biurku" lead="Apka prowadzi sama: pokazuje ruch, liczy czas i mówi, co dalej.">
  <h2 className="mb-2 text-xl">Robię to sobie</h2>{list('sam', id)}<h2 className="mt-6 mb-2 text-xl">Pomagam komuś</h2>{list('para', id)}
  <h2 className="mt-6 mb-2 text-xl">W ciągu dnia</h2><Card><Row href="/cwiczenia/broda-siad" title="Cofanie brody" sub="Na siedząco, kilka razy dziennie" /><Row href="/cwiczenia/skret-siedzac" title="Skręt na krześle" sub="Na sztywny środek pleców" /><Row href="/cwiczenia/rece-bokiem" title="Ręce bokiem" sub="2 minuty dziennie zmniejszały ból karku i barków" /><Row href="/boli" title="Boli jedno konkretne miejsce" sub="Pytania, testy i plan" /></Card></Page>;

/** Tyle sekund na zmianę pozycji w pojedynkę, zanim zegar ruszy sam. */
const SELF = 20;
const PLACEHOLD = 'Ustaw się tak jak na ekranie.';
interface Turn { step: RoutineStep; side: Side; n: number; both: boolean; rep: number; first: boolean }
/** Masaż drugiej osoby: najpierw cała jedna noga, potem druga, w tej samej pozycji. Praca na sobie: strona po stronie w każdym kroku, bo każdy krok to inne ustawienie. */
const turnsOf = (r: Routine, one: Side): Turn[] => {
  const groups: { step: RoutineStep; n: number }[][] = []; r.steps.forEach((step, n) => { const g = groups.at(-1), was = g?.at(-1)?.step; if (g && r.who === 'para' && step.both && was!.both && !step.set && !step.obrot && !!step.pose && step.pose === was!.pose && (!!step.point || !!step.rub || !!step.clip)) g.push({ step, n }); else groups.push([{ step, n }]); });
  const out = groups.flatMap((g) => (g[0]!.step.both ? (['R', 'L'] as const) : [one]).flatMap((side) => g.flatMap(({ step, n }) => Array.from({ length: step.reps ?? 1 }, (_, rep) => ({ step, side, n, both: !!step.both, rep }))))); return out.map((t, i) => ({ ...t, first: out.findIndex((x) => x.n === t.n) === i }));
};
const at = (stage: Stage, p: string) => { const q = stage.point(p, 'R'); return { s: [q.s.x, q.s.y, q.s.z] as [number, number, number], d: [q.d.x, q.d.y, q.d.z] as [number, number, number] }; };
const moveOf = (s: RoutineStep, side: Side, stage: Stage | null): Motion | null => { if (s.own && s.point) { if (!stage) return null; const m = POINT_MUSCLE[s.point]!.id, w = at(stage, s.point); if (s.own === 'sam') return selfMotion(m, w, side); const l = sideMotion(m, w); return l && side === 'L' ? mirror(l) : l; } const m = s.clip ? rubClip(s.clip) ?? ownClip(s.clip) : s.move ? clipOf(s.move) : null; return m && side === 'L' && s.both ? mirror(m) : m; };
const sideName = (t: Turn, one: Side | null) => (t.step.mid ? '' : t.both || (one && t.step.point) ? (t.side === 'R' ? 'prawa strona' : 'lewa strona') : '');
export function RoutineGuide({ id }: { id: string }) { const r = ROUTINES.find((x) => x.id === id)!; return <Guided key={id} r={r} back={r.masaz ? { href: `/po/${r.masaz.dla.includes(sport) ? sport : r.masaz.dla[0]}`, label: 'Wybór' } : { href: r.sport === 'biurko' ? '/po/biurko' : '/po', label: r.sport === 'biurko' ? 'Po biurku' : 'Trening' }} />; }
interface GuidedProps { /** Problem z „Co boli?”: od niego zależy, czego nie robić z głową. */ cond?: Condition; r: Routine; back: { href: string; label: string }; side?: Side; mid?: boolean; start?: React.ReactNode; hold?: boolean; end?: React.ReactNode }
const MOCNO = ['bez nacisku', 'bardzo lekko', 'lekko', 'średnio', 'mocniej', 'mocno, nadal przyjemnie'];
/** Co robisz teraz i jak mocno. */
const Now = ({ t, mocno }: { t: string; mocno: number | null }) => <div className="rounded-xl bg-main/8 px-3 py-2 text-deep"><p className="min-h-[3.2em] text-lg leading-snug"><b>Teraz:</b> {t}</p>{mocno !== null && <p className="mt-1 flex items-center gap-2 text-base"><span aria-hidden className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <span key={n} className={`h-2.5 w-5 rounded-full transition-colors duration-500 ${n <= mocno ? 'bg-main' : 'bg-main/20'}`} />)}</span>Nacisk: {MOCNO[mocno]}</p>}</div>;
/** Procedura, która prowadzi sama: jeden Start, potem kroki zmieniają się po sygnale. */
export function Guided({ cond, r, back, side, mid, start: intro, hold, end: outro }: GuidedProps) {
  const id = r.id, one: Side = side ?? 'R', told = side && !mid ? side : null, turns = useMemo(() => turnsOf(r, one), [r, one]); const { state, dispatch } = useApp(); const { stage } = useStage(); const torn = state.tear && hasLeg(r) ? state.tear.part : null, held = (!!state.clot && hasLeg(r)) || !!torn;
  const [i, setI] = useState(-1), [left, setLeft] = useState(0), [gap, setGap] = useState(false), [run, setRun] = useState(false), [wait, setWait] = useState(false), [seek, setSeek] = useState(false), [slow, setSlow] = useState(false), [leg, setLeg] = useState(0), [peek, setPeek] = useState(0), [cue, setCue] = useState<{ t: string; mocno: number | null } | null>(null), [eye, setEye] = useState(0), ran = useRef(false), go_ = useRef<() => void>(() => {}); const end = useRef(0), sound = useRef(state.sound); sound.current = state.sound; useAwake(run);
  const over = i >= turns.length, t = i < 0 ? turns.find((x) => x.n === peek)! : turns[Math.min(i, turns.length - 1)]!, s = t.step, turned = (x: Turn, p?: Turn) => !!x.step.obrot && !!p && p.n === x.n && p.side !== x.side, set = turned(t, turns[i - 1]) ? s.obrot : s.set, move = useMemo(() => moveOf(s, t.side, stage), [s, t.side, stage]), next = turns[i + 1], long = !!s.from && !!s.to, way = useMemo(() => (seek && s.point && !long ? scenes(POINT_MUSCLE[s.point]!, s.point) : []), [seek, s]), here = Math.min(leg, way.length - 1);
  const start = (n: number, rest: boolean) => { if (n >= turns.length) { if (r.masaz) dispatch({ t: 'masaz', id, at: new Date().toISOString() }); setI(n); setRun(false); if (sound.current) { ding(2); speak('Koniec. Dobra robota.'); } return; } const x = turns[n]!, was = turns[n - 1], move = ((!!x.step.set || (n === 0 && r.who === 'sam')) && x.first) || turned(x, was); setSeek(false); setI(n); if (move) { setWait(true); setRun(false); setGap(true); setLeft(GAP); if (sound.current) speak((turned(x, was) ? x.step.obrot : x.step.set) ?? PLACEHOLD); return; } setWait(false); setGap(rest); setLeft(rest ? GAP : x.step.sec); end.current = Date.now() + (rest ? GAP : x.step.sec) * 1000; if (rest && sound.current) speak(x.rep ? 'Puść powoli. Jeszcze raz to samo.' : was?.n === x.n ? 'Druga strona, to samo.' : !x.first ? `${was && was.side !== x.side ? 'Teraz lewa strona. ' : ''}${x.step.name}.` : `${x.step.name}${x.both ? ', prawa strona' : ''}. ${x.step.t}${x.step.warn ? ` Uwaga: ${x.step.warn}` : ''}`); };
  useEffect(() => { if (!run) return; end.current = Date.now() + left * 1000; const f = setInterval(() => { const l = (end.current - Date.now()) / 1000; if (l > 0) { setLeft(l); return; } if (sound.current) ding(gap ? 1 : 2); if (gap) { setGap(false); setLeft(s.sec); end.current = Date.now() + s.sec * 1000; } else start(i + 1, true); }, 200); return () => clearInterval(f); }, [run, i, gap]); // eslint-disable-line
  useEffect(() => {
    if (!stage || over) return;
    if (seek && long) { const a = stage.mm(s.from!, t.side), b = stage.mm(s.edge ?? s.to!, t.side), n = stage.point(s.point!, t.side).d.clone().negate(); if (s.pose === 'plecy') n.x += t.side === 'R' ? -1.5 : 1.5; stage.set({ ...BARE, pose: s.pose!, marks: [{ at: a, r: 0.02, color: '#0f766e', a: 0.9, style: 2 }, { at: b, r: 0.02, color: '#c2362b', a: 0.9, style: 2 }], labels: [{ at: a, text: 'Zacznij tutaj', col: true }, { at: b, text: s.stop ?? 'Skończ tutaj', tone: 'stop' }] }); stage.look({ at: a.clone().lerp(b, 0.5), n: n.normalize(), d: 1.05 }); return; }
    if (seek && s.point) { const m = POINT_MUSCLE[s.point]!, road = way[here]!.route, end = here === way.length - 1, lay = findLay(m, road, here, at(stage, s.point)); stage.set({ ...BARE, pose: m.pose, labels: end ? [{ at: stage.point(s.point, t.side).s, text: m.points.find((x) => x.id === s.point)!.name, tone: 'stop' }] : [], trace: { id: `szukaj-${s.point}-${here}`, side: t.side, route: road, part: stage.point(s.point, t.side).m }, ...(lay ? { pose: 'stoi' as const, move: layMotion(lay, t.side) } : {}) }); stage.lookTrace(); stage.restart(); let was = 0; if (!end) stage.onPhase = (k) => { if (k < was - 0.5 || k > 0.985) { stage.onPhase = null; setLeg(here + 1); } was = k; }; return () => { stage.onPhase = null; }; }
    if (s.rub) { const z = s.rub.zone; stage.set({ ...BARE, pose: ZONES[z].pose, rub: { zone: z, stroke: s.rub.stroke, side: t.side }, blanket: COVER[z] ?? null }); stage.lookRub('dlonie'); stage.restart(); return; }
    if (move) { stage.set({ ...BARE, pose: 'stoi', move, blanket: RIG_COVER[s.clip ?? ''] ?? null }); stage.view3(move.views?.[0]?.view ?? move.view); stage.restart(); return; }
    const work = { point: s.point!, side: t.side, grip: s.grip!, motion: s.motion!, from: s.from, to: s.to, two: s.two }; const stop = s.stop && s.to ? stage.mm(s.edge ?? s.to, t.side) : null; // edge: tu dochodzą opuszki, gdy środek dłoni jest w `to`
    stage.set({ ...BARE, pose: s.pose!, work, marks: stop ? [{ at: stop, r: 0.02, color: '#c2362b', a: 0.9, style: 2 }] : [], labels: stop ? [{ at: stop, text: s.stop!, tone: 'stop' }] : [] });
    if (s.from && s.to) { const p = stage.point(s.point!, t.side), n = p.d.clone().negate(); if (s.pose === 'plecy') n.x += t.side === 'R' ? -1.5 : 1.5; /* przód uda z boku, nie znad pachwiny */ stage.look({ at: stage.mm(s.from, t.side).lerp(stage.mm(s.to, t.side), s.pose === 'plecy' ? 0.05 : 0.3), n: n.normalize(), d: 1.0 }); } else stage.lookAtPoint(s.point!, t.side, work, 0.95); stage.restart();
  }, [stage, s, t.side, move, over, seek, here]); // eslint-disable-line
  // Co właśnie robią dłonie i jak mocno: zdanie zmienia się razem z ruchem.
  const top = r.masaz?.max === 10 || s?.rub?.zone === 'krzyz' ? 2 : r.masaz?.kiedy.includes('jutro') && !r.masaz.kiedy.includes('po') ? 5 : 3;
  useEffect(() => {
    setCue(null); setEye(0); if (!stage || over || seek) return;
    if (s.rub) { const say = (n: number) => { const c = stage.rubCues[n]; if (c) setCue({ t: top < 3 ? c.t.replace('z naciskiem', 'lekko') : c.t, mocno: Math.min(c.mocno, top) }); }; stage.onCue = say; return () => { stage.onCue = null; }; }
    if (move?.cues?.length && move.place) { const l = move.cues; stage.onPhase = (k) => { const x = [...l].reverse().find((c) => c.from <= k + 1e-6)?.text ?? l[0]!.text; setCue((c) => (c?.t === x ? c : { t: x, mocno: null })); }; return () => { stage.onPhase = null; }; }
  }, [stage, s, t.side, move, over, seek]); // eslint-disable-line
  // Skąd patrzysz: na dłonie, z góry, pod skórę albo na całą osobę.
  const looks = s.rub ? ['Dłonie', 'Z góry', 'Mięśnie', 'Jak stać'] : move?.place ? (move.views ?? []).map((x) => x.name) : [];
  const see = (n: number) => { if (!stage) return; setEye(n); if (!s.rub) { stage.view3(move!.views![n]!.view); return; } const ids = ZONES[s.rub.zone].muscles.map((x) => `${x}.${t.side}`).filter((x) => stage.body.index.has(x)), under = n === 2 && ids.length > 0; stage.set({ layer: under ? Math.min(...ids.map((x) => stage.layerOf(x))) : 0, glow: under ? ids : [], blanket: under ? null : COVER[s.rub.zone] ?? null }); if (n === 3) { stage.lookRub('dlonie', true); stage.far(true); } else stage.lookRub(n === 1 ? 'gora' : 'dlonie'); };
  // Zmiana pozycji: najpierw widać, jak stanąć przy osobie, a po „Gotowe” kamera podjeżdża do dłoni.
  const helps = !over && i >= 0 && (move ? !!move.place : !!s.grip || !!s.rub); const wide = wait || (gap && (t.first || turns[i - 1]?.side !== t.side)); useEffect(() => { if (stage && helps && !seek) stage.far(wide); }, [stage, wide, helps, i, t.side, seek]); // eslint-disable-line
  // Piłka przy ścianie: przy ustawianiu widać całą osobę z boku, a w pracy widok od strony ściany, z piłką na wierzchu.
  const ball = !over && !seek && move?.views?.find((x) => x.name === 'Od ściany')?.view; useEffect(() => { if (stage && ball) stage.view3(wide ? move!.views![0]!.view : ball); }, [stage, ball, wide]); // eslint-disable-line
  useEffect(() => { stage?.pause(!run && !wait && !seek && i >= 0 && !over); }, [stage, run, wait, seek, i, over]);   // jedna pauza: staje i zegar, i model
  // W pojedynkę ręce są zajęte, więc po zmianie pozycji zegar rusza sam, chyba że trzeba się położyć. We dwoje czeka na „Gotowe”, bo druga osoba też musi się ułożyć.
  const down = /[Pp]ołóż się|macie|na plecach|na brzuchu|Uklęknij/.test(set ?? ''), self = wait && r.who === 'sam' && !slow && !seek && !down; useEffect(() => { if (!self) return; const till = Date.now() + SELF * 1000; setLeft(SELF); const f = setInterval(() => { const l = (till - Date.now()) / 1000; setLeft(Math.max(0, l)); if (l <= 0) { clearInterval(f); go_.current(); } }, 200); return () => clearInterval(f); }, [self, i]);
  useEffect(() => { setSlow(false); setLeg(0); }, [i, seek]);
  useEffect(() => () => { stage?.set({ move: null, work: null, trace: null, rub: null, blanket: null, layer: 0, glow: [] }); }, [stage]);
  const ready = () => { wake(); if (sound.current && !seek) speak(`${s.name}. ${s.t}${s.warn ? ` Uwaga: ${s.warn}` : ''}`); setSeek(false); setWait(false); setLeft(3); setGap(true); setRun(true); }; go_.current = ready; const jump = (n: number) => { const k = Math.max(0, Math.min(turns.length, n)), x = turns[k], stops = !!x && ((x.first && (!!x.step.set || (k === 0 && r.who === 'sam'))) || turned(x, turns[k - 1])), going = run || wait; start(k, false); if (x && !stops && going) setRun(true); };
  if (held) return <><Tools back={back} plain /><Sheet id={`po-${id}-stop`} size="true"><div className="space-y-4"><h1 className="text-2xl">{r.name}</h1>{torn && !state.clot ? <TearStop part={torn} /> : <ClotStop />}</div></Sheet></>;
  const eyes = !seek && looks.length > 1 ? <Seg label="Skąd patrzysz" list={looks} at={eye} on={see} /> : null;
  if (i < 0) return <><Tools back={back} motion extra={eyes} /><Sheet id={`po-${id}`} size="mid" foot={<button type="button" className="btn btn-main min-h-14 w-full text-lg" onClick={() => { if (hold) { document.getElementById('ocena')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; } wake(); start(0, true); if (!turns[0]!.step.set && r.who !== 'sam') setRun(true); }}><Icon name={hold ? 'down' : 'play'} />{hold ? 'Najpierw zaznacz ból' : r.ask.length ? 'Nic z tego, start' : 'Start'}</button>}>
    <div className="space-y-4"><div><h1 className="text-2xl">{r.name}</h1><p className="mt-1 text-mute first-letter:uppercase">{mins(r)}. {r.who === 'sam' ? 'Kroki zmieniają się same, po sygnale.' : 'Czas liczy się sam. Przy zmianie pozycji zegar czeka na „Gotowe”.'}</p></div>
      {r.masaz && <p className="text-lg">{r.masaz.czuc}</p>}{r.masaz?.uwaga && <Note tone="main">{r.masaz.uwaga}</Note>}
      {r.need.length > 0 && <p className="rounded-xl bg-main/8 px-3 py-2"><b>Przygotuj:</b> {r.need.map(low).join(', ')}.</p>}
      {r.ask.length > 0 && <Note tone="stop" title="Nie zaczynaj, jeśli jest"><Items list={r.ask} /></Note>}{intro && <div id="ocena" className="space-y-4">{intro}</div>}
      <div><p className="mb-1 text-mute">Stuknij krok, żeby zobaczyć ruch.</p><ol className="-mx-2">{r.steps.map((x, n) => <li key={x.name + n}><button type="button" aria-pressed={peek === n} onClick={() => setPeek(n)} className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left ${peek === n ? 'bg-main/10 text-deep' : ''}`}><span className="num w-5 text-mute">{n + 1}</span><span className="flex-1 leading-tight font-semibold">{x.name}</span><span className="num text-mute">{x.both || (x.reps ?? 1) > 1 ? `${(x.both ? 2 : 1) * (x.reps ?? 1)} × ${x.sec} s` : czas(x.sec)}</span></button></li>)}</ol></div>
      <div><Fold title="Co to da?"><p>{r.claim}</p></Fold></div></div></Sheet></>;
  if (over) return <><Tools back={back} plain /><Sheet id={`po-${id}-koniec`} size="true" foot={<a className="btn btn-main w-full" href={`#${back.href}`}>{outro ? 'Wróć do planu' : 'Gotowe'}</a>}><div className="space-y-4"><h1 className="text-2xl">Koniec</h1>{outro ?? <p>{r.masaz?.kiedy.includes('przed') ? 'Dokończ zwykłą rozgrzewkę: sam masaż jej nie zastąpi.' : 'Zrób ruch, który wcześniej ciągnął, i porównaj. Dopij wodę, jeśli chce Ci się pić.'}</p>}<Note tone="main">Jutro mięśnie mogą być trochę tkliwe. Jeśli jedno miejsce boli coraz bardziej albo puchnie, nie masuj go dalej i sprawdź „Co boli?”.</Note><button type="button" className="btn btn-quiet w-full" onClick={() => { start(0, true); if (!turns[0]!.step.set && r.who !== 'sam') setRun(true); }}><Icon name="replay" className="size-5" />Jeszcze raz</button>{!outro && <Evidence ev="B" note={r.claim} />}</div></Sheet></>;
  const all = wait ? SELF : gap ? GAP : s.sec, solo = r.who === 'sam';
  return <><Tools back={back} replay extra={wait ? null : eyes} /><Sheet id={`po-${id}-${i}`} size="mid" foot={<div className="flex items-center gap-2">
      <button type="button" className="btn btn-quiet" aria-label="Poprzedni krok" disabled={i === 0} onClick={() => jump(i - 1)}><Icon name="back" className="size-5" /></button>
      <button type="button" className={`btn flex-1 ${run ? 'btn-quiet' : 'btn-main'}`} onClick={() => { if (wait) return ready(); wake(); setRun(!run); }}><Icon name={run ? 'pause' : 'play'} className="size-5" />{wait ? 'Gotowe' : run ? 'Pauza' : 'Wznów'}</button>
      <button type="button" className="btn btn-quiet" aria-label="Następny krok" onClick={() => jump(i + 1)}><Icon name="next" className="size-5" /></button></div>}>
    <div className="space-y-3">
      <div className="flex items-center gap-3"><div className="min-w-0 flex-1"><p className="text-base font-semibold text-mute">{wait ? 'Zmiana pozycji' : gap ? 'Przygotuj się' : `Krok ${i + 1} z ${turns.length}`}{sideName(t, told) && <span className="text-main">, {sideName(t, told)}</span>}</p><h1 className="text-2xl leading-tight">{s.name}</h1>{s.sub && s.sub !== s.name && <p className="text-base text-mute">{s.sub}</p>}</div><div className={`num text-5xl leading-none font-bold ${gap ? 'text-warn' : ''}`} role="timer" aria-label={`${Math.ceil(left)} sekund`}>{wait && !self ? '' : mmss(Math.ceil(left))}</div></div>
      {wait && !seek && <Note tone="main" title={set ?? PLACEHOLD}>{self ? <span className="flex items-center gap-3"><span className="flex-1">Ruszę za chwilę.</span><button type="button" className="btn btn-quiet shrink-0" onClick={() => setSlow(true)}>Poczekaj</button></span> : 'Zegar czeka. Naciśnij „Gotowe”, gdy będzie wygodnie.'}</Note>}
      <div className={`h-2 overflow-hidden rounded-full bg-line ${seek || (wait && !self) ? 'hidden' : ''}`}><div className={`h-full ${gap ? 'bg-warn' : 'bg-main'}`} style={{ width: `${Math.min(100, ((all - left) / all) * 100)}%` }} /></div>
      {!seek && cue && !wait && <Now t={cue.t} mocno={cue.mocno} />}
      {!seek && s.grip && !s.from && !s.two && <p className="rounded-xl bg-main/8 px-3 py-2 font-semibold text-deep">{GRIP[s.grip]}: <span className="font-normal">{MOTION[s.motion!]}</span></p>}
      {seek && long && <p className="text-lg">Zielony znak to początek, czerwony to koniec. {s.t}</p>}
      {seek && way[here] && <div aria-live="polite"><p className="text-base font-semibold text-main">Jak tam trafić: {here + 1} z {way.length}</p><p className="text-lg">{way[here]!.t.map((x) => gentle(solo ? selfFind(x) : x, cond)).join(' ')}</p>{here === way.length - 1 && way.length > 1 && <button type="button" className="min-h-11 font-semibold text-main underline" onClick={() => setLeg(0)}>Pokaż jeszcze raz</button>}</div>}
      {s.grip === 'kolyska' && !seek && !wide && <Under key={i} stage={stage} />}
      {s.point && <button type="button" className="btn btn-quiet w-full" aria-pressed={seek} onClick={() => { if (!seek) { ran.current = run; setRun(false); } else if (ran.current) setRun(true); setSeek(!seek); }}><Icon name={seek ? 'back' : 'target'} className="size-5" />{seek ? 'Wróć do pracy' : 'Pokaż, gdzie to jest'}</button>}
      {!seek && <><p className="text-lg">{s.t}</p>{s.warn && <Note tone="warn">{s.warn}</Note>}</>}
      <div className="flex items-center gap-3"><p className="flex-1 text-base text-mute">{next ? `Potem: ${next.n === t.n ? (next.side === t.side ? 'jeszcze raz to samo' : 'ta sama praca, lewa strona') : `${low(next.step.name)}${next.both && next.side !== t.side ? `, ${next.side === 'R' ? 'prawa' : 'lewa'} strona` : ''}`}` : 'To ostatni krok'}</p><Sound /></div>
    </div></Sheet></>;
}
