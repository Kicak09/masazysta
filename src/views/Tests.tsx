import { useState } from 'react';
import type { Side } from '../types';
import { TEST, TESTS } from '../data';
import { GROUPS, PLACE } from '../data/places';
import { TEST_PRO } from '../data/testy';
import { CLASSICS } from '../data/klasyczne';
import { TestStep } from '../components/TestStep';
import { Chip, Fold, Note, Page, Row } from '../components/ui';

/** Wszystkie testy domowe według miejsca, z nazwą z podręcznika pod spodem. */
export function Tests() {
  const [named, setNamed] = useState(false); const list = TESTS.filter((t) => !t.part && (!named || TEST_PRO[t.id]));
  return <Page title="Testy" lead="Każdy pokazany w ruchu, z opisem wyniku i uczciwą oceną, ile jest wart." back="/wiecej">
    <Note tone="warn">Pojedynczy test rzadko coś rozstrzyga. Masz ból? Zacznij od „Co boli?”, tam testy dobierają się same.</Note>
    <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Które testy"><Chip radio on={!named} onClick={() => setNamed(false)}>Wszystkie</Chip><Chip radio on={named} onClick={() => setNamed(true)}>Tylko z nazwą podręcznikową</Chip></div>
    {GROUPS.map((g) => { const l = list.filter((t) => PLACE[t.focus]!.group === g.id); return l.length > 0 && <section key={g.id}><h2 className="mt-6 mb-2 text-xl">{g.name}</h2><div className="rounded-2xl bg-panel px-4">{l.map((t) => <Row key={t.id} href={`/testy/${t.id}`} title={t.name} sub={`${TEST_PRO[t.id] ?? PLACE[t.focus]!.name}. ${t.who === 'sam' ? 'W pojedynkę' : 'We dwoje'}`} />)}</div></section>; })}
    <h2 className="mt-6 mb-2 text-xl">Z zajęć</h2><div className="rounded-2xl bg-panel px-4"><Row href="/testy/klasyczne" title="Testy, których tu nie robię" sub="Lachman, FABER, Thomas, Hawkins, McMurray i inne: opis i ile są warte" /></div>
  </Page>;
}
/** Testy ze studiów bez ruchu na modelu: po co są, jak wyglądają i dlaczego apka ich nie prowadzi. */
export const Classics = ({ open }: { open: string | undefined }) => <Page title="Testy z zajęć" lead="Do nauki. Nie prowadzę ich krok po kroku, bo potrzebują wprawnej ręki albo niczego by tu nie zmieniły." back="/testy">
  <Note tone="main"><p><b>Czułość:</b> ilu chorych test wykryje. <b>Swoistość:</b> ilu zdrowych słusznie wypuści.</p></Note>
  <div className="mt-4 rounded-2xl bg-panel px-4">{CLASSICS.map((c) => <Fold key={c.id} title={c.name} open={c.id === open}><div className="space-y-2"><p><b>Co sprawdza.</b> {c.checks}</p><p><b>Jak wygląda.</b> {c.how}</p><p><b>Dodatni, gdy:</b> {c.plus.charAt(0).toLowerCase() + c.plus.slice(1)}</p><p><b>Ile jest wart.</b> {c.worth}</p><p className="text-mute">{c.why}</p>{c.near && <a className="btn btn-quiet w-full" href={`#${c.near.href}`}>{c.near.t}</a>}{c.src && <a className="inline-flex min-h-11 items-center text-base font-semibold text-main underline" href={c.src.href} target="_blank" rel="noreferrer">{c.src.t}</a>}</div></Fold>)}</div>
</Page>;
export function TestCard({ id }: { id: string }) {
  const [side, setSide] = useState<Side>('R'), [solo, setSolo] = useState(false); return <TestStep t={TEST[id]!} side={side} onSide={setSide} solo={solo} onAlone={() => setSolo(true)} back={{ href: '/testy', label: 'Testy' }} />;
}
