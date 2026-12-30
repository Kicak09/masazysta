import { useMemo, useState } from 'react';
import type { Side } from '../types';
import { CONDITION } from '../data';
import { PLACE } from '../data/places';
import { RUN_BASICS, RUN_DISTANCES, RUN_FAULTS, RUN_TRUTH, SHOE_COMPARE, SHOE_SWITCH, SHOE_TYPES, SHOES } from '../data/running';
import { compare, HURT, sum, type Run } from '../engine/buty';
import { dateText, uid, useApp } from '../hooks/app';
import { Player, type PStep } from '../components/Player';
import { Chip, Evidence, Fold, Icon, Items, Note, Page, Row, Scale } from '../components/ui';

const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;
const KIND: { id: Run['kind']; name: string }[] = [{ id: 'spokojny', name: 'Spokojny' }, { id: 'szybki', name: 'Szybki' }, { id: 'dlugi', name: 'Długi' }, { id: 'teren', name: 'Teren, górki' }];
const SPOTS = ['kolano-bok', 'rzepka', 'kolano-wewn', 'biodro-bok', 'biodro-przod', 'pachwina', 'golen-brzeg', 'lydka-wewn', 'achilles', 'pieta-spod'].filter((p) => p in PLACE);

export const Running = () => (
  <Page title="Jak biegać" lead="Technika, dystanse i buty. Bez obietnic, że jeden styl jest dobry dla wszystkich." back="/po">
    <Card><Row href="/bieganie/buty" title="Moje buty" sub="Zapisuj biegi i sprawdź, w której parze częściej boli" /></Card>
    <h2 className="mt-7 mb-2 text-xl">Podstawy</h2><Card>{RUN_BASICS.map((b) => <Fold key={b.t} title={b.t}><p>{b.d}</p></Fold>)}</Card>
    <h2 className="mt-7 mb-1 text-xl">Błędy i co po nich boli</h2><p className="mb-2 text-mute">Zmieniaj jedną rzecz naraz.</p><Card>{RUN_FAULTS.map((f) => <Row key={f.id} href={`/bieganie/${f.id}`} title={f.name} sub={`Mocniej pracują: ${f.loads.map((l) => PLACE[l]!.name.toLowerCase()).slice(0, 3).join(', ')}`} />)}</Card>
    <h2 className="mt-7 mb-2 text-xl">Dystanse</h2><Card>{RUN_DISTANCES.map((d) => <Fold key={d.id} title={d.name}><div className="space-y-3"><p><b>Tempo.</b> {d.pace}</p><Items list={d.form} /><p><b>Buty.</b> {d.shoe}</p><div><p className="mb-1 font-semibold">Częste błędy</p><Items list={d.mistakes} /></div><p><b>Jak dojść do tego dystansu.</b> {d.build}</p><Evidence ev={d.ev} note={d.evNote} /></div></Fold>)}</Card>
    <h2 className="mt-7 mb-2 text-xl">Rodzaje butów</h2><Card>{SHOE_TYPES.map((s) => <Fold key={s.id} title={s.name}><div className="space-y-3"><p>{s.what}</p><p><b>Gdzie przenosi pracę.</b> {s.shifts}</p><div><p className="mb-1 font-semibold">Dobre do</p><Items list={s.good} /></div><div><p className="mb-1 font-semibold">Jak w nich biegać</p><Items list={s.how} /></div><Note tone="warn" title="Uważaj"><Items list={s.care} /></Note><Evidence ev={s.ev} note={s.evNote} /></div></Fold>)}</Card>
    <h2 className="mt-7 mb-2 text-xl">Konkretne modele</h2><Card>{SHOES.map((s) => <Fold key={s.id} title={s.name}><div className="space-y-3"><dl className="grid grid-cols-2 gap-x-4 gap-y-1">{s.facts.map((f) => <div key={f.k} className="contents"><dt className="text-mute">{f.k}</dt><dd className="font-semibold">{f.v}</dd></div>)}</dl><p>{s.text}</p>{s.vs && <Note tone="main" title="Czym się różni">{s.vs}</Note>}<Evidence ev={s.ev} note={s.evNote} /></div></Fold>)}</Card>
    <h2 className="mt-7 mb-2 text-xl">Nowa para</h2><Card><Fold title="Jak ją wprowadzić"><Items list={SHOE_SWITCH} num /></Fold><Fold title="Jak uczciwie porównać dwie pary"><Items list={SHOE_COMPARE} num /></Fold></Card>
    <h2 className="mt-7 mb-2 text-xl">Prawda i mity</h2><Card><div className="py-4"><Items list={RUN_TRUTH} /></div></Card>
  </Page>
);
export function FaultGuide({ id, from }: { id: string; from?: string | undefined }) {
  const f = RUN_FAULTS.find((x) => x.id === id)!; const [side, setSide] = useState<Side>('R'); const at = f.loads[0] ?? 'rzepka', legs = { pose: 'stoi' as const, at, places: f.loads, d: 1.9 };
  const steps = useMemo<PStep[]>(() => [
    { ...legs, t: 'Jak to zauważyć', body: <><p>{f.see}</p><p>{f.why}</p></> },
    { ...legs, t: 'Co wtedy pracuje mocniej', d: 1.4, body: <><p>Na czerwono: {f.loads.map((l) => PLACE[l]!.name.toLowerCase()).join(', ')}.</p>{f.conditions.length > 0 && <p>Bywa łączone z: {f.conditions.map((c) => CONDITION[c]!.name.toLowerCase()).join(', ')}. To powiązanie, a nie dowód, że właśnie to jest przyczyną.</p>}<a href="#/boli" className="btn btn-quiet">Coś boli, sprawdź</a></> },
    { ...legs, t: 'Co zmienić', body: <><Items list={f.fix} num /><Note tone="main" title="Hasło na bieg">{f.cue}</Note><Note tone="warn" title="Co zacznie pracować mocniej">{f.trade}</Note><Evidence ev={f.ev} note={f.evNote} /></> },
  ], [f]); // eslint-disable-line
  return <Player id={`bieg-${id}`} title={f.name} steps={steps} back={from === 'boli' ? { href: '/boli/wynik', label: 'Plan' } : { href: '/bieganie', label: 'Bieganie' }} side={side} onSide={setSide} />;
}
export function Shoes() {
  const { state, dispatch } = useApp(); const { shoes, runs } = state; const [name, setName] = useState(''), [open, setOpen] = useState(false), [shoe, setShoe] = useState<string | null>(null), [km, setKm] = useState(''), [kind, setKind] = useState<Run['kind']>('spokojny'), [pain, setPain] = useState<number | null>(null), [places, setPlaces] = useState<string[]>([]), [sure, setSure] = useState<string | null>(null);
  const cur = shoe && shoes.some((s) => s.id === shoe) ? shoe : shoes[0]?.id ?? null; const dist = parseFloat(km.replace(',', '.')), ok = !!cur && dist > 0 && dist < 300 && pain !== null; const add = (n: string, model: string | null) => { if (n.trim()) dispatch({ t: 'shoe', shoe: { id: uid(), name: n.trim().slice(0, 40), model } }); };
  const known = SHOES.filter((m) => !shoes.some((s) => s.model === m.id)); const pairs = shoes.flatMap((a, i) => shoes.slice(i + 1).map((b) => [a, b] as const)).slice(0, 6);
  return <Page title="Moje buty" lead="Po biegu zapisz parę, dystans i ból. Po kilku biegach zobaczysz, czy to naprawdę buty." back="/bieganie">
    {shoes.length > 0 && <ul className="space-y-3">{shoes.map((s) => { const x = sum(runs, s.id); return <li key={s.id} className="rounded-2xl bg-panel p-4"><div className="flex items-start gap-2"><div className="flex-1"><p className="text-lg font-bold">{s.name}</p><p className="text-mute">{x.runs ? `${String(x.km).replace('.', ',')} km, bolało w ${x.hurt} z ${x.runs} biegów, średnio ${String(x.mean).replace('.', ',')} na 10` : 'Jeszcze bez biegów'}</p></div><button type="button" className={sure === s.id ? 'btn btn-stop' : 'grid size-11 place-items-center rounded-full text-mute active:bg-raised'} aria-label={`Usuń parę ${s.name} razem z jej biegami`} onClick={() => { if (sure === s.id) dispatch({ t: 'unshoe', id: s.id }); setSure(sure === s.id ? null : s.id); }}>{sure === s.id ? 'Usuń z biegami' : <Icon name="close" className="size-5" />}</button></div></li>; })}</ul>}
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
    {runs.length > 0 && <><h2 className="mt-7 mb-2 text-xl">Biegi</h2><Card>{runs.slice(0, 40).map((r) => <div key={r.id} className="flex items-center gap-2 border-b border-line py-2.5 last:border-b-0"><div className="flex-1"><p className="font-semibold">{shoes.find((s) => s.id === r.shoe)?.name}, {String(r.km).replace('.', ',')} km</p><p className="text-base text-mute">{dateText(r.at)}, {KIND.find((x) => x.id === r.kind)?.name.toLowerCase()}. Ból {r.pain}{r.places.length > 0 && `: ${r.places.map((p) => PLACE[p]?.name.toLowerCase()).filter(Boolean).join(', ')}`}</p></div><button type="button" className="grid size-11 place-items-center rounded-full text-mute active:bg-raised" aria-label="Usuń bieg" onClick={() => dispatch({ t: 'unrun', id: r.id })}><Icon name="close" className="size-5" /></button></div>)}</Card></>}
    <div className="mt-6"><Card><Fold title="Jak uczciwie porównać dwie pary"><Items list={SHOE_COMPARE} num /></Fold></Card></div>
  </Page>;
}
