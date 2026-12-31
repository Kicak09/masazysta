import { LIE, PALM, SIDE_WAY, sideMotion, wide } from '../motion/boku';
import { useMemo, useRef, useState } from 'react';
import { INSTEAD, selfCheck, selfDone, selfFind, selfPlan } from '../data/sobie';
import type { Motion, Side } from '../types';
import { MUSCLE, POINT_MUSCLE } from '../data';
import { ZONES } from '../data/zones';
import { GEAR_FOR, GEAR_NEVER, GEAR } from '../data/gear';
import { PRESSURE_SCALE } from '../data/techniques';
import { outcome } from '../engine/triage';
import { doseFor, topAt } from '../engine/dawka';
import { CALF } from '../engine/prowadz';
import { CONDITION } from '../data';
import { useApp, go, uid } from '../hooks/app';
import { Player, type PStep } from '../components/Player';
import { Evidence, Fold, Icon, Items, Note, Scale, czas, low } from '../components/ui';
import { pathTo } from '../engine/szukaj';
import { scenes, wholeRoute } from '../engine/droga';
import { checkMotion, MUSCLE_CHECK } from '../motion/checks';
import { BONE_LAY } from '../data/palec';
import { J, solve } from '../motion/rig';
import { selfMotion } from '../motion/sobie';
import { useStage } from '../hooks/stage';
import { useAlone } from '../hooks/sam';

/** Na co czekać w trakcie. Zmienia się razem z minutnikiem. */
export const HINT: Record<Motion, string[]> = {
  ucisk: ['Naciskaj powoli, na wydechu, najwyżej do 5 na 10.', 'Czekaj w miejscu i nie dokładaj siły. Zapytaj: „Ile teraz, od 0 do 10?”.', 'Liczba spada albo mięsień mięknie? Zostań. Rośnie? Zmniejsz nacisk o połowę.', 'Puszczaj tak wolno, jak naciskałeś lub naciskałaś.'],
  wzdluz: ['Oprzyj się lekko i powoli ruszaj.', 'Jedź bardzo wolno. Twarde miejsce? Zatrzymaj się na dwa oddechy.', 'Zapytaj o liczbę. Powyżej 5 na 10 zmniejsz nacisk.'],
  'w-poprzek': ['Palce i skóra ruszają się razem, bez ślizgania.', 'Krótko i równo, ten sam nacisk.', 'Czułość zwykle maleje po chwili. Rośnie? Przerwij.'],
  trzymanie: ['Dłoń leży i czeka. Niczego nie dociskasz.', 'Poczekaj na głębszy oddech, ciepło albo zmiękczenie.', 'Odejmuj dłoń bardzo wolno.'],
  ugniatanie: ['Unoś mięsień od kości, nie szczyp skóry.', 'Spokojnie i równo, z dłoni do dłoni.', 'Zapytaj: „Więcej czy mniej?”. Na koniec tylko głaszcz.'],
};
/** Pod czaszką naciska sama głowa. */
const UNDER = ['Palce stoją nieruchomo. Naciska sam ciężar głowy, najwyżej 3 na 10.', 'Czekaj, aż głowa zrobi się cięższa. Nie dokładaj siły.', 'Liczba rośnie albo coś mrowi? Zdejmij palce.', 'Powoli oprzyj głowę na dłoniach i wysuń palce.'];
const BACK: Record<string, { href: string; label: string }> = { boli: { href: '/boli/wynik', label: 'Plan' }, miesnie: { href: '/miesnie', label: 'Mięśnie' } };
const checkFor = (id: string): NonNullable<PStep['check']> => MUSCLE_CHECK[id] === 'spokoj' ? { kind: 'spokoj', say: id === 'diaphragma' ? ['Wdech: brzeg żeber się rozsuwa', 'Wydech: opada'] : ['Napnij: twardnieje pod palcem', 'Rozluźnij: mięknie'] } : { kind: MUSCLE_CHECK[id]! };
/** Sprawdzenie widać na stojącym lub siedzącym modelu, choć osoba leży. */
const upright = (id: string): boolean => { if (!MUSCLE_CHECK[id]) return false; const s = solve(checkMotion(MUSCLE_CHECK[id]!, [-0.1, 1, 0.1], [0, 0, -1]).pose(0)); return s.p[J.klatka]![1] - s.p[J.miednica]![1] > 0.12; };
/** Łydka: zakrzep trzeba wykluczyć, zanim ktoś naciśnie. */
export const CLOT = ['Jedna łydka jest wyraźnie grubsza albo spuchnięta', 'Skóra jest cieplejsza, czerwona albo sina', 'Boli od wczoraj lub kilku dni bez treningu ani urazu', 'W ostatnich 3 miesiącach: operacja, gips, leżenie, długa podróż albo poród, a łydka teraz boli', 'Nowotwór, ciąża, tabletki antykoncepcyjne albo inne hormony, a łydka boli bez powodu', 'Był już kiedyś zakrzep'];
const see = (e: HTMLElement | null) => { e?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
const v3 = (v: { x: number; y: number; z: number }): [number, number, number] => [v.x, v.y, v.z];
type Way = { point: string; side0: Side; from?: string | undefined; cond?: string | undefined };   // cond: problem z „Co boli?”, od niego zależy siła i czas
export const Guide = (w: Way) => (POINT_MUSCLE[w.point]!.look ? <Look {...w} /> : <Work key={w.point} {...w} />);
/** Miejsce, którego apka świadomie nie uczy uciskać: samo oglądanie, bez dłoni, minutnika i sprzętu. */
function Look({ point, side0, from }: Way) {
  const m = POINT_MUSCLE[point]!, pt = m.points.find((p) => p.id === point)!; const [side, setSide] = useState<Side>(side0); const near = ZONES.filter((z) => m.zones?.includes(z.id));
  const steps = useMemo<PStep[]>(() => [{ t: 'Tylko do obejrzenia', pose: m.pose, at: point, d: 0.85, view: 'miesnie', label: m.pl, body: <><Note tone="stop" title="Tu nie uczę uciskać">{m.look}</Note><p>{m.feels}</p><p>{pt.refersText}</p>{near.length > 0 && <Fold title="Co leży obok">{near.map((z) => <p key={z.id} className="mb-2"><b>{z.name}.</b> {z.what} {z.instead}</p>)}</Fold>}</> }], [m, point]); // eslint-disable-line
  return <Player id={point} title={`${m.pl}: ${low(pt.name)}`} sub={<><p className="lat text-lg">{m.lat}</p><a className="inline-flex min-h-11 items-center font-semibold text-main" href={`#/nauka/${m.id}`}>Przyczepy, nerw i czynność</a></>} steps={steps} back={BACK[from ?? ''] ?? { href: '/', label: 'Gabinet' }} side={side} onSide={setSide} />;
}
function Work({ point, side0, from, cond }: Way) {
  const m = POINT_MUSCLE[point]!, pt = m.points.find((p) => p.id === point)!; const { state, dispatch } = useApp(); const [side, setSide] = useState<Side>(side0); const [before, setBefore] = useState<number | null>(null), [after, setAfter] = useState<number | null>(null), [kept, setKept] = useState(false);
  const zones = ZONES.filter((z) => m.zones?.includes(z.id)); const inTriage = from === 'boli'; const { stage } = useStage(); const [solo, setSolo] = useAlone();
  const own = useMemo(() => { if (!stage) return null; const p = stage.point(point, 'R'); return selfMotion(m.id, { s: v3(p.s), d: v3(p.d) }); }, [stage, m, point]);
  const find = useMemo(() => scenes(m, point), [m, point]);
  const lies = useMemo(() => { if (!stage || !SIDE_WAY[m.id]) return null; const p = stage.point(point, 'R'); return sideMotion(m.id, { s: v3(p.s), d: v3(p.d) }); }, [stage, m, point]);
  const [clot, setClot] = useState<boolean | null>(null);
  const ask: PStep[] = CALF.has(m.id) ? [{ t: 'Zanim naciśniesz łydkę', pose: m.pose, at: point, d: 1.3, block: clot !== false, body: <><p>Czy jest choć jedno z tych?</p><Items list={CLOT} />
    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Objawy zakrzepu">{([['Nic z tego', false], ['Tak, coś jest', true]] as const).map(([t, v]) => <button key={t} type="button" role="radio" aria-checked={clot === v} className={`min-h-12 rounded-xl border-2 font-bold ${clot === v ? (v ? 'border-stop bg-stop text-white' : 'border-main bg-main text-white') : 'border-line'}`} onClick={() => setClot(v)}>{t}</button>)}</div>
    {clot === false && <p ref={see} className="font-semibold text-main">Dobrze. Możesz iść dalej.</p>}{clot && <div ref={see}><Note tone="stop" title="Nie masuj. Lekarz jeszcze dziś">To może być zakrzep w żyle, a masaż mógłby go oderwać. Zadzwoń do przychodni albo jedź na SOR. Doszła duszność, ból w klatce albo omdlenie? Dzwoń pod 112.</Note></div>}</> }] : [];
  const c = cond ? CONDITION[cond] : undefined, dose = c ? doseFor(c, m) : null, top = Math.min(dose?.top ?? 10, topAt(m, point)), lim = (l: string[]) => l.map((x) => x.replace(/(Powyżej|[Nn]ajwyżej|najwyżej do) \d na 10/, `$1 ${top} na 10`));
  // Nad zegarem najwyżej jedno zdanie. Opis całego planu stoi pod przyciskiem Start.
  const today = dose?.light && <p className="rounded-xl border-2 border-warn px-3 py-2 font-semibold">Przy tym bólu lżej: do {dose.top} na 10, {czas(dose.sec)}</p>, whole = c && dose && <Note tone="main" title="W Twoim planie"><p>{dose.note}</p></Note>;
  const asked = useRef(false), plan = selfPlan(m), first = inTriage ? null : <div className="rounded-2xl bg-raised p-3"><p className="mb-2"><b>Zanim zaczniesz, zrób ten ruch.</b> {m.retest}</p><Scale label="Ile teraz boli?" value={before} onChange={(n) => { asked.current = true; setBefore(n); setKept(false); }} /></div>;
  const mine = useMemo<PStep[]>(() => [
    ...ask, { t: 'Gdzie jest i co robi', pose: m.pose, at: point, d: 0.95, view: 'miesnie', body: <><p>{m.feels}</p>{selfCheck(m) && <p>{selfCheck(m)}</p>}{own && first}</>, ...(MUSCLE_CHECK[m.id] ? { check: checkFor(m.id) } : {}) },
    ...(own && !INSTEAD(m) && !own.id.includes('recznik') ? [{ t: 'Znajdź to miejsce na sobie', pose: 'stoi', at: point, view: 'skora', route: wholeRoute(m, point), label: pt.name, body: <><Items list={pathTo(m, point).map((x) => selfFind(x.t))} num />{own.props?.some((x) => x.kind === 'kulka') && <p>Nie sięgasz tam ręką? Wystarczy, że wiesz, gdzie to jest. Zaraz trafisz w to miejsce piłką.</p>}</> } as PStep] : []),
    own ? { t: INSTEAD(m) ? 'Na sobie: ruch zamiast ucisku' : 'Pracuj na sobie', pose: 'stoi', at: point, move: own, timer: { sec: dose?.light ? Math.min(plan.sec, dose.sec) : plan.sec, reps: plan.reps, hint: lim(plan.hint) }, first: today, clock: 'top', body: <p>{m.self}</p>, after: <>{whole}<Note tone="warn" title="Omijaj">{m.avoid}{dose && ` ${dose.avoid}`}</Note></> }
      : { t: 'Na sobie: nie uciskaj', pose: m.pose, at: point, view: 'miesnie', body: <><p>{m.self}</p><Note tone="warn" title="Dlaczego">{m.avoid}</Note></> },
  ], [m, point, own, clot, before, c]); // eslint-disable-line
  const neck = m.id === 'suboccipitales';
  const steps = useMemo<PStep[]>(() => [
    ...ask, { t: LIE(m.id)?.t ?? 'Ułóż osobę', pose: m.pose, at: point, d: 1.5, label: m.pl, ...(lies ? { move: wide(lies) } : {}), body: <><p>{lies ? LIE(m.id)!.p : m.pose === 'plecy' ? 'Leży na plecach.' : 'Leży na brzuchu.'}{m.poseNote ? ` ${m.poseNote}` : ''}</p><p>{m.feels}</p>{first}</> },
    ...find.map((g, i): PStep => { const up = !lies && !neck && i === 0 && g.route.legs.some((l) => l.to.k === 'kosc' && l.to.id === 'c7'); return ({ t: find.length > 1 ? `Znajdź mięsień (${i + 1} z ${find.length})` : 'Znajdź mięsień', pose: m.pose, at: point, view: 'skora', route: g.route, label: i === find.length - 1 ? pt.name : undefined, ...(PALM(m.id) ? { lay: 'dlon-w-gore' as const } : lies ? { lay: wide(lies) } : neck ? { lay: 'kark-w-dol' as const } : up ? { lay: BONE_LAY.c7! } : {}), body: <>{g.t.map((x) => <p key={x}>{x}</p>)}{neck && i === 0 && <p className="text-base text-mute">Osoba dalej leży na plecach. Tu siedzi tylko po to, żeby było widać kark.</p>}{up && <p className="text-base text-mute">Kręgi najłatwiej policzyć na siedząco. Potem osoba kładzie się na brzuchu.</p>}</> } as PStep); }),
    { t: 'Upewnij się, że to ten', pose: m.pose, at: point, d: 0.8, view: 'miesnie', label: m.pl, body: <><p>{m.check}</p>{upright(m.id) && <p className="text-base text-mute">Osoba robi ten ruch tam, gdzie leży. Model stoi lub siedzi, żeby było widać cały mięsień.</p>}</>, ...(MUSCLE_CHECK[m.id] ? { check: checkFor(m.id) } : {}) },
    { t: 'Pracuj', pose: m.pose, at: point, d: 0.9, ...(lies && !(dose && dose.grip !== m.grip) ? { move: lies } : { hands: { grip: dose?.grip ?? m.grip, motion: dose?.motion ?? m.motion } }), timer: { sec: dose?.sec ?? m.sec, reps: dose?.reps ?? m.reps, hint: neck ? UNDER : lim(HINT[m.motion]) }, first: today, clock: 'top', body: <p>{dose?.press ?? m.press}</p>, after: <>{whole}<Note tone="warn" title="Omijaj">{m.avoid}{dose && ` ${dose.avoid}`}</Note>
      <div><Fold title="Ile siły?"><p className="mb-2 font-semibold">W tym miejscu najwyżej {top} na 10.</p><ul className="space-y-2">{PRESSURE_SCALE.filter((p) => parseInt(p.v) <= top).map((p) => <li key={p.v}><b className="num">{p.v}</b> <b>{p.t}.</b> {p.d}</li>)}</ul></Fold>{zones.length > 0 && <Fold title="Co leży obok">{zones.map((z) => <p key={z.id} className="mb-2"><b>{z.name}.</b> {z.what} {z.instead}</p>)}</Fold>}</div></> },
  ], [m, point, clot, lies, before, c]); // eslint-disable-line
  const uses = GEAR_FOR[m.id] ?? [], never = GEAR_NEVER[m.id]; const o = before !== null && after !== null ? outcome(before, after) : null;
  const end = (
    <div className="space-y-4"><h1 className="text-2xl">Po czym poznasz, że wystarczy</h1><Items list={solo ? selfDone(m) : m.done} />
      <Note tone="main" title="Sprawdź tym samym ruchem">{m.retest}</Note>
      {inTriage ? <a className="btn btn-main w-full" href="#/boli/wynik">Wróć do planu i oceń ból</a> : <>
        {asked.current ? <p>Przed pracą: <b className="num">{before} na 10</b>.</p> : <Scale label="Ile bolał ten ruch przed pracą?" value={before} onChange={(n) => { setBefore(n); setKept(false); }} />}<Scale label="Ile boli teraz?" value={after} onChange={(n) => { setAfter(n); setKept(false); }} />
        {o && <Note tone={o.id === 'lepiej' ? 'ok' : o.id === 'gorzej' ? 'stop' : 'warn'} title={o.title}>{o.text}</Note>}
        {o && <button type="button" className="btn btn-quiet w-full" disabled={kept} onClick={() => { dispatch({ t: 'log', e: { id: uid(), at: new Date().toISOString(), kind: 'miesien', ref: point, title: m.pl, side, before, after, next: null, note: '' } }); setKept(true); }}><Icon name={kept ? 'check' : 'plus'} className="size-5" />{kept ? 'Zapisane w dzienniku' : 'Zapisz w dzienniku'}</button>}</>}
      <div>
        {m.points.length > 1 && <Fold title="Inne miejsca w tym mięśniu"><div className="flex flex-wrap gap-2">{m.points.filter((p) => p.id !== point).map((p) => <button key={p.id} type="button" className="chip" onClick={() => go(`/punkt/${p.id}/${side}/${from ?? 'gabinet'}${cond ? `/${cond}` : ''}`)}>{p.name}</button>)}</div></Fold>}
        <Fold title="Gdzie ten punkt lubi promieniować"><p>{pt.refersText}</p></Fold>
        <Fold title="Ze sprzętem">{uses.length ? <ul className="space-y-3">{[...uses].sort((a, b) => +state.gear.includes(b.gear) - +state.gear.includes(a.gear)).map((u) => <li key={u.gear}><b>{GEAR.find((g) => g.id === u.gear)?.name}</b>{state.gear.includes(u.gear) && <span className="ml-2 rounded-md bg-main/10 px-1.5 text-sm font-semibold text-main">Masz</span>}<p>{u.how} <span className="text-mute">Czas: {czas(u.sec)}.</span></p></li>)}</ul> : <p>{never ?? 'Na tym mięśniu pracuj tylko dłonią.'}</p>}</Fold>
        <Evidence ev={m.ev} note={m.evNote} />
      </div>
    </div>);
  const who = <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Na kim pracujesz">{([['Na kimś', false], ['Na sobie', true]] as const).map(([t, v]) => <button key={t} type="button" role="radio" aria-checked={solo === v} className={`min-h-12 rounded-xl border-2 font-bold ${solo === v ? 'border-main bg-main text-white' : 'border-main/50 text-main'}`} onClick={() => setSolo(v)}>{t}</button>)}</div>;
  return <Player id={`${point}${solo ? '-sam' : ''}`} title={`${m.pl}: ${low(pt.name)}`} sub={<><p className="lat text-lg">{m.lat}</p>{who}<a className="inline-flex min-h-11 items-center font-semibold text-main" href={`#/nauka/${m.id}`}>Przyczepy, nerw i czynność</a></>} steps={solo ? mine : steps} end={end} back={BACK[from ?? ''] ?? { href: '/', label: 'Gabinet' }} side={side} onSide={setSide} {...(m.advanced && !solo ? { warn: <Note tone="warn" title="Trudniejsze miejsce">Zacznij tu dopiero, gdy pewnie trafiasz w łatwiejsze mięśnie. Naciskaj połową zwykłej siły.</Note> } : {})} />;
}
export const muscleExists = (id: string) => id in MUSCLE;
