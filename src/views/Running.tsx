import { useMemo, useState } from 'react';
import { CONDITION } from '../data';
import { PLACE } from '../data/places';
import { RUN_BASICS, RUN_DISTANCES, RUN_FAULTS, RUN_TRUTH, SHOE_COMPARE, SHOE_SWITCH, SHOE_TYPES, SHOES } from '../data/running';
import { compare, HURT, sum, type Run } from '../engine/buty';
import { dateText, uid, useApp } from '../hooks/app';
import { Mover, type Variant } from '../components/Mover';
import { Figure } from '../components/Figure';
import { DISTANCE_GAIT, FAULT_PAIRS, faultRuns, run, RUN_VIEWS, SHOE_GAIT } from '../motion/run';
import type { Anchor, Motion } from '../motion/types';
import { Chip, Evidence, Fold, Icon, Items, Note, Page, Scale, brief, low } from '../components/ui';

const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;
const KIND: { id: Run['kind']; name: string }[] = [{ id: 'spokojny', name: 'Spokojny' }, { id: 'szybki', name: 'Szybki' }, { id: 'dlugi', name: 'Długi' }, { id: 'teren', name: 'Teren, górki' }];
const SPOTS = ['kolano-bok', 'rzepka', 'kolano-wewn', 'biodro-bok', 'biodro-przod', 'pachwina', 'golen-brzeg', 'lydka-wewn', 'achilles', 'pieta-spod'].filter((p) => p in PLACE);

const FIG: [number, number, number, number] = [-0.6, -0.09, 1.2, 1.78];
const Card3D = ({ href, title, move, az, bad }: { href: string; title: string; move: Motion; az?: number; bad?: boolean }) => <a href={`#${href}`} className="flex flex-col rounded-2xl border border-line bg-panel p-3 active:bg-raised"><Figure move={move} {...(az === undefined ? {} : { az })} {...(bad ? { bad } : {})} box={FIG} className="mx-auto h-36 w-auto" /><span className="mt-1.5 text-center leading-tight font-semibold">{title}</span></a>;
const GOOD_RUN = run('krok:dobrze', {}, 'treningowy', 0), SHOE_RUN = run('buty:lista', {}, 'amortyzowany', 0), FAST = run('dystans:lista', DISTANCE_GAIT['5km'], 'treningowy', 0);
const azOf = (id: string) => (FAULT_PAIRS[id] ? RUN_VIEWS[FAULT_PAIRS[id]!.view === 3 ? 0 : FAULT_PAIRS[id]!.view]!.view.az : -90);
export const Running = () => (
  <Page title="Jak biegać" lead="Zobacz ruch, zatrzymaj, obróć. Tekst jest pod spodem dla chętnych." back="/po">
    <div className="grid grid-cols-2 gap-3">
      <Card3D href="/bieganie/krok" title="Dobry krok" move={GOOD_RUN} /><Card3D href="/bieganie/dystanse" title="Od sprintu do maratonu" move={FAST} /><Card3D href="/bieganie/w-butach" title="Bieg w różnych butach" move={SHOE_RUN} />
      <a href="#/bieganie/buty" className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-panel p-3 text-center active:bg-raised"><Icon name="list" className="size-9 text-main" /><span className="leading-tight font-semibold">Moje buty: w której parze częściej boli?</span></a>
    </div>
    <h2 className="mt-7 mb-1 text-xl">Zobacz błąd i poprawkę</h2><p className="mb-3 text-mute">Zmieniaj jedną rzecz naraz. Nic nie boli? Nie musisz zmieniać nic.</p>
    <div className="grid grid-cols-2 gap-3">{RUN_FAULTS.map((f) => { const m = faultRuns(f.id)[0]?.move; return m ? <Card3D key={f.id} href={`/bieganie/${f.id}`} title={f.name} move={m} az={azOf(f.id)} bad /> : <a key={f.id} href={`#/bieganie/${f.id}`} className="flex flex-col rounded-2xl border border-line bg-panel p-3 active:bg-raised"><Bars runs={[5, 6, 5, 7, 6, 11]} className="mx-auto h-32 w-full" /><span className="mt-1.5 text-center leading-tight font-semibold">{f.name}</span></a>; })}</div>
    <h2 className="mt-7 mb-2 text-xl">Więcej</h2><Card><Fold title="Prawda i mity"><Items list={RUN_TRUTH} /></Fold><Fold title="Nowa para: jak ją wprowadzić"><Items list={SHOE_SWITCH} num /></Fold>{RUN_BASICS.slice(4).map((b) => <Fold key={b.t} title={b.t}><p>{b.d}</p></Fold>)}</Card>
  </Page>
);
/** Słupki kolejnych biegów. Kreska to najdłuższy z ostatnich 30 dni plus 10%. */
function Bars({ runs, className = '' }: { runs: number[]; className?: string }) {
  const past = runs.slice(0, -1), today = runs[runs.length - 1]!, cap = Math.max(...past) * 1.1, top = Math.max(...runs, cap) * 1.12, w = 100 / runs.length, y = (v: number) => 60 - (v / top) * 56; const over = today > cap + 1e-6;
  return <svg viewBox="0 0 100 70" className={className} role="img" aria-label={`Najdłuższy bieg z 30 dni ${Math.max(...past)} km, dziś ${today} km, granica ${cap.toFixed(1)} km`}>{runs.map((v, i) => { const last = i === runs.length - 1; return <g key={i}><rect x={i * w + 2} width={w - 4} y={y(v)} height={60 - y(v)} rx="1.5" className={last ? (over ? 'fill-stop' : 'fill-main') : 'fill-main/35'}>{last && <animate attributeName="height" from="0" to={60 - y(v)} dur="0.9s" fill="freeze" />}{last && <animate attributeName="y" from="60" to={y(v)} dur="0.9s" fill="freeze" />}</rect>{last && <text x={i * w + w / 2} y="68" textAnchor="middle" fontSize="6.5" className="fill-ink font-semibold">dziś</text>}</g>; })}<line x1="0" x2="100" y1={y(cap)} y2={y(cap)} strokeWidth="1" strokeDasharray="3 2" className="stroke-ink" /><text x="1" y={y(cap) - 2} fontSize="6.5" className="fill-ink font-semibold">+10%</text></svg>;
}
function Jump({ back }: { back: { href: string; label: string } }) {
  const f = RUN_FAULTS.find((x) => x.id === 'skok-obciazenia')!; const { state } = useApp(); const month = state.runs.filter((r) => Date.now() - Date.parse(r.at) < 30 * 864e5).map((r) => r.km); const [far, setFar] = useState(() => (month.length ? Math.max(...month) : 8)), [plan, setPlan] = useState(() => (month.length ? Math.max(...month) : 8) + 3); const cap = Math.floor(far * 1.1 * 10) / 10, past = [0.6, 0.8, 0.7, 1, 0.75].map((k) => far * k), nice = (n: number) => n.toFixed(1).replace('.0', '').replace('.', ',');
  const Km = ({ label, v, on }: { label: string; v: number; on: (n: number) => void }) => <label className="block"><span className="flex justify-between font-semibold"><span>{label}</span><span className="num">{nice(v)} km</span></span><input type="range" className="scrub w-full" min={1} max={45} step={0.5} value={v} onChange={(e) => on(Number(e.target.value))} /></label>;
  return <Page title={f.name} lead="Przesuń suwaki i zobacz, czy dzisiejszy bieg to za duży skok." back={back.href}>
    <div className="rounded-2xl bg-panel p-4"><Bars runs={[...past, plan]} className="w-full" /><div className="mt-3 space-y-2"><Km label="Najdłuższy bieg z ostatnich 30 dni" v={far} on={setFar} /><Km label="Dziś chcę przebiec" v={plan} on={setPlan} /></div></div>
    <div className="mt-4"><Note tone={plan > cap ? 'stop' : 'ok'} title={plan > cap ? `Za dużo. Dziś najwyżej ${nice(cap)} km` : 'Mieści się w 10%'}>{plan > cap ? `To o ${Math.round((plan / far - 1) * 100)}% więcej niż Twój najdłuższy bieg w tym miesiącu.` : 'Dodawaj tak dalej, jedną rzecz naraz: albo dystans, albo tempo, albo górki.'}</Note></div>
    <div className="mt-4 rounded-2xl bg-panel px-4"><Fold title="Co robić"><Items list={f.fix} num /></Fold><Fold title="Dlaczego to boli"><p>{f.why}</p></Fold><Evidence ev={f.ev} note={f.evNote} /></div>
  </Page>;
}
/** Błąd obok poprawki: ten sam bieg, jedna zmieniona rzecz. */
export function FaultGuide({ id, from }: { id: string; from?: string | undefined }) {
  const f = RUN_FAULTS.find((x) => x.id === id)!, back = from === 'boli' ? { href: '/boli/wynik', label: 'Plan' } : { href: '/bieganie', label: 'Bieganie' }; const pair = useMemo(() => faultRuns(id).map((v): Variant => ({ name: v.name, bad: v.bad, move: v.move, ...(v.bad ? { loads: f.loads } : {}), ...(id === 'za-szybko' ? { say: v.bad ? 'Nie… mogę… mó…wić…' : 'Mogę spokojnie opowiedzieć całą historię.' } : {}) })), [id, f]); const [i, setI] = useState(0);
  if (!pair.length) return <Jump back={back} />; const bad = pair[i]!.bad;
  return <Mover id={`bieg-${id}`} title={bad ? f.name : f.cue} back={back} variants={pair} at={i} onAt={setI}>
    {bad ? <p>Na czerwono to, co dostaje więcej: <b>{f.loads.map((l) => brief(PLACE[l]!.name)).join(', ')}</b>.</p> : <Items list={f.fix.slice(0, 2)} />}
    <div><Fold title="Jak sprawdzić to u siebie"><p>{f.see}</p></Fold><Fold title="Co zmienić, krok po kroku"><Items list={f.fix} num /><p className="mt-3"><b>Uważaj:</b> {f.trade}</p></Fold><Fold title="Dlaczego to może boleć"><p>{f.why}</p>{f.conditions.length > 0 && <p className="mt-2">Bywa łączone z: {f.conditions.map((c) => low(CONDITION[c]!.name)).join(', ')}. To powiązanie, a nie dowód, że właśnie to jest przyczyną.</p>}<a href="#/boli" className="btn btn-quiet mt-3">Coś boli, sprawdź</a></Fold><Evidence ev={f.ev} note={f.evNote} /></div>
  </Mover>;
}
const HEAD: Anchor = { on: [-0.09, 1.6, 0.06] };
const STEP: { t: string; short: string; v: Variant }[] = [
  { t: 'Sylwetka', short: 'Wysoko, cała postać lekko pochylona od kostek. Wzrok 15–20 m przed siebie.', v: { name: 'Sylwetka', move: run('krok:sylwetka', { lean: 7 }, 'treningowy', 0, [{ kind: 'laczy', a: { on: [-0.1, 0.8, 0.07] }, b: HEAD, more: 0.06 }]) } },
  { t: 'Gdzie ląduje stopa', short: 'Blisko pod sobą, na ugiętym kolanie. Zielona linia to biodro, kółko to miejsce lądowania.', v: { name: 'Stopa', move: run('krok:stopa', { ahead: 0.17, land: 6, tempo: 174 }, 'treningowy', 0, [{ kind: 'pion', at: { on: [-0.175, 0.86, 0.07] } }, { kind: 'slad', side: 'R' }]) } },
  { t: 'Liczba kroków na minutę', short: 'Krótko, lekko, często. Policz kroki przez 30 s i pomnóż przez dwa.', v: { name: 'Rytm', bpm: 172, move: run('krok:rytm', { tempo: 172, bounce: 0.06 }, 'treningowy', 0, [{ kind: 'slad', side: 'R' }, { kind: 'slad', side: 'L' }]) } },
  { t: 'Ręce', short: 'Łokcie zgięte, dłonie luźne, ruch z barku w przód i w tył.', v: { name: 'Ręce', move: run('krok:rece', {}, 'treningowy', 2) } },
];
export function GoodStep() {
  const [i, setI] = useState(0), s = STEP[i]!, b = RUN_BASICS.find((x) => x.t === s.t)!; return <Mover id="krok" title={s.t} back={{ href: '/bieganie', label: 'Bieganie' }} variants={STEP.map((x) => x.v)} at={i} onAt={setI}><p>{s.short}</p><div><Fold title="Więcej"><p>{b.d}</p></Fold></div></Mover>;
}
const DIST: Variant[] = RUN_DISTANCES.map((d) => ({ name: d.name, move: run(`dystans:${d.id}`, DISTANCE_GAIT[d.id], d.id === 'gory' ? 'terenowy' : 'treningowy', 0) }));
export function Distances() {
  const [i, setI] = useState(0), d = RUN_DISTANCES[i]!; return <Mover id="dystanse" title={d.name} back={{ href: '/bieganie', label: 'Bieganie' }} variants={DIST} at={i} onAt={setI} speed={1}><p>{d.pace}</p><div><Fold title="Technika"><Items list={d.form} /></Fold><Fold title="Buty"><p>{d.shoe}</p></Fold><Fold title="Częste błędy"><Items list={d.mistakes} /></Fold><Fold title="Jak dojść do tego dystansu"><p>{d.build}</p></Fold><Evidence ev={d.ev} note={d.evNote} /></div></Mover>;
}
const IN_SHOES: Variant[] = [...SHOES.map((s) => ({ id: s.id, name: s.name.replace('ASICS ', '') })), ...SHOE_TYPES.map((s) => ({ id: s.id, name: s.name }))].map((s) => ({ name: s.name, move: run(`buty:${s.id}`, SHOE_GAIT[s.id], s.id, 3) }));
export function InShoes() {
  const [i, setI] = useState(0), shoe = SHOES[i], type = SHOE_TYPES[i - SHOES.length]; return <Mover id="w-butach" title={shoe?.name ?? type!.name} back={{ href: '/bieganie', label: 'Bieganie' }} variants={IN_SHOES} at={i} onAt={setI}>
    {shoe ? <><p>{shoe.text}</p><div>{shoe.vs && <Fold title="Czym różni się od piątki"><p>{shoe.vs}</p></Fold>}<Fold title="Dane"><dl className="grid grid-cols-2 gap-x-4 gap-y-1">{shoe.facts.map((f) => <div key={f.k} className="contents"><dt className="text-mute">{f.k}</dt><dd className="font-semibold">{f.v}</dd></div>)}</dl></Fold><Fold title="Jak uczciwie porównać dwie pary"><Items list={SHOE_COMPARE} num /></Fold><Evidence ev={shoe.ev} note={shoe.evNote} /></div><a className="btn btn-quiet w-full" href="#/bieganie/buty">Zapisuj biegi w obu parach</a></>
      : <><p>{type!.shifts}</p><div><Fold title="Co to za but i do czego"><p className="mb-2">{type!.what}</p><Items list={type!.good} /></Fold><Fold title="Jak w nim biegać"><Items list={type!.how} /></Fold><Fold title="Na co uważać"><Items list={type!.care} /></Fold><Evidence ev={type!.ev} note={type!.evNote} /></div></>}
  </Mover>;
}
const plural = (n: number, one: string, few: string, many: string) => `${n} ${n === 1 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? few : many}`;
export function Shoes() {
  const { state, dispatch } = useApp(); const { shoes, runs } = state; const [name, setName] = useState(''), [open, setOpen] = useState(false), [shoe, setShoe] = useState<string | null>(null), [km, setKm] = useState(''), [kind, setKind] = useState<Run['kind']>('spokojny'), [pain, setPain] = useState<number | null>(null), [places, setPlaces] = useState<string[]>([]), [sure, setSure] = useState<string | null>(null);
  const cur = shoe && shoes.some((s) => s.id === shoe) ? shoe : shoes[0]?.id ?? null; const dist = parseFloat(km.replace(',', '.')), ok = !!cur && dist > 0 && dist < 300 && pain !== null; const add = (n: string, model: string | null) => { if (n.trim()) dispatch({ t: 'shoe', shoe: { id: uid(), name: n.trim().slice(0, 40), model } }); };
  const known = SHOES.filter((m) => !shoes.some((s) => s.model === m.id)); const pairs = shoes.flatMap((a, i) => shoes.slice(i + 1).map((b) => [a, b] as const)).slice(0, 6);
  return <Page title="Moje buty" lead="Po biegu zapisz parę, dystans i ból. Po kilku biegach zobaczysz, czy to naprawdę buty." back="/bieganie">
    <Note tone="main" title="Po Novablast 6 boli, po 5 nie?"><p>Masa, wysokość i spadek pięty są prawie takie same, więc raczej nie one tłumaczą różnicy. Możliwe powody: szybsze albo dłuższe biegi w nowej parze, sama zmiana butów, trochę mniejsza stabilność. Badania tego nie rozstrzygają, ale możesz to sprawdzić.</p><p className="mt-2"><b>Zrób tak:</b> na 2 tygodnie wróć do piątek i nie zwiększaj kilometrów. Potem weź szóstki na krótki, spokojny bieg i biegaj na zmianę. Tylko jedna rzecz ma się zmieniać: buty.</p><p className="mt-2"><a className="font-semibold text-main underline" href="#/boli">Boli teraz? Sprawdź „Co boli?”</a></p></Note><div className="mt-4" />
    {shoes.length > 0 && <ul className="space-y-3">{shoes.map((s) => { const x = sum(runs, s.id); return <li key={s.id} className="rounded-2xl bg-panel p-4"><div className="flex items-start gap-2"><div className="flex-1"><p className="text-lg font-bold">{s.name}</p><p className="text-mute">{x.runs ? `${String(x.km).replace('.', ',')} km, ${plural(x.runs, 'bieg', 'biegi', 'biegów')}. ${x.hurt ? `Bolało ${plural(x.hurt, 'raz', 'razy', 'razy')}${x.runs > 2 ? `, przeciętnie ${String(x.mean).replace('.', ',')} na 10` : ''}` : 'Bez bólu'}` : 'Jeszcze bez biegów'}</p></div><button type="button" className={sure === s.id ? 'btn btn-stop' : 'grid size-11 place-items-center rounded-full text-mute active:bg-raised'} aria-label={`Usuń parę ${s.name} razem z jej biegami`} onClick={() => { if (sure === s.id) dispatch({ t: 'unshoe', id: s.id }); setSure(sure === s.id ? null : s.id); }}>{sure === s.id ? 'Usuń z biegami' : <Icon name="close" className="size-5" />}</button></div></li>; })}</ul>}
    <div className="mt-3 flex flex-wrap items-center gap-2">{known.map((m) => <button key={m.id} type="button" className="chip" onClick={() => add(m.name, m.id)}><Icon name="plus" className="size-4" />{m.name}</button>)}<form className="flex w-full gap-2" onSubmit={(e) => { e.preventDefault(); add(name, null); setName(''); }}><input className="field" aria-label="Nazwa innej pary" placeholder="Inna para, np. stare do lasu" value={name} onChange={(e) => setName(e.target.value)} /><button type="submit" className="btn btn-quiet" disabled={!name.trim()}>Dodaj</button></form></div>
    {pairs.map(([a, b]) => { const c = compare(runs, a, b); return <div key={a.id + b.id} className="mt-4"><Note tone={c.sure === 'tak' ? 'warn' : 'main'} title={c.title}>{shoes.length > 2 && <p className="text-base text-mute">{a.name} i {b.name}</p>}{c.text}</Note></div>; })}
    {shoes.length > 0 && (open ? <section className="mt-6 space-y-4 rounded-2xl bg-panel p-4"><h2 className="text-xl">Zapisz bieg</h2>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Buty">{shoes.map((s) => <Chip key={s.id} radio on={cur === s.id} onClick={() => setShoe(s.id)}>{s.name}</Chip>)}</div>
      <div><label htmlFor="km" className="mb-1.5 block font-semibold">Ile kilometrów?</label><input id="km" className="field max-w-40" inputMode="decimal" value={km} onChange={(e) => setKm(e.target.value)} placeholder="np. 8,5" /></div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Rodzaj biegu">{KIND.map((x) => <Chip key={x.id} radio on={kind === x.id} onClick={() => setKind(x.id)}>{x.name}</Chip>)}</div>
      <Scale label="Najgorszy ból w biegu albo do następnego ranka" value={pain} onChange={setPain} />
      {pain !== null && pain >= HURT && <fieldset><legend className="mb-2 font-semibold">Gdzie?</legend><div className="flex flex-wrap gap-2">{SPOTS.map((p) => <Chip key={p} on={places.includes(p)} onClick={() => setPlaces(places.includes(p) ? places.filter((x) => x !== p) : [...places, p])}>{PLACE[p]!.name}</Chip>)}</div></fieldset>}
      {pain !== null && pain > 5 && <Note tone="stop" title="To za dużo">Przerwij bieganie do czasu, aż sprawdzisz przyczynę. <a className="font-semibold underline" href="#/boli">Przejdź do „Co boli?”</a></Note>}
      <div className="flex gap-2"><button type="button" className="btn btn-quiet" onClick={() => setOpen(false)}>Anuluj</button><button type="button" className="btn btn-main flex-1" disabled={!ok} onClick={() => { dispatch({ t: 'run', run: { id: uid(), at: new Date().toISOString(), shoe: cur!, km: dist, kind, pain: pain!, places: pain! >= HURT ? places : [] } }); setOpen(false); setKm(''); setPain(null); setPlaces([]); }}>Zapisz</button></div></section>
      : <button type="button" className="btn btn-main mt-6 min-h-14 w-full text-lg" onClick={() => setOpen(true)}><Icon name="plus" className="size-5" />Zapisz bieg</button>)}
    {runs.length > 0 && <><h2 className="mt-7 mb-2 text-xl">Biegi</h2><Card>{runs.slice(0, 40).map((r) => <div key={r.id} className="flex items-center gap-2 border-b border-line py-2.5 last:border-b-0"><div className="flex-1"><p className="font-semibold">{shoes.find((s) => s.id === r.shoe)?.name}, {String(r.km).replace('.', ',')} km</p><p className="text-base text-mute">{dateText(r.at)}, {KIND.find((x) => x.id === r.kind)?.name.toLowerCase()}. Ból {r.pain}{r.places.length > 0 && `: ${r.places.map((p) => brief(PLACE[p]?.name ?? '')).filter(Boolean).join(', ')}`}</p></div><button type="button" className="grid size-11 place-items-center rounded-full text-mute active:bg-raised" aria-label="Usuń bieg" onClick={() => dispatch({ t: 'unrun', id: r.id })}><Icon name="close" className="size-5" /></button></div>)}</Card></>}
    <div className="mt-6"><Card><Fold title="Jak uczciwie porównać dwie pary"><Items list={SHOE_COMPARE} num /></Fold></Card></div>
  </Page>;
}
