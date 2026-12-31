import { STUDIES } from '../data/badania';
import { useEffect, useMemo, useState } from 'react';
import type { GearId, Side } from '../types';
import { MUSCLES, MUSCLE } from '../data';
import { GEAR, GEAR_FOR } from '../data/gear';
import { BELT, JOINT_RULES, JOINTS } from '../data/joints';
import { URGENT } from '../data/pilne';
import { jointClip } from '../motion/stawy';
import { METHOD_VERDICTS, PRESSURE_SCALE, RELEASE_SIGNS, STOP_SIGNALS, TECHNIQUES } from '../data/techniques';
import { ZONES } from '../data/zones';
import { BONES } from '../data/atlas';
import { search } from '../data/szukaj';
import { Found } from '../components/Found';
import { EXERCISE } from '../data/exercises';
import { amount, DAWNS } from '../engine/trening';
import { useApp, dateText, go } from '../hooks/app';
import type { BodyPose, Stage } from '../scene/stage';
import { useStage } from '../hooks/stage';
import { EMPTY as BARE } from '../scene/empty';
import { Player, type PStep } from '../components/Player';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { EV, Evidence, Fold, Icon, Items, Note, Page, Row, czas } from '../components/ui';

type V = ReturnType<Stage['point']>['s'];
const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;
const Tag = ({ ev }: { ev: keyof typeof EV }) => <span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-sm font-semibold ${EV[ev].c}`}>{EV[ev].t}</span>;

export const More = () => <Page title="Więcej">
  <Card><Row href="/kosci" title="Znajdź kość palcem" sub="Kolce, guzki i brzegi kości, z drogą palca i ruchem na sprawdzenie" /><Row href="/kosci/kregi" title="Policz kręgi" /><Row href="/cwicz/kosci" title="Sprawdź się" sub="Traf palcem w kość albo mięsień" /></Card><div className="h-5" />
  <Card><Row href="/techniki" title="Techniki" sub="Tkanki głębokie, punkty spustowe, powięź i inne, krok po kroku" /><Row href="/stawy" title="Stawy w ruchu, bez bólu" sub="Mobilizacja z ruchem, także z pasem (koncepcja Mulligana)" /><Row href="/metody" title="Która metoda działa?" sub="Rolfing, bańki, kinezjologia i inne, uczciwie" /><Row href="/sprzet" title="Sprzęt" sub="Co masz, jak tego użyć i co warto dokupić" /><Row href="/miesnie" title="Wszystkie mięśnie" /></Card>
  <div className="mt-5"><Card><Row href="/dziennik" title="Dziennik" sub="Ból przed i po, i jak było następnego dnia" /><Row href="/zasady" title="Zasady i miejsca, których nie uciskasz" /><Row href="/zrodla" title="Skąd to wiem" sub="Badania, ograniczenia i licencja modelu" /></Card></div>
</Page>;

const PARTS: { name: string; ids: string[] }[] = [
  { name: 'Głowa i szyja', ids: ['temporalis', 'masseter', 'frontalis', 'suboccipitales', 'splenius', 'semispinalis-capitis', 'scm', 'scaleni'] }, { name: 'Kark, łopatka i bark', ids: ['trapezius-gora', 'trapezius-srodek', 'trapezius-dol', 'levator-scapulae', 'rhomboidei', 'supraspinatus', 'infraspinatus', 'teres-minor', 'teres-major', 'latissimus', 'deltoideus', 'serratus-anterior', 'pectoralis-major', 'pectoralis-minor'] },
  { name: 'Ręka', ids: ['biceps-brachii', 'triceps', 'brachioradialis', 'extensor-carpi-radialis', 'extensor-digitorum', 'flexores-carpi', 'flexores-digitorum', 'pronator-teres', 'supinator', 'thenar', 'adductor-pollicis'] }, { name: 'Plecy i brzuch', ids: ['longissimus', 'iliocostalis', 'multifidus', 'quadratus-lumborum', 'rectus-abdominis', 'diaphragma'] },
  { name: 'Biodro i pośladek', ids: ['gluteus-maximus', 'gluteus-medius', 'gluteus-minimus', 'piriformis', 'tfl', 'iliacus', 'psoas'] }, { name: 'Udo', ids: ['rectus-femoris', 'vastus-lateralis', 'vastus-medialis', 'sartorius', 'adductores', 'biceps-femoris', 'semitendinosus'] }, { name: 'Podudzie i stopa', ids: [] },
];
const PART = (id: string) => { const n = PARTS.findIndex((p) => p.ids.includes(id)); return n < 0 ? PARTS.length - 1 : n; };
export const Muscles = () => { const [q, setQ] = useState(''); const list = search(q, 14); return <Page title="Mięśnie" back="/wiecej"><input className="field mb-4" aria-label="Szukaj" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nazwa, miejsce albo co boli" />{q.trim().length > 1 ? list.length ? <Found list={list} /> : <p>Nie mam nic pod tą nazwą. Spróbuj krótszego słowa.</p> : PARTS.map((p, n) => <div key={p.name}><h2 className="mt-6 mb-2 text-xl first:mt-0">{p.name}</h2><Card>{MUSCLES.filter((m) => PART(m.id) === n).map((m) => <Row key={m.id} href={`/punkt/${m.points[0]!.id}/R/miesnie`} title={m.pl} sub={m.look ? `Tylko do obejrzenia. ${m.feels}` : m.feels} />)}</Card></div>)}</Page>; };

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
  const clip = jointClip(id); const legend = <p className="flex flex-wrap gap-x-4 gap-y-1 text-base"><span className="flex items-center gap-2"><i className="size-4 rounded-full bg-[#db6b0f]" />trzymana</span><span className="flex items-center gap-2"><i className="size-4 rounded-full bg-main" />przesuwana, w stronę strzałki</span></p>;
  const steps = useMemo<PStep[]>(() => {
    const s0 = { pose: 'stoi' as const, at: j.place, d: 0.7, glide: { hold: j.hold, move: j.move, dir: j.glide, spin }, ...(clip ? { move: clip } : {}) };
    const first: PStep = { ...s0, t: pro ? 'Co robi fizjoterapeuta' : 'Zobacz całość', body: <>{pro && <Note tone="stop" title="Nie rób tego w domu">Opis jest po to, żeby było wiadomo, o co zapytać w gabinecie.</Note>}<p>{j.short}</p></> };
    const set: PStep = { ...s0, t: 'Ustawienie', view: 'kosci', body: <>{legend}<p>{j.setup}</p></> };
    const last: PStep = { ...s0, t: 'Po czym poznasz i co dalej', body: <><p>{j.done}</p><Note tone="main" title="Sprawdź">{j.retest}</Note><Note tone="stop" title="Przerwij albo nie zaczynaj, gdy"><Items list={j.stop} /></Note><Evidence ev={j.ev} note={j.evNote} /></> };
    return [first, set, ...j.steps.map((t, i): PStep => ({ ...s0, t: `Ruch ${i + 1} z ${j.steps.length}`, view: i === 1 ? 'kosci' : 'skora', body: <><p>{t}</p>{i === 1 && legend}{i === j.steps.length - 1 && <><p><b>Ruch osoby.</b> {j.motion}</p><Note tone="main" title="Ile">{j.dose}</Note></>}</> })), last];
  }, [j, clip]); // eslint-disable-line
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

export const Urgent = () => <Page title="Kiedy 112, kiedy lekarz" lead="Gdy pasuje choć jedno, masaż poczeka." back="/">
  <a className="btn btn-stop mb-5 min-h-14 w-full text-lg" href="tel:112">Zadzwoń pod 112</a>
  <div className="space-y-4">{URGENT.map((u) => <Note key={u.when} tone={u.tone} title={u.when}><p className="mb-2">{u.act}</p><ul className="space-y-2">{u.list.map((x) => <li key={x.t}><b>{x.t}</b>{x.d && <span>: {x.d}</span>}</li>)}</ul></Note>)}</div></Page>;
export const Rules = () => <Page title="Zasady" back="/wiecej">
  <h2 className="mb-2 text-xl">Przerwij od razu, gdy pojawi się</h2><Card><ul className="space-y-3 py-4">{STOP_SIGNALS.map((s) => <li key={s.t}><b className="text-stop">{s.t}.</b> {s.d}</li>)}</ul></Card>
  <h2 className="mt-6 mb-2 text-xl">Ile siły</h2><Card><ul className="space-y-3 py-4">{PRESSURE_SCALE.map((p) => <li key={p.v}><b className="num">{p.v}: {p.t}.</b> {p.d}</li>)}</ul></Card>
  <h2 className="mt-6 mb-2 text-xl">Po czym poznasz, że puściło</h2><Card><ul className="space-y-3 py-4">{RELEASE_SIGNS.map((p) => <li key={p.t}><b>{p.t}.</b> {p.d}</li>)}</ul></Card>
  <h2 className="mt-6 mb-2 text-xl">Miejsca, których nie uciskasz</h2><Card>{ZONES.map((z) => <Fold key={z.id} title={z.name}><p>{z.what}</p><p className="mt-2 text-stop">{z.harm}</p><p className="mt-2"><b>Zamiast tego:</b> {z.instead}</p></Fold>)}</Card></Page>;

export function Journal() {
  const { state, dispatch } = useApp(); const [sure, setSure] = useState(false);
  return <Page title="Dziennik" lead="Zapisany tylko na tym urządzeniu." back="/wiecej">{state.log.length === 0 ? (state.done.length ? null : <p>Jeszcze nic tu nie ma. Po pracy ocenisz ból i zapiszesz wynik jednym przyciskiem.</p>) : <ul className="space-y-3">{state.log.map((e) => <li key={e.id} className="rounded-2xl bg-panel p-4"><div className="flex items-start gap-2"><div className="flex-1"><p className="font-bold">{e.title}</p><p className="text-base text-mute">{dateText(e.at)}{e.side && `, ${e.side === 'R' ? 'prawa' : 'lewa'} strona`}</p></div><button type="button" aria-label={`Usuń wpis: ${e.title}`} className="grid size-11 place-items-center rounded-full text-mute active:bg-raised" onClick={() => dispatch({ t: 'drop', id: e.id })}><Icon name="close" className="size-5" /></button></div>
    {e.before !== null && <p className="num mt-2 text-lg"><span className="text-mute">Ból:</span> <b>{e.before}</b> przed{e.after !== null && <>, <b>{e.after}</b> po</>}{e.next !== null && <>, <b>{e.next}</b> następnego dnia</>}</p>}{e.note && <p className="mt-2 whitespace-pre-wrap">{e.note}</p>}</li>)}</ul>}
    {state.done.length > 0 && <><h2 className="mt-7 mb-2 text-xl">Ćwiczenia</h2><Card>{state.done.slice(0, 60).map((d) => <div key={d.id} className="flex items-center gap-2 border-b border-line py-2.5 last:border-b-0"><a href={`#/cwiczenia/${d.ex}`} className="min-w-0 flex-1"><b className="block">{EXERCISE[d.ex]!.name}</b><span className="text-base text-mute">{dateText(d.at)}. {amount(EXERCISE[d.ex]!, d)}, ból {d.pain}/10{d.next ? `, rano ${DAWNS.find((x) => x.id === d.next)!.name.toLowerCase()}` : ''}</span></a><button type="button" aria-label={`Usuń: ${EXERCISE[d.ex]!.name}`} className="grid size-11 place-items-center rounded-full text-mute active:bg-raised" onClick={() => dispatch({ t: 'undone', id: d.id })}><Icon name="close" className="size-5" /></button></div>)}</Card></>}
    {(state.log.length > 0 || state.done.length > 0) && <button type="button" className={`btn mt-6 w-full ${sure ? 'btn-stop' : 'btn-quiet'}`} onClick={() => { if (sure) dispatch({ t: 'wipe' }); setSure(!sure); }}>{sure ? 'Na pewno usuń cały dziennik' : 'Usuń cały dziennik'}</button>}</Page>;
}

/** Zdanie o tym, dokąd przesunąć palec: w układzie leżącej lub stojącej osoby, bez „lewo/prawo”. */
function wayTo(from: { x: number; y: number; z: number }, to: { x: number; y: number; z: number }): string {
  const up = (to.y - from.y) * 100, side = (Math.abs(to.x) - Math.abs(from.x)) * 100; const w: string[] = []; if (Math.abs(up) > 1.2) w.push(up > 0 ? 'w stronę głowy' : 'w stronę stóp'); if (Math.abs(side) > 1.2) w.push(side > 0 ? 'na zewnątrz' : 'do środka ciała'); return w.length ? w.join(' i ') : 'odrobinę obok';
}
interface Ask { id: string; name: string; sub: string; pose: BodyPose; at: (st: Stage, s: Side) => { point: string; at: V; q: V }[]; hint: string[]; sure: string; href: (point: string, s: Side) => string; hrefText: string; part: ((s: Side) => string) | null }
const ASKS: Record<'miesnie' | 'kosci', Ask[]> = {
  miesnie: MUSCLES.filter((m) => !m.advanced && !m.look).map((m) => ({ id: m.id, name: m.pl, sub: m.lat, pose: m.pose, at: (st, s) => m.points.map((p) => { const x = st.point(p.id, s); return { point: p.id, at: x.s, q: x.q }; }), hint: m.find.map((f) => f.t), sure: m.check, href: (p, s) => `/punkt/${p}/${s}/gabinet`, hrefText: 'Pokaż, jak pracować', part: (s) => `${m.id}.${s}` })),
  kosci: BONES.filter((b) => !['ogonowa', 'lonowa'].includes(b.id)).map((b) => ({ id: b.id, name: b.name, sub: b.pro ? `${b.pro}, ${b.lat}` : b.lat, pose: b.pose, at: (st, s) => { const x = st.boneAt(b.id, s); return [{ point: b.id, at: x.at, q: x.q }]; }, hint: b.find, sure: b.move?.[1] ?? b.feel, href: (p) => `/kosci/${p}`, hrefText: 'Pokaż drogę palca', part: null })),
};
/** Ćwiczenie: traf w mięsień albo kość na modelu. Odległość liczy się po skórze modelu, w centymetrach. */
export function Practice({ what }: { what: 'miesnie' | 'kosci' }) {
  const { stage } = useStage(); const pool = ASKS[what]; const [n, setN] = useState(() => Math.floor(Math.random() * pool.length)), [res, setRes] = useState<{ cm: number; point: string; side: Side; way: string; on: boolean } | null>(null), [score, setScore] = useState({ ok: 0, all: 0 }), [help, setHelp] = useState(false); const m = pool[n % pool.length]!; const tol = what === 'kosci' ? 1.6 : 2;
  useEffect(() => { if (!stage) return; const p = m.at(stage, 'R')[0]!, d = p.q.clone().sub(p.at).normalize(); stage.set({ ...BARE, pose: m.pose }); stage.look({ at: p.at.clone().setX(0), n: d.negate(), d: 1.7 }); setRes(null); setHelp(false); }, [stage, m]);
  useEffect(() => { if (!stage) return; stage.onPick = (x) => { if (!x || res) return; const side: Side = x.at.x <= 0 ? 'R' : 'L'; const best = m.at(stage, side).map((p) => ({ ...p, cm: p.at.distanceTo(x.at) * 100 })).sort((a, b) => a.cm - b.cm)[0]!; const on = !!m.part && x.under.some((u) => u.id.replace(/\.[LR]$/, '') === m.id); const ok = on || best.cm <= tol; setRes({ cm: best.cm, point: best.point, side, on, way: wayTo(x.at, best.at) }); setScore((s) => ({ ok: s.ok + +ok, all: s.all + 1 }));
    const part = m.part?.(side); stage.set({ layer: part ? stage.layerOf(part) : 4, glow: part ? [part] : [], bones: part ? [] : [stage.boneAt(m.id, side).part].filter((b): b is string => !!b), only: !!part, marks: [], pins: [{ at: x.at, q: x.at, color: ok ? '#0f766e' : '#c2362b' }, { at: best.at, q: best.q, color: '#0f766e' }], labels: [{ at: x.at, text: 'Twój palec', tone: ok ? 'ok' : 'stop' }, ...(best.cm > 1 ? [{ at: best.at, text: what === 'kosci' ? m.name : 'Miejsce pracy', tone: 'ok' as const }] : [])] }); stage.look({ at: best.at.clone().lerp(x.at, best.cm < 12 ? 0.5 : 0), n: best.at.clone().sub(best.q).normalize(), d: best.cm < 12 ? 0.85 : 1 }); }; return () => { stage.onPick = null; }; }, [stage, m, res]); // eslint-disable-line
  const ok = !!res && (res.on || res.cm <= tol), next = () => setN((n + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length);
  return <><Tools back={what === 'kosci' ? { href: '/kosci', label: 'Kości' } : { href: '/wiecej', label: 'Więcej' }} /><Sheet id={`cwicz-${what}-${n}-${res ? 1 : 0}`} size="mid" foot={<button type="button" className="btn btn-main w-full" onClick={next}>{res ? 'Następne' : 'Inne pytanie'}</button>}>
    <div className="space-y-3"><div className="flex gap-2" role="radiogroup" aria-label="Czego szukasz">{([['kosci', 'Kości'], ['miesnie', 'Mięśnie']] as const).map(([id, name]) => <button key={id} type="button" role="radio" aria-checked={what === id} className="chip flex-1 justify-center" onClick={() => go(id === 'kosci' ? '/cwicz/kosci' : '/cwicz')}>{name}</button>)}</div>
      <p className="text-base text-mute">{score.all ? `Trafione ${score.ok} z ${score.all}` : 'Obróć ciało i stuknij tam, gdzie to leży'}</p><h1 className="text-2xl">{m.name}</h1><p className="lat">{m.sub}</p>
      {res ? <Note tone={ok ? 'ok' : 'warn'} title={ok ? (res.on && res.cm > tol ? 'Trafione w ten mięsień' : 'Trafione') : res.cm < 5 ? `Blisko: jeszcze ${Math.max(1, Math.round(res.cm))} cm` : `Jeszcze nie tu: ${res.cm < 25 ? `${Math.round(res.cm)} cm obok` : 'to w innej części ciała'}`}>{(!ok || res.cm > tol) && <p className="mb-2">{ok ? 'Najlepsze miejsce do pracy leży' : 'Przesuń palec'} {res.way}{ok && `, ${Math.round(res.cm)} cm dalej`}.</p>}<p>{m.sure}</p><button type="button" className="btn btn-quiet mt-3" onClick={() => go(m.href(res.point, res.side))}>{m.hrefText}</button></Note> : help ? <Items list={m.hint} num /> : <button type="button" className="btn btn-quiet" onClick={() => setHelp(true)}>Podpowiedz drogę palców</button>}</div></Sheet></>;
}
export const Sources = () => <Page title="Skąd to wiem" back="/wiecej"><div className="space-y-4">
  <p>Treść opiera się na przeglądach badań, wytycznych i podręcznikach palpacji. Przy każdej poradzie jest ocena, jak mocne są dowody.</p>
  <Note tone="warn" title="Ograniczenia">Apka nie bada ciała i nie stawia diagnozy. Dopasowuje odpowiedzi do opisów. Porady sprawdzono drugi raz ze źródłami, ale większość prac tylko w streszczeniu, bo pełne teksty są płatne. Nie oglądał ich fizjoterapeuta. Miejsca nacisku wyznaczono na jednym modelu, więc u Ciebie mogą leżeć trochę inaczej. Zawsze potwierdź mięsień ruchem.</Note>
  <h2 className="text-xl">Co znaczą oceny</h2><ul className="space-y-2">{(Object.keys(EV) as (keyof typeof EV)[]).map((e) => <li key={e} className="flex items-start gap-3"><Tag ev={e} /><span>{EV[e].d}</span></li>)}</ul>
  <h2 className="text-xl">Badania, które najmocniej wpłynęły na apkę</h2><ul className="space-y-3">{STUDIES.map((s) => <li key={s.topic} className="rounded-2xl bg-panel p-4"><h3 className="font-semibold">{s.topic}</h3><p>{s.found}</p><p className="mt-1 text-main">{s.so}</p><a className="mt-1 inline-flex min-h-11 items-center text-base underline" href={s.href} target="_blank" rel="noreferrer">{s.who}: streszczenie po angielsku</a></li>)}</ul>
  <h2 className="text-xl">Model ciała</h2><p>BodyParts3D, © The Database Center for Life Science, licencja CC BY-SA 2.1 Japan. Model został uproszczony, wygładzony i ułożony w pozycjach leżących; zmieniona wersja jest na tej samej licencji.</p><p className="text-base text-mute">Mitsuhashi N. i in. BodyParts3D: 3D structure database for anatomical concepts. Nucleic Acids Research 2009. doi 10.1093/nar/gkn613</p>
</div></Page>;
