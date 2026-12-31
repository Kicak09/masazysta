import { useState } from 'react';
import type { Side } from '../types';
import { TEST, TESTS } from '../data';
import { GROUPS, PLACE } from '../data/places';
import { TEST_PRO } from '../data/testy';
import { TestStep } from '../components/TestStep';
import { Chip, Note, Page, Row } from '../components/ui';

/** Wszystkie testy domowe według miejsca, z nazwą z podręcznika pod spodem. */
export function Tests() {
  const [named, setNamed] = useState(false); const list = TESTS.filter((t) => !t.part && (!named || TEST_PRO[t.id]));
  return <Page title="Testy" lead="Każdy pokazany w ruchu, z opisem wyniku i uczciwą oceną, ile jest wart." back="/wiecej">
    <Note tone="warn">Pojedynczy test rzadko coś rozstrzyga. Masz ból? Zacznij od „Co boli?”, tam testy dobierają się same.</Note>
    <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Które testy"><Chip radio on={!named} onClick={() => setNamed(false)}>Wszystkie</Chip><Chip radio on={named} onClick={() => setNamed(true)}>Tylko z nazwą podręcznikową</Chip></div>
    {GROUPS.map((g) => { const l = list.filter((t) => PLACE[t.focus]!.group === g.id); return l.length > 0 && <section key={g.id}><h2 className="mt-6 mb-2 text-xl">{g.name}</h2><div className="rounded-2xl bg-panel px-4">{l.map((t) => <Row key={t.id} href={`/testy/${t.id}`} title={t.name} sub={`${TEST_PRO[t.id] ?? PLACE[t.focus]!.name}. ${t.who === 'sam' ? 'W pojedynkę' : 'We dwoje'}`} />)}</div></section>; })}
  </Page>;
}
export function TestCard({ id }: { id: string }) {
  const [side, setSide] = useState<Side>('R'), [solo, setSolo] = useState(false); return <TestStep t={TEST[id]!} side={side} onSide={setSide} solo={solo} onAlone={() => setSolo(true)} back={{ href: '/testy', label: 'Testy' }} />;
}
