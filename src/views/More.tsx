import { AskList, TEAR_ASK } from '../components/Clot';
import { legJoint } from '../engine/noga';
import { GEAR_SHOWN } from '../motion/sprzet';
import { STUDIES } from '../data/badania';
import { useMemo, useState } from 'react';
import type { GearId, Side } from '../types';
import { MUSCLES, MUSCLE } from '../data';
import { GearIcon } from '../components/GearIcon';
import { GEAR, GEAR_FOR, LYDKA } from '../data/gear';
import { first as firstOf } from '../data/zdania';
import { BELT, JOINT_RULES, JOINTS } from '../data/joints';
import { URGENT } from '../data/pilne';
import { jointClip, jointShot } from '../motion/stawy';
import { Peek } from '../components/Figure';
import { METHOD_VERDICTS, PRESSURE_SCALE, RELEASE_SIGNS, STOP_SIGNALS, TECHNIQUES } from '../data/techniques';
import { ZONES } from '../data/zones';
import { PART, PARTS } from '../data/grupy';
import { search } from '../data/szukaj';
import { Found } from '../components/Found';
import { EXERCISE } from '../data/exercises';
import { amount, DAWNS } from '../engine/trening';
import { useApp, dateText } from '../hooks/app';
import { BEFORE, notNow } from '../engine/przeciw';
import { Player, type PStep } from '../components/Player';
import { EV, Evidence, Fold, Icon, Items, Note, Page, Row, czas } from '../components/ui';

const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;
const Tag = ({ ev }: { ev: keyof typeof EV }) => <span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-sm font-semibold ${EV[ev].c}`}>{EV[ev].t}</span>;

const Head = ({ children }: { children: React.ReactNode }) => <h2 className="mt-6 mb-2 text-xl">{children}</h2>;
export const More = () => { const { state, dispatch } = useApp(); return <Page title="Więcej">
  <Card><Row href="/pilne" title="Kiedy 112, kiedy lekarz" sub="Objawy, przy których się nie masuje" /><Row href="/zasady" title="Zasady i miejsca, których nie uciskasz" /></Card>
  <Head>Twoje</Head><Card><Row href="/dziennik" title="Dziennik" sub="Ból przed i po, i jak było następnego dnia" /><Row href="/sprzet" title="Sprzęt" sub="Co masz, jak tego użyć i co warto dokupić" /></Card>
  <button type="button" role="switch" aria-checked={state.big} onClick={() => dispatch({ t: 'big' })} className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl bg-panel px-4 text-left"><span className="flex-1 font-semibold">Większe litery</span><span className={`flex h-8 w-14 shrink-0 items-center rounded-full p-1 ${state.big ? 'justify-end bg-main' : 'justify-start bg-mute'}`}><span className="size-6 rounded-full bg-white" /></span></button>
  <button type="button" role="switch" aria-checked={state.voice} onClick={() => dispatch({ t: 'voice' })} className="mt-3 flex min-h-14 py-2 w-full items-center gap-3 rounded-2xl bg-panel px-4 text-left"><span className="flex-1 font-semibold">Głos lektora<span className="block text-base font-normal text-mute">{state.voice ? 'Czyta kroki na głos. To głos Twojego telefonu.' : 'Wyłączony. O zmianie kroku mówi krótki sygnał.'}</span></span><span className={`flex h-8 w-14 shrink-0 items-center rounded-full p-1 ${state.voice ? 'justify-end bg-main' : 'justify-start bg-mute'}`}><span className="size-6 rounded-full bg-white" /></span></button>
  <Head>Jak pracować</Head><Card><Row href="/specjalne" title="Techniki specjalne" sub="Napnij i puść, ułóż i poczekaj, noże i bańki, krok po kroku we dwoje" /><Row href="/techniki" title="Techniki" sub="Tkanki głębokie, punkty spustowe, powięź i inne, krok po kroku" /><Row href="/stawy" title="Stawy w ruchu, bez bólu" sub="Mobilizacja z ruchem, także z pasem (koncepcja Mulligana)" /><Row href="/metody" title="Która metoda działa?" sub="Rolfing, bańki, kinezjologia i inne, uczciwie" /></Card>
  <Head>Dla uczących się</Head><Card><Row href="/kosci" title="Znajdź kość palcem" sub="Kolce, guzki i brzegi kości, z drogą palca i ruchem na sprawdzenie" /><Row href="/kosci/kregi" title="Policz kręgi" /><Row href="/nauka" title="Na zajęcia" sub="Przyczepy, nerw i czynność mięśni, kości w kolorze na modelu" /><Row href="/testy" title="Testy" sub="Od głowy do stóp, w ruchu, z nazwą podręcznikową" /><Row href="/miesnie" title="Wszystkie mięśnie" /><Row href="/cwicz/kosci" title="Sprawdź się" sub="Seria pytań z kości i mięśni, także po łacinie" /></Card>
  <div className="mt-5"><Card><Row href="/zrodla" title="Skąd to wiem" sub="Badania, ograniczenia i licencja modelu" /></Card></div>
</Page>; };

export const Muscles = () => { const [q, setQ] = useState(''); const list = search(q, 14); return <Page title="Mięśnie" back="/wiecej"><input className="field mb-4" aria-label="Szukaj" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nazwa, miejsce albo co boli" />{q.trim().length > 1 ? list.length ? <Found list={list} /> : <p>Nie mam nic pod tą nazwą. Spróbuj krótszego słowa.</p> : PARTS.map((p, n) => <div key={p.name}><h2 className="mt-6 mb-2 text-xl first:mt-0">{p.name}</h2><Card>{MUSCLES.filter((m) => PART(m.id) === n).map((m) => <Row key={m.id} href={`/punkt/${m.points[0]!.id}/R/miesnie`} title={m.pl} lat={m.lat} sub={m.look ? `Tylko do obejrzenia. ${m.feels}` : m.feels} />)}</Card></div>)}</Page>; };

export const Techniques = () => <Page title="Techniki" back="/wiecej"><Card>{TECHNIQUES.map((t) => <Row key={t.id} href={`/techniki/${t.id}`} title={t.name} sub={t.short} tag={<Tag ev={t.ev} />} />)}</Card></Page>;
export function TechniqueGuide({ id }: { id: string }) {
  const t = TECHNIQUES.find((x) => x.id === id)!; const [side, setSide] = useState<Side>('R');
  const steps = useMemo<PStep[]>(() => [{ t: t.name, pose: t.demo.pose, at: t.demo.point, d: t.demo.cross ? 1.1 : 0.8, hands: { grip: t.demo.grip, motion: t.demo.motion, cross: t.demo.cross }, body: <>{t.aka && <p className="text-mute">{t.aka}</p>}<p>{t.short}</p><p><b>Kiedy.</b> {t.use}</p><Items list={t.steps} num /><Note tone="main" title="Ile">{t.dose}</Note><p><b>Po czym poznasz, że działa.</b> {t.done}</p><Note tone="stop" title="Przerwij, gdy">{t.stop}</Note>{t.myth && <Fold title="Mit"><p>{t.myth}</p></Fold>}<Evidence ev={t.ev} note={t.evNote} /></> }], [t]);
  return <Player id={`tech-${id}`} title="Technika" steps={steps} back={{ href: '/techniki', label: 'Techniki' }} side={side} onSide={setSide} />;
}

const WHO = { sam: 'Robisz bez pomocy', para: 'We dwoje', fizjo: 'Tylko u fizjoterapeuty' };
export const Joints = () => <Page title="Stawy w ruchu, bez bólu" lead="Ktoś delikatnie przesuwa jedną kość względem drugiej, a Ty w tym czasie wykonujesz ruch, który bolał. Tę metodę opisał Brian Mulligan." back="/wiecej">
  <Note tone="warn">Ulga bywa natychmiastowa, ale zwykle krótka. Trwałą zmianę dają ćwiczenia i mądrzejszy trening.</Note>
  <p className="mt-4 rounded-2xl bg-main/8 p-4 text-lg font-semibold text-main">Zero bólu i ulga od razu. Boli albo nic się nie zmienia? Popraw ustawienie, a po 3–4 próbach odpuść.</p>
  {(['para', 'sam', 'fizjo'] as const).map((w) => { const l = JOINTS.filter((j) => j.who === w); return l.length > 0 && <section key={w}><h2 className="mt-6 mb-2 text-xl">{WHO[w]}</h2><Card>{l.map((j) => <a key={j.id} href={`#/stawy/${j.id}`} className="flex min-h-14 items-center gap-3 border-b border-line py-3 last:border-b-0 active:bg-raised"><Peek get={() => jointClip(j.id)} className="size-20 shrink-0" /><span className="min-w-0 flex-1"><b className="block">{j.name}</b><span className="mt-0.5 block text-base text-mute">{j.belt ? 'Z pasem. ' : ''}{j.short.split('. ')[0]!.replace(/\.$/, '')}.</span></span><Icon name="next" className="size-5 shrink-0 text-mute" /></a>)}</Card></section>; })}
  <h2 className="mt-6 mb-2 text-xl">Zasady</h2><Card>{JOINT_RULES.map((r) => <Fold key={r.t} title={r.t}><p>{r.d}</p></Fold>)}</Card></Page>;
export function JointGuide({ id, from }: { id: string; from?: string | undefined }) {
  const j = JOINTS.find((x) => x.id === id)!; const [side, setSide] = useState<Side>('R'); const spin = j.id.includes('obrot'), pro = j.who === 'fizjo';
  const { dispatch } = useApp(); const [bad, setBad] = useState<boolean | null>(null); const clip = jointClip(id); const legend = <p className="flex flex-wrap gap-x-4 gap-y-1 text-base"><span className="flex items-center gap-2"><i className="size-4 rounded-full bg-[#db6b0f]" />trzymana</span><span className="flex items-center gap-2"><i className="size-4 rounded-full bg-main" />przesuwana, w stronę strzałki</span></p>;
  const steps = useMemo<PStep[]>(() => {
    const s0 = { pose: 'stoi' as const, at: j.place, d: 0.7, glide: { hold: j.hold, move: j.move, dir: j.glide, spin }, ...(clip ? { move: clip } : {}) };
    const no = notNow(j.stop), leg = legJoint(j.id); const gate: PStep[] = pro ? [] : [{ ...s0, t: 'Zanim zaczniesz', gate: true, d: 1.1, block: bad !== false, ...(bad === null ? { pass: { label: 'Nic z tego', on: () => setBad(false) } } : {}), body: bad ? <><Note tone="stop" title="Ta technika nie jest dla Ciebie">Pokaż to miejsce lekarzowi lub fizjoterapeucie, zanim ktoś będzie przesuwał ten staw.</Note><button type="button" className="btn btn-quiet w-full" onClick={() => setBad(null)}>To była pomyłka w odpowiedziach</button></> : <>{bad === false ? <p className="flex items-center gap-2 font-semibold text-main"><Icon name="check" className="size-5" />Nic się nie zgadza. Możesz iść dalej.</p> : <p className="font-semibold">Stuknij, jeśli coś się zgadza:</p>}<AskList rows={[...(leg ? [{ t: 'Łydka albo cała noga jest spuchnięta, ciepła lub zaczerwieniona', on: () => dispatch({ t: 'clot', at: new Date().toISOString() }) }, { t: TEAR_ASK, on: () => setBad(true) }] : []), ...no.map((t) => ({ t, on: () => setBad(true) }))]} /></> }];
    const whole = clip?.views?.[1] ? { move: { ...clip, view: clip.views[1].view, views: [clip.views[1], clip.views[0]!] } } : {};
    const first: PStep = { ...s0, ...whole, t: pro ? 'Co robi fizjoterapeuta' : 'Zobacz całość', body: <>{pro && <Note tone="stop" title="Nie rób tego w domu">Opis jest po to, żeby było wiadomo, o co zapytać w gabinecie.</Note>}<p>{j.short}</p></> };
    const set: PStep = { ...s0, t: 'Ustawienie', view: 'kosci', body: <>{legend}<p>{j.setup}</p></> };
    const last: PStep = { ...s0, t: 'Po czym poznasz i co dalej', body: <><p>{j.done}</p><Note tone="main" title="Sprawdź">{j.retest}</Note><Note tone="stop" title="Przerwij, gdy"><Items list={j.stop.filter((x) => !BEFORE(x))} /></Note><Evidence ev={j.ev} note={j.evNote} /></> };
    return [...gate, first, set, ...j.steps.map((t, i): PStep => ({ ...s0, ...(jointShot(id, i) ? { move: jointShot(id, i)! } : {}), t: `Ruch ${i + 1} z ${j.steps.length}`, view: 'skora', body: <><p>{t}</p>{i === j.steps.length - 1 && <><p><b>Ruch osoby.</b> {j.motion}</p><Note tone="main" title="Ile">{j.dose}</Note></>}</> })), last];
  }, [j, clip, bad]); // eslint-disable-line
  return <Player id={`staw-${id}`} title={`${j.name} (${WHO[j.who].toLowerCase()})`} steps={steps} back={from === 'boli' ? { href: '/boli/wynik', label: 'Plan' } : { href: '/stawy', label: 'Stawy' }} side={side} onSide={setSide} />;
}

const V = { kup: { t: 'Warto kupić', c: 'border-ok text-ok' }, opcja: { t: 'Dodatek', c: 'border-main text-main' }, odpusc: { t: 'Odpuść', c: 'border-stop text-stop' }, warto: { t: 'Warto', c: 'border-ok text-ok' }, mozna: { t: 'Można', c: 'border-main text-main' } };
export function Gear() {
  const { state, dispatch } = useApp(); const all = [...GEAR.filter((g) => g.id !== 'pas'), BELT]; const has = (id: GearId) => state.gear.includes(id);
  const card = (g: (typeof all)[number]) => <div key={g.id} className="flex items-start gap-3 border-b border-line last:border-b-0"><span className="mt-1.5"><GearIcon id={g.id} /></span><div className="min-w-0 flex-1"><Fold title={g.name}><div className="space-y-3">
    {GEAR_SHOWN.includes(g.id) && <a className="btn btn-main w-full" href={`#/sprzet/${g.id}`}><Icon name="play" className="size-5" />Zobacz w ruchu</a>}
    {!has(g.id) && g.verdict !== 'odpusc' && <Note tone="main" title="Kup"><p>{g.buy[0]}</p>{g.price && <p className="mt-1">{g.price.replace(/ \([^)]*\)/, '')} <span className="text-base text-mute">Ceny z grudnia 2026.</span></p>}</Note>}
    <p>{g.short} {firstOf(g.why)[0]}</p><p><b>Ile.</b> {firstOf(g.dose)[0]}</p><p><b>Gdzie nie.</b> {g.brief[0]}</p><p><b>Kiedy przerwać.</b> {g.brief[1]}</p>{g.stop.includes(LYDKA) && <Note tone="stop">{LYDKA}</Note>}
    <div><Fold title="Do czego i jak używać"><Items list={g.good} /><p className="mt-3 mb-1 font-semibold">Krok po kroku</p><Items list={g.steps} num /></Fold><Fold title="Komu nie wolno i reszta ostrzeżeń"><Items list={g.stop} /></Fold><Fold title="Więcej o wyborze i dawce">{g.aka && <p className="text-base text-mute">{g.aka}</p>}<p className="mt-2">{g.why}</p><p className="mt-2">{g.dose}{g.settings && ` ${g.settings}`}</p><p className="mt-2">{g.done}</p>{!has(g.id) && g.verdict !== 'odpusc' && g.buy.length > 1 && <div className="mt-3"><p className="mb-1 font-semibold">Przy zakupie</p><Items list={g.buy.slice(1)} /></div>}</Fold></div>
    <MuscleUses id={g.id} /><Evidence ev={g.ev} note={g.evNote} /></div></Fold></div>
    <button type="button" role="checkbox" aria-checked={has(g.id)} aria-label={`Mam: ${OWN[g.id] ?? g.name}`} className="chip mt-1.5 shrink-0" onClick={() => dispatch({ t: 'gear', id: g.id })}>{has(g.id) && <Icon name="check" className="size-4" />}Mam</button></div>;
  return <Page title="Sprzęt" lead="Zaznacz „Mam” przy tym, co leży w domu. Przy każdym mięśniu pokażę wtedy, jak tego użyć." back="/wiecej">
    {state.gear.length > 0 && <><h2 className="mb-2 text-xl">Masz</h2><Card>{all.filter((g) => has(g.id)).map(card)}</Card></>}
    {(['kup', 'opcja', 'odpusc'] as const).map((v) => { const l = all.filter((g) => g.verdict === v && !has(g.id)); return l.length > 0 && <div key={v}><h2 className="mt-6 mb-2 text-xl">{{ kup: 'Warto kupić', opcja: 'Miły dodatek', odpusc: 'Szkoda pieniędzy' }[v]}</h2><Card>{l.map(card)}</Card></div>; })}</Page>;
}
/** Krótkie nazwy do zaznaczenia jednym stuknięciem. */
const OWN: Partial<Record<GearId, string>> = { walek: 'Wałek', pilka: 'Piłka', olejek: 'Oliwka', klin: 'Wałek pod kolana, mata', cieplo: 'Ciepły okład', pistolet: 'Pistolet', hak: 'Hak', tasma: 'Taśma', kompresja: 'Skarpety uciskowe', orbita: 'Masażer', tens: 'TENS', zimno: 'Zimny okład', banki: 'Bańki', mata: 'Mata z kolcami', noze: 'Gua sha', pas: 'Pas do stawów' };
const MuscleUses = ({ id }: { id: GearId }) => { const on = Object.entries(GEAR_FOR).flatMap(([m, u]) => u.filter((x) => x.gear === id).map((x) => ({ m, ...x }))).filter((x) => MUSCLE[x.m] && !MUSCLE[x.m]!.look); return on.length > 0 ? <Fold title={`Na których mięśniach (${on.length})`}><ul className="space-y-3">{on.map((x) => <li key={x.m}><a className="font-semibold text-main underline" href={`#/punkt/${MUSCLE[x.m]!.points[0]!.id}/R/miesnie`}>{MUSCLE[x.m]!.pl}</a>. {x.how} <span className="text-mute">Czas: {czas(x.sec)}.</span></li>)}</ul></Fold> : null; };

export const Methods = () => <Page title="Która metoda działa?" lead="Od najlepiej sprawdzonych do tych, które można pominąć." back="/wiecej"><Card>{METHOD_VERDICTS.map((m) => <Fold key={m.name} title={m.name} tag={<span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-sm font-semibold ${V[m.verdict].c}`}>{V[m.verdict].t}</span>}><p>{m.why}</p><p className="mt-2 text-base text-mute">{EV[m.ev].t}</p></Fold>)}<Row href="/stawy" title="Mobilizacja z ruchem (Mulligan)" sub="Osobny dział, z oceną każdej techniki" /></Card></Page>;

export const Urgent = () => <Page title="Kiedy 112, kiedy lekarz" lead="Gdy pasuje choć jedno, masaż poczeka." back="/">
  <a className="btn btn-stop mb-5 min-h-14 w-full text-lg" href="tel:112">Zadzwoń pod 112</a>
  <div className="space-y-4">{URGENT.map((u) => <Note key={u.when} tone={u.tone} title={u.when}><p className="mb-2">{u.act}</p><ul className="space-y-2">{u.list.map((x) => <li key={x.t}><b>{x.t}</b>{x.d && <span>: {x.d}</span>}</li>)}</ul></Note>)}</div></Page>;
export const Rules = () => <Page title="Zasady" back="/wiecej">
  <h2 className="mb-2 text-xl">Przerwij od razu, gdy pojawi się</h2><Card><ul className="space-y-3 py-4">{STOP_SIGNALS.map((s) => <li key={s.t}><b className="text-stop">{s.t}.</b> {s.d}</li>)}</ul></Card>
  <h2 className="mt-6 mb-2 text-xl">Ile siły</h2><Card><ul className="space-y-3 py-4">{PRESSURE_SCALE.map((p) => <li key={p.v}><b className="num">{p.v}: {p.t}.</b> {p.d}</li>)}</ul></Card>
  <h2 className="mt-6 mb-2 text-xl">Po czym poznasz, że wystarczy</h2><Card><ul className="space-y-3 py-4">{RELEASE_SIGNS.map((p) => <li key={p.t}><b>{p.t}.</b> {p.d}</li>)}</ul></Card>
  <h2 className="mt-6 mb-2 text-xl">Miejsca, których nie uciskasz</h2><Card>{ZONES.map((z) => <Fold key={z.id} title={z.name}><p>{z.what}</p><p className="mt-2 text-stop">{z.harm}</p><p className="mt-2"><b>Zamiast tego:</b> {z.instead}</p></Fold>)}</Card></Page>;

export function Journal() {
  const { state, dispatch } = useApp(); const [sure, setSure] = useState(false);
  return <Page title="Dziennik" lead="Zapisany tylko na tym urządzeniu." back="/wiecej">{state.log.length === 0 ? (state.done.length ? null : <p>Jeszcze nic tu nie ma. Po pracy ocenisz ból i zapiszesz wynik jednym przyciskiem.</p>) : <ul className="space-y-3">{state.log.map((e) => <li key={e.id} className="rounded-2xl bg-panel p-4"><div className="flex items-start gap-2"><div className="flex-1"><p className="font-bold">{e.title}</p><p className="text-base text-mute">{dateText(e.at)}{e.side && `, ${e.side === 'R' ? 'prawa' : 'lewa'} strona`}</p></div><button type="button" aria-label={`Usuń wpis: ${e.title}`} className="grid size-11 place-items-center rounded-full text-mute active:bg-raised" onClick={() => dispatch({ t: 'drop', id: e.id })}><Icon name="close" className="size-5" /></button></div>
    {e.before !== null && <p className="num mt-2 text-lg"><span className="text-mute">Ból:</span> <b>{e.before}</b> przed{e.after !== null && <>, <b>{e.after}</b> po</>}{e.next !== null && <>, <b>{e.next}</b> następnego dnia</>}</p>}{e.note && <p className="mt-2 whitespace-pre-wrap">{e.note}</p>}</li>)}</ul>}
    {state.done.length > 0 && <><h2 className="mt-7 mb-2 text-xl">Ćwiczenia</h2><Card>{state.done.slice(0, 60).map((d) => <div key={d.id} className="flex items-center gap-2 border-b border-line py-2.5 last:border-b-0"><a href={`#/cwiczenia/${d.ex}`} className="min-w-0 flex-1"><b className="block">{EXERCISE[d.ex]!.name}</b><span className="text-base text-mute">{dateText(d.at)}. {amount(EXERCISE[d.ex]!, d)}, ból {d.pain}/10{d.next ? `, rano ${DAWNS.find((x) => x.id === d.next)!.name.toLowerCase()}` : ''}</span></a><button type="button" aria-label={`Usuń: ${EXERCISE[d.ex]!.name}`} className="grid size-11 place-items-center rounded-full text-mute active:bg-raised" onClick={() => dispatch({ t: 'undone', id: d.id })}><Icon name="close" className="size-5" /></button></div>)}</Card></>}
    {(state.log.length > 0 || state.done.length > 0) && <button type="button" className={`btn mt-6 w-full ${sure ? 'btn-stop' : 'btn-quiet'}`} onClick={() => { if (sure) dispatch({ t: 'wipe' }); setSure(!sure); }}>{sure ? 'Na pewno usuń cały dziennik' : 'Usuń cały dziennik'}</button>}</Page>;
}

export const Sources = () => <Page title="Skąd to wiem" back="/wiecej"><div className="space-y-4">
  <p>Treść opiera się na przeglądach badań, wytycznych i podręcznikach palpacji. Przy każdej poradzie jest ocena, jak mocne są dowody.</p>
  <Note tone="warn" title="Ograniczenia">Apka nie bada ciała i nie stawia diagnozy. Dopasowuje odpowiedzi do opisów. Porady sprawdzono drugi raz ze źródłami, ale większość prac tylko w streszczeniu, bo pełne teksty są płatne. Dokumenty o bezpieczeństwie szyi i kręgosłupa przeczytano w całości. Nie oglądał ich fizjoterapeuta. Miejsca nacisku wyznaczono na jednym modelu, więc u Ciebie mogą leżeć trochę inaczej. Zawsze potwierdź mięsień ruchem.</Note>
  <h2 className="text-xl">Co znaczą oceny</h2><ul className="space-y-2">{(Object.keys(EV) as (keyof typeof EV)[]).map((e) => <li key={e} className="flex items-start gap-3"><Tag ev={e} /><span>{EV[e].d}</span></li>)}</ul>
  <h2 className="text-xl">Badania, które najmocniej wpłynęły na apkę</h2><ul className="space-y-3">{STUDIES.map((s) => <li key={s.topic} className="rounded-2xl bg-panel p-4"><h3 className="font-semibold">{s.topic}</h3><p>{s.found}</p><p className="mt-1 text-main">{s.so}</p><a className="mt-1 inline-flex min-h-11 items-center text-base underline" href={s.href} target="_blank" rel="noreferrer">{s.who}: streszczenie po angielsku</a></li>)}</ul>
  <h2 className="text-xl">Model ciała</h2><p>BodyParts3D, © The Database Center for Life Science, licencja CC BY-SA 2.1 Japan. Model został uproszczony, wygładzony i ułożony w pozycjach leżących; zmieniona wersja jest na tej samej licencji.</p><p className="text-base text-mute">Mitsuhashi N. i in. BodyParts3D: 3D structure database for anatomical concepts. Nucleic Acids Research 2009. doi 10.1093/nar/gkn613</p>
</div></Page>;
