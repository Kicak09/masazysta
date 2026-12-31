import { useEffect, useMemo, useState } from 'react';
import type { GearId, Side } from '../types';
import { MUSCLES, MUSCLE } from '../data';
import { GEAR, GEAR_FOR } from '../data/gear';
import { BELT, JOINT_RULES, JOINTS } from '../data/joints';
import { METHOD_VERDICTS, PRESSURE_SCALE, RELEASE_SIGNS, STOP_SIGNALS, TECHNIQUES } from '../data/techniques';
import { ROUTINES } from '../data/routines';
import { SPORTS } from '../data/vocab';
import { ZONES } from '../data/zones';
import { useApp, dateText, go } from '../hooks/app';
import { useStage } from '../hooks/stage';
import { EMPTY as BARE } from '../scene/empty';
import { Player, type PStep } from '../components/Player';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { EV, Evidence, Fold, Icon, Items, Note, Page, Row, czas } from '../components/ui';
import { HINT } from './Guide';

const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;
const Tag = ({ ev }: { ev: keyof typeof EV }) => <span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-sm font-semibold ${EV[ev].c}`}>{EV[ev].t}</span>;

export const More = () => <Page title="Więcej">
  <Card><Row href="/techniki" title="Techniki" sub="Tkanki głębokie, punkty spustowe, powięź i inne, krok po kroku" /><Row href="/stawy" title="Stawy w ruchu, bez bólu" sub="Mobilizacja z ruchem, także z pasem (koncepcja Mulligana)" /><Row href="/metody" title="Która metoda działa?" sub="Rolfing, bańki, kinezjologia i inne, uczciwie" /><Row href="/sprzet" title="Sprzęt" sub="Co masz, jak tego użyć i co warto dokupić" /><Row href="/cwicz" title="Poćwicz" sub="Traf palcem w mięsień" /><Row href="/miesnie" title="Wszystkie mięśnie" /></Card>
  <div className="mt-5"><Card><Row href="/dziennik" title="Dziennik" sub="Ból przed i po, i jak było następnego dnia" /><Row href="/zasady" title="Zasady i miejsca, których nie uciskasz" /><Row href="/zrodla" title="Skąd to wiem" sub="Badania, ograniczenia i licencja modelu" /></Card></div>
</Page>;

export const Muscles = () => { const [q, setQ] = useState(''); const list = MUSCLES.filter((m) => `${m.pl} ${m.lat} ${m.feels}`.toLowerCase().includes(q.trim().toLowerCase())); return <Page title="Mięśnie" back="/wiecej"><input className="field mb-4" aria-label="Szukaj" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nazwa albo co boli" /><Card>{list.map((m) => <Row key={m.id} href={`/punkt/${m.points[0]!.id}/R/miesnie`} title={m.pl} sub={m.look ? `Tylko do obejrzenia. ${m.feels}` : m.feels} />)}</Card>{!list.length && <p>Nie ma takiego mięśnia. Spróbuj innego słowa.</p>}</Page>; };

export const Routines = () => <Page title="Trening" lead="Jeśli coś konkretnie boli, zacznij od „Co boli?”.">
  <div className="mb-5"><Card><Row href="/cwiczenia" title="Ćwiczenia" sub="Każde pokazane w ruchu, z dawką i typowym błędem" /><Row href="/bieganie" title="Jak biegać" sub="Technika, dystanse, buty i błędy, po których boli" /><Row href="/powrot" title="Powrót do biegania po bólu" sub="Plan marszu i biegu, krok po kroku" /><Row href="/bieganie/buty" title="Moje buty" sub="W której parze częściej boli?" /></Card></div><h2 className="mb-2 text-xl">Rozluźnianie po treningu</h2>
  <Card>{ROUTINES.map((r) => <Row key={r.id} href={`/po/${r.id}`} title={r.name} sub={`${czas(r.steps.reduce((n, s) => n + s.sec, 0))}, ${SPORTS.find((s) => s.id === r.sport)?.loc ?? ''}`} />)}</Card></Page>;
export function RoutineGuide({ id }: { id: string }) {
  const r = ROUTINES.find((x) => x.id === id)!; const [side, setSide] = useState<Side>('R');
  const steps = useMemo<PStep[]>(() => r.steps.map((s, i) => ({ t: s.pose === 'plecy' ? 'Leży na plecach' : 'Leży na brzuchu', pose: s.pose, at: s.point, d: 0.95, hands: { grip: s.grip, motion: s.motion }, timer: { sec: s.sec, hint: HINT[s.motion] }, body: <>{i === 0 && <Note tone="main">{r.claim}</Note>}<p>{s.t}</p></> })), [r]);
  return <Player id={`po-${id}`} title={r.name} steps={steps} back={{ href: '/po', label: 'Trening' }} side={side} onSide={setSide} />;
}

export const Techniques = () => <Page title="Techniki" back="/wiecej"><Card>{TECHNIQUES.map((t) => <Row key={t.id} href={`/techniki/${t.id}`} title={t.name} sub={t.short} tag={<Tag ev={t.ev} />} />)}</Card></Page>;
export function TechniqueGuide({ id }: { id: string }) {
  const t = TECHNIQUES.find((x) => x.id === id)!; const [side, setSide] = useState<Side>('R');
  const steps = useMemo<PStep[]>(() => [{ t: t.name, pose: t.demo.pose, at: t.demo.point, d: 0.8, hands: { grip: t.demo.grip, motion: t.demo.motion }, body: <>{t.aka && <p className="text-mute">{t.aka}</p>}<p>{t.short}</p><p><b>Kiedy.</b> {t.use}</p><Items list={t.steps} num /><Note tone="main" title="Ile">{t.dose}</Note><p><b>Po czym poznasz, że działa.</b> {t.done}</p><Note tone="stop" title="Przerwij, gdy">{t.stop}</Note>{t.myth && <Fold title="Mit"><p>{t.myth}</p></Fold>}<Evidence ev={t.ev} note={t.evNote} /></> }], [t]);
  return <Player id={`tech-${id}`} title="Technika" steps={steps} back={{ href: '/techniki', label: 'Techniki' }} side={side} onSide={setSide} />;
}

const WHO = { sam: 'Robisz bez pomocy', para: 'We dwoje', fizjo: 'Tylko u fizjoterapeuty' };
export const Joints = () => <Page title="Stawy w ruchu, bez bólu" lead="Ktoś delikatnie przesuwa jedną kość względem drugiej, a Ty w tym czasie wykonujesz ruch, który bolał. Tę metodę opisał Brian Mulligan." back="/wiecej">
  <Note tone="warn">Ulga bywa natychmiastowa, ale zwykle krótka. Trwałą zmianę dają ćwiczenia i mądrzejszy trening.</Note>
  <h2 className="mt-6 mb-2 text-xl">Zasady</h2><ul className="space-y-3">{JOINT_RULES.map((r) => <li key={r.t}><b>{r.t}.</b> {r.d}</li>)}</ul>
  <h2 className="mt-6 mb-2 text-xl">Techniki</h2><Card>{JOINTS.map((j) => <Row key={j.id} href={`/stawy/${j.id}`} title={j.name} sub={`${WHO[j.who]}${j.belt ? ', z pasem' : ''}. ${j.short}`} />)}</Card></Page>;
export function JointGuide({ id, from }: { id: string; from?: string | undefined }) {
  const j = JOINTS.find((x) => x.id === id)!; const [side, setSide] = useState<Side>('R'); const spin = j.id.includes('obrot'), pro = j.who === 'fizjo';
  const steps = useMemo<PStep[]>(() => {
    const s0 = { pose: 'stoi' as const, at: j.place, d: 0.7, glide: { hold: j.hold, move: j.move, dir: j.glide, spin } };
    const first: PStep = { ...s0, t: pro ? 'Co robi fizjoterapeuta' : 'Ustawienie', view: 'kosci', body: <>{pro && <Note tone="stop" title="Nie rób tego w domu">Opis jest po to, żeby było wiadomo, o co zapytać w gabinecie.</Note>}<p>{j.short}</p><p>{j.setup}</p>{!spin && <p className="text-base text-mute">Strzałka pokazuje kierunek przesunięcia. Podświetlone kości: trzymana i przesuwana.</p>}</> };
    const last: PStep = { ...s0, t: 'Po czym poznasz i co dalej', body: <><p>{j.done}</p><Note tone="main" title="Sprawdź">{j.retest}</Note><Note tone="stop" title="Przerwij albo nie zaczynaj, gdy"><Items list={j.stop} /></Note><Evidence ev={j.ev} note={j.evNote} /></> };
    return [first, ...j.steps.map((t, i): PStep => ({ ...s0, t: `Ruch ${i + 1} z ${j.steps.length}`, view: 'kosci', body: <><p>{t}</p>{i === j.steps.length - 1 && <><p><b>Ruch osoby.</b> {j.motion}</p><Note tone="main" title="Ile">{j.dose}</Note></>}</> })), last];
  }, [j]); // eslint-disable-line
  return <Player id={`staw-${id}`} title={`${j.name} (${WHO[j.who].toLowerCase()})`} steps={steps} back={from === 'boli' ? { href: '/boli/wynik', label: 'Plan' } : { href: '/stawy', label: 'Stawy' }} side={side} onSide={setSide} />;
}

const V = { kup: { t: 'Warto kupić', c: 'border-ok text-ok' }, opcja: { t: 'Dodatek', c: 'border-main text-main' }, odpusc: { t: 'Odpuść', c: 'border-stop text-stop' }, warto: { t: 'Warto', c: 'border-ok text-ok' }, mozna: { t: 'Można', c: 'border-main text-main' } };
export function Gear() {
  const { state, dispatch } = useApp(); const all = [...GEAR.filter((g) => g.id !== 'pas'), BELT]; const has = (id: GearId) => state.gear.includes(id);
  const card = (g: (typeof all)[number]) => <Fold key={g.id} title={g.name} tag={<span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-sm font-semibold ${V[g.verdict].c}`}>{has(g.id) ? 'Masz' : V[g.verdict].t}</span>}><div className="space-y-3">
    <button type="button" role="switch" aria-checked={has(g.id)} className="chip" onClick={() => dispatch({ t: 'gear', id: g.id })}>{has(g.id) && <Icon name="check" className="size-4" />}Mam to</button>
    {g.aka && <p className="text-base text-mute">{g.aka}</p>}<p>{g.short}</p><p><b>{V[g.verdict].t}.</b> {g.why}</p><div><p className="mb-1 font-semibold">Do czego</p><Items list={g.good} /></div><div><p className="mb-1 font-semibold">Jak używać</p><Items list={g.steps} num /></div><p><b>Ile.</b> {g.dose}{g.settings && ` ${g.settings}`}</p><p><b>Po czym poznasz, że wystarczy.</b> {g.done}</p><Note tone="stop" title="Nie używaj"><Items list={g.stop} /></Note>{!has(g.id) && g.verdict !== 'odpusc' && <div><p className="mb-1 font-semibold">Na co patrzeć przy zakupie</p><Items list={g.buy} />{g.price && <p className="mt-1 text-base text-mute">Cena orientacyjna, grudzień 2026: {g.price}</p>}</div>}
    <MuscleUses id={g.id} /><Evidence ev={g.ev} note={g.evNote} /></div></Fold>;
  return <Page title="Sprzęt" lead="Zaznacz, co masz. Przy każdym mięśniu pokażę wtedy, jak tego użyć." back="/wiecej">
    {state.gear.length > 0 && <><h2 className="mb-2 text-xl">Masz</h2><Card>{all.filter((g) => has(g.id)).map(card)}</Card></>}
    {(['kup', 'opcja', 'odpusc'] as const).map((v) => { const l = all.filter((g) => g.verdict === v && !has(g.id)); return l.length > 0 && <div key={v}><h2 className="mt-6 mb-2 text-xl">{{ kup: 'Warto kupić', opcja: 'Miły dodatek', odpusc: 'Szkoda pieniędzy' }[v]}</h2><Card>{l.map(card)}</Card></div>; })}</Page>;
}
const MuscleUses = ({ id }: { id: GearId }) => { const on = Object.entries(GEAR_FOR).flatMap(([m, u]) => u.filter((x) => x.gear === id).map((x) => ({ m, ...x }))).filter((x) => MUSCLE[x.m] && !MUSCLE[x.m]!.look); return on.length > 0 ? <Fold title={`Na których mięśniach (${on.length})`}><ul className="space-y-3">{on.map((x) => <li key={x.m}><a className="font-semibold text-main underline" href={`#/punkt/${MUSCLE[x.m]!.points[0]!.id}/R/miesnie`}>{MUSCLE[x.m]!.pl}</a>. {x.how} <span className="text-mute">Czas: {czas(x.sec)}.</span></li>)}</ul></Fold> : null; };

export const Methods = () => <Page title="Która metoda działa?" lead="Od najlepiej sprawdzonych do tych, które można pominąć." back="/wiecej"><Card>{METHOD_VERDICTS.map((m) => <Fold key={m.name} title={m.name} tag={<span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-sm font-semibold ${V[m.verdict].c}`}>{V[m.verdict].t}</span>}><p>{m.why}</p><p className="mt-2 text-base text-mute">{EV[m.ev].t}</p></Fold>)}<Row href="/stawy" title="Mobilizacja z ruchem (Mulligan)" sub="Osobny dział, z oceną każdej techniki" /></Card></Page>;

export const Rules = () => <Page title="Zasady" back="/wiecej">
  <h2 className="mb-2 text-xl">Przerwij od razu, gdy pojawi się</h2><Card><ul className="space-y-3 py-4">{STOP_SIGNALS.map((s) => <li key={s.t}><b className="text-stop">{s.t}.</b> {s.d}</li>)}</ul></Card>
  <h2 className="mt-6 mb-2 text-xl">Ile siły</h2><Card><ul className="space-y-3 py-4">{PRESSURE_SCALE.map((p) => <li key={p.v}><b className="num">{p.v}: {p.t}.</b> {p.d}</li>)}</ul></Card>
  <h2 className="mt-6 mb-2 text-xl">Po czym poznasz, że puściło</h2><Card><ul className="space-y-3 py-4">{RELEASE_SIGNS.map((p) => <li key={p.t}><b>{p.t}.</b> {p.d}</li>)}</ul></Card>
  <h2 className="mt-6 mb-2 text-xl">Miejsca, których nie uciskasz</h2><Card>{ZONES.map((z) => <Fold key={z.id} title={z.name}><p>{z.what}</p><p className="mt-2 text-stop">{z.harm}</p><p className="mt-2"><b>Zamiast tego:</b> {z.instead}</p></Fold>)}</Card></Page>;

export function Journal() {
  const { state, dispatch } = useApp(); const [sure, setSure] = useState(false);
  return <Page title="Dziennik" lead="Zapisany tylko na tym urządzeniu." back="/wiecej">{state.log.length === 0 ? <p>Jeszcze nic tu nie ma. Po pracy ocenisz ból i zapiszesz wynik jednym przyciskiem.</p> : <ul className="space-y-3">{state.log.map((e) => <li key={e.id} className="rounded-2xl bg-panel p-4"><div className="flex items-start gap-2"><div className="flex-1"><p className="font-bold">{e.title}</p><p className="text-base text-mute">{dateText(e.at)}{e.side && `, ${e.side === 'R' ? 'prawa' : 'lewa'} strona`}</p></div><button type="button" aria-label={`Usuń wpis: ${e.title}`} className="grid size-11 place-items-center rounded-full text-mute active:bg-raised" onClick={() => dispatch({ t: 'drop', id: e.id })}><Icon name="close" className="size-5" /></button></div>
    {e.before !== null && <p className="num mt-2 text-lg"><span className="text-mute">Ból:</span> <b>{e.before}</b> przed{e.after !== null && <>, <b>{e.after}</b> po</>}{e.next !== null && <>, <b>{e.next}</b> następnego dnia</>}</p>}{e.note && <p className="mt-2 whitespace-pre-wrap">{e.note}</p>}</li>)}</ul>}
    {state.log.length > 0 && <button type="button" className={`btn mt-6 w-full ${sure ? 'btn-stop' : 'btn-quiet'}`} onClick={() => { if (sure) dispatch({ t: 'wipe' }); setSure(!sure); }}>{sure ? 'Na pewno usuń cały dziennik' : 'Usuń cały dziennik'}</button>}</Page>;
}

/** Ćwiczenie: traf w mięsień na modelu. Odległość liczy się po skórze modelu, w centymetrach. */
export function Practice() {
  const { stage } = useStage(); const pool = useMemo(() => MUSCLES.filter((m) => !m.advanced && !m.look), []); const [n, setN] = useState(() => Math.floor(Math.random() * pool.length)), [res, setRes] = useState<{ cm: number; point: string; side: Side } | null>(null), [score, setScore] = useState({ ok: 0, all: 0 }), [help, setHelp] = useState(false); const m = pool[n % pool.length]!;
  useEffect(() => { if (!stage) return; const p = stage.point(m.points[0]!.id, 'R'); stage.set({ ...BARE, pose: m.pose }); stage.look({ at: p.s.clone().setX(0), n: p.d.clone().negate(), d: 1.7 }); setRes(null); setHelp(false); }, [stage, m]);
  useEffect(() => { if (!stage) return; stage.onPick = (x) => { if (!x || res) return; const side: Side = x.at.x <= 0 ? 'R' : 'L'; const best = m.points.map((p) => ({ point: p.id, cm: stage.point(p.id, side).s.distanceTo(x.at) * 100 })).sort((a, b) => a.cm - b.cm)[0]!; const direct = x.under.some((u) => u.id.replace(/\.[LR]$/, '') === m.id); const cm = direct ? Math.min(best.cm, 1.9) : best.cm; setRes({ ...best, cm, side }); setScore((s) => ({ ok: s.ok + (cm <= 2 ? 1 : 0), all: s.all + 1 }));
    stage.set({ window: { point: best.point, side }, marks: [{ at: x.at, r: 0.012, color: cm <= 2 ? '#0f766e' : '#c2362b', a: 1, style: 2 }], labels: [{ at: stage.point(best.point, side).s, text: m.pl, tone: 'ok' }] }); }; return () => { stage.onPick = null; }; }, [stage, m, res]);
  return <><Tools back={{ href: '/wiecej', label: 'Więcej' }} /><Sheet id={`cwicz-${n}`} foot={<button type="button" className="btn btn-main w-full" onClick={() => setN((n + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length)}>{res ? 'Następny mięsień' : 'Inny mięsień'}</button>}>
    <div className="space-y-3"><p className="text-base text-mute">{score.all ? `Trafione ${score.ok} z ${score.all}` : 'Stuknij w ciało tam, gdzie leży ten mięsień'}</p><h1 className="text-2xl">{m.pl}</h1><p className="lat">{m.lat}</p>
      {res ? <Note tone={res.cm <= 2 ? 'ok' : 'warn'} title={res.cm <= 2 ? 'Trafione' : `Obok, o ${Math.round(res.cm)} cm`}><p>{m.check}</p><button type="button" className="btn btn-quiet mt-3" onClick={() => go(`/punkt/${res.point}/${res.side}/gabinet`)}>Pokaż, jak pracować</button></Note> : help ? <Items list={m.find.map((f) => f.t)} num /> : <button type="button" className="btn btn-quiet" onClick={() => setHelp(true)}>Podpowiedz drogę palców</button>}</div></Sheet></>;
}
export const Sources = () => <Page title="Skąd to wiem" back="/wiecej"><div className="space-y-4">
  <p>Treść opiera się na przeglądach badań, wytycznych i podręcznikach palpacji. Przy każdej poradzie jest ocena, jak mocne są dowody.</p>
  <Note tone="warn" title="Ograniczenia">Apka nie bada ciała i nie stawia diagnozy. Dopasowuje odpowiedzi do opisów. Porady sprawdzono drugi raz ze źródłami, ale większość prac tylko w streszczeniu, bo pełne teksty są płatne. Nie oglądał ich fizjoterapeuta. Miejsca nacisku wyznaczono na jednym modelu, więc u Ciebie mogą leżeć trochę inaczej. Zawsze potwierdź mięsień ruchem.</Note>
  <h2 className="text-xl">Co znaczą oceny</h2><ul className="space-y-2">{(Object.keys(EV) as (keyof typeof EV)[]).map((e) => <li key={e} className="flex items-start gap-3"><Tag ev={e} /><span>{EV[e].d}</span></li>)}</ul>
  <h2 className="text-xl">Model ciała</h2><p>BodyParts3D, © The Database Center for Life Science, licencja CC BY-SA 2.1 Japan. Model został uproszczony, wygładzony i ułożony w pozycjach leżących; zmieniona wersja jest na tej samej licencji.</p><p className="text-base text-mute">Mitsuhashi N. i in. BodyParts3D: 3D structure database for anatomical concepts. Nucleic Acids Research 2009. doi 10.1093/nar/gkn613</p>
</div></Page>;
