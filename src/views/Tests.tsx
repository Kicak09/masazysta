import { useState } from 'react';
import type { Side } from '../types';
import { TEST, TESTS } from '../data';
import { GROUPS, PLACE } from '../data/places';
import { TEST_PRO } from '../data/testy';
import { CLASSICS } from '../data/klasyczne';
import { TestStep } from '../components/TestStep';
import { Peek } from '../components/Figure';
import { Mover } from '../components/Mover';
import { classicClips } from '../motion/klasyczne';
import { Chip, Icon, Note, Page, Row } from '../components/ui';

/** Wszystkie testy domowe według miejsca, z nazwą z podręcznika pod spodem. */
export function Tests() {
  const [named, setNamed] = useState(false); const list = TESTS.filter((t) => !t.part && (!named || TEST_PRO[t.id]));
  return <Page title="Testy" lead="Każdy pokazany w ruchu, z opisem wyniku i uczciwą oceną, ile jest wart." back="/wiecej">
    <Note tone="warn">Pojedynczy test rzadko coś rozstrzyga. Masz ból? Zacznij od „Co boli?”, tam testy dobierają się same.</Note>
    <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Które testy"><Chip radio on={!named} onClick={() => setNamed(false)}>Wszystkie</Chip><Chip radio on={named} onClick={() => setNamed(true)}>Tylko z nazwą podręcznikową</Chip></div>
    {GROUPS.map((g) => { const l = list.filter((t) => PLACE[t.focus]!.group === g.id); return l.length > 0 && <section key={g.id}><h2 className="mt-6 mb-2 text-xl">{g.name}</h2><div className="rounded-2xl bg-panel px-4">{l.map((t) => <Row key={t.id} href={`/testy/${t.id}`} title={t.name} sub={`${TEST_PRO[t.id] ?? PLACE[t.focus]!.name}. ${t.who === 'sam' ? 'W pojedynkę' : 'We dwoje'}`} />)}</div></section>; })}
    <h2 className="mt-6 mb-2 text-xl">Z zajęć</h2><div className="rounded-2xl bg-panel px-4"><Row href="/testy/klasyczne" title="Testy z zajęć w ruchu" sub="Lachman, FABER, Thomas, Hawkins, McMurray i inne: jak wyglądają i ile są warte" /></div>
  </Page>;
}
/** Testy ze studiów: jak wyglądają w ruchu, po co są i dlaczego apka ich nie prowadzi. */
export const Classics = () => <Page title="Testy z zajęć" lead="Do nauki: ruch, na co patrzeć i ile test jest wart." back="/testy">
  <div className="rounded-2xl bg-panel px-4">{CLASSICS.map((c) => <a key={c.id} href={`#/testy/klasyczne/${c.id}`} className="flex min-h-14 items-center gap-3 border-b border-line py-3 last:border-b-0 active:bg-raised"><Peek get={() => classicClips(c.id)[0] ?? null} className="size-20 shrink-0" /><span className="min-w-0 flex-1"><b className="block text-lg leading-snug">{c.name}</b><span className="block text-base leading-snug text-mute">{c.checks}</span></span><Icon name="next" className="size-5 text-mute" /></a>)}</div>
  <div className="mt-4"><Note tone="main"><p><b>Czułość:</b> ilu chorych test wykryje. <b>Swoistość:</b> ilu zdrowych słusznie wypuści.</p></Note></div>
</Page>;
export function ClassicGuide({ id }: { id: string }) {
  const c = CLASSICS.find((x) => x.id === id)!, l = classicClips(id), [side, setSide] = useState<Side>('R');
  return <Mover id={`klasyczny-${id}`} title={c.name} back={{ href: '/testy/klasyczne', label: 'Testy z zajęć' }} variants={l.map((move, i) => (l.length > 1 ? { name: i ? 'Prawidłowo' : 'Dodatni', bad: !i, move } : { name: c.name, move }))} speed={1} side={side} onSide={setSide}>
    <p>{c.how}</p><p><b>Dodatni, gdy:</b> {c.plus.charAt(0).toLowerCase() + c.plus.slice(1)}</p><p><b>Sprawdza:</b> {c.checks.charAt(0).toLowerCase() + c.checks.slice(1)}</p><p><b>Ile jest wart.</b> {c.worth}</p>
    <Note tone="warn" title="Tylko do nauki"><p>{c.why}</p></Note>
    {c.near && <a className="btn btn-quiet w-full" href={`#${c.near.href}`}>{c.near.t}</a>}{c.src && <a className="inline-flex min-h-11 items-center text-base font-semibold text-main underline" href={c.src.href} target="_blank" rel="noreferrer">{c.src.t}</a>}
  </Mover>;
}
export function TestCard({ id }: { id: string }) {
  const [side, setSide] = useState<Side>('R'), [solo, setSolo] = useState(false); return <TestStep t={TEST[id]!} side={side} onSide={setSide} solo={solo} onAlone={() => setSolo(true)} back={{ href: '/testy', label: 'Testy' }} />;
}
