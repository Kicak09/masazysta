import { useMemo, useState } from 'react';
import { CONDITION } from '../data';
import { PLACE } from '../data/places';
import { SWIM_FAULTS, SWIM_FIRST, SWIM_SOURCES } from '../data/swimming';
import { Figure } from '../components/Figure';
import { Mover, type Variant } from '../components/Mover';
import { brief, Evidence, Fold, Items, low, Note, Page, Row } from '../components/ui';
import { swim, swimPair, SWIM_PAIRS, SWIM_VIEWS } from '../motion/swim';
import type { Motion } from '../motion/types';

type Box = [number, number, number, number]; const FIG: Box = [-1.05, 0.12, 2.1, 1.3], FRONT: Box = [-0.72, 0.34, 1.44, 0.98], GOOD = swim('dobrze');
const Pic = ({ href, title, move, az, bad }: { href: string; title: string; move: Motion; az: number; bad?: boolean }) => <a href={`#${href}`} className="flex flex-col rounded-2xl border border-line bg-panel p-3 active:bg-raised"><span className="relative block"><span className="absolute inset-x-0 top-[34%] bottom-0 rounded-lg bg-[#7cc3cf]/25" /><Figure move={move} az={az} {...(bad ? { bad } : {})} box={az === 0 ? FRONT : FIG} className="relative mx-auto h-24 w-auto" /></span><span className="mt-1.5 text-center leading-tight font-semibold">{title}</span></a>;
const azOf = (id: string) => { const a = SWIM_VIEWS[SWIM_PAIRS[id]!.view]!.view.az; return a === 180 || a === 0 ? 0 : a; };
const Sources = () => <Fold title="Badania"><ul className="space-y-2">{SWIM_SOURCES.map((x) => <li key={x.url}><a className="font-semibold text-main underline" href={x.url} target="_blank" rel="noreferrer">{x.t}</a></li>)}</ul></Fold>;
export const Swimming = () => (
  <Page title="Jak pływać kraulem" lead="Zobacz ruch, zatrzymaj, obróć. Tekst jest pod spodem dla chętnych." back="/po">
    <a href="#/plywanie/kraul" className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-3 active:bg-raised"><span className="relative block shrink-0"><span className="absolute inset-x-0 top-[34%] bottom-0 rounded-lg bg-[#7cc3cf]/25" /><Figure move={GOOD} az={-90} box={FIG} className="relative h-28 w-auto" /></span><span><b className="block text-lg">Dobry kraul</b><span className="text-base text-mute">Cały ruch ręki i wdech</span></span></a>
    <div className="mt-4"><Note tone="main">{SWIM_FIRST}</Note></div>
    <h2 className="mt-7 mb-1 text-xl">Zobacz błąd i poprawkę</h2><p className="mb-3 text-mute">Zmieniaj jedną rzecz naraz. Nic nie boli? Nie musisz zmieniać nic.</p>
    <div className="grid grid-cols-2 gap-3">{SWIM_FAULTS.map((f) => <Pic key={f.id} href={`/plywanie/${f.id}`} title={f.name} move={swimPair(f.id)[0]!.move} az={azOf(f.id)} bad />)}</div>
    <h2 className="mt-7 mb-2 text-xl">Na lądzie i po przerwie</h2><div className="rounded-2xl bg-panel px-4"><Row href="/cwiczenia/bark-na-zewnatrz" title="Obrót ręki na zewnątrz" sub="Pierwsze ćwiczenie dla barków pływaka" /><Row href="/powrot/plywanie" title="Powrót do pływania po bólu" sub="Od 25 metrów, krok po kroku" /><Row href="/po/plywanie" title="Rozluźnianie po pływaniu" sub="Procedury z zegarem" /><Sources /></div>
  </Page>
);
const WHOLE: Variant[] = [{ name: 'Cały ruch', move: GOOD }, { name: 'Z wdechem', move: swim('wdech', { breath: true }, 1) }];
export function GoodCrawl() {
  const [i, setI] = useState(0); return <Mover id="kraul" title={i ? 'Wdech w kraulu' : 'Dobry kraul'} back={{ href: '/plywanie', label: 'Pływanie' }} variants={WHOLE} at={i} onAt={setI}>
    {i ? <Items list={['Tułów i głowa obracają się razem.', 'Jedno oko i pół ust zostają w wodzie.', 'Wydech trwa przez cały czas pod wodą.']} /> : <Items list={['Dłoń wchodzi przed barkiem, palce pierwsze.', 'Bark i biodro schodzą w dół za ręką.', 'Łokieć zostaje wysoko, a przedramię pcha wodę do stóp.']} />}
    <div><Fold title="Skąd to wiadomo"><p>Tak opisują kraul trenerzy i pomiary zawodników. Zdrowe barki pływają też inaczej, więc to wzór do porównania, a nie jedyny dobry sposób.</p></Fold><Sources /></div></Mover>;
}
export function SwimFault({ id, from }: { id: string; from?: string | undefined }) {
  const f = SWIM_FAULTS.find((x) => x.id === id)!, back = from === 'boli' ? { href: '/boli/wynik', label: 'Plan' } : { href: '/plywanie', label: 'Pływanie' }; const pair = useMemo(() => swimPair(id).map((v): Variant => ({ ...v, ...(v.bad ? { loads: f.loads } : {}) })), [id, f]); const [i, setI] = useState(0), bad = pair[i]!.bad;
  return <Mover id={`plywanie-${id}`} title={bad ? f.name : f.cue} back={back} variants={pair} at={i} onAt={setI}>
    {bad ? <p>Na czerwono to, co bywa przeciążone: <b>{f.loads.map((l) => brief(PLACE[l]!.name)).join(', ')}</b>.</p> : <Items list={f.fix.slice(0, 2)} />}
    <div><Fold title="Jak sprawdzić to u siebie"><p>{f.see}</p></Fold><Fold title="Co zmienić, krok po kroku"><Items list={f.fix} num /><p className="mt-3"><b>Uważaj:</b> {f.trade}</p></Fold><Fold title="Dlaczego to może boleć"><p>{f.why}</p><p className="mt-2">Bywa łączone z: {f.conditions.map((c) => low(CONDITION[c]!.name)).join(', ')}. To powiązanie, a nie dowód, że właśnie to jest przyczyną.</p><a href="#/boli" className="btn btn-quiet mt-3">Coś boli, sprawdź</a></Fold><Evidence ev={f.ev} note={f.evNote} /><Sources /></div>
  </Mover>;
}
