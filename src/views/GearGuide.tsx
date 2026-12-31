import { useState } from 'react';
import { GEAR, LYDKA } from '../data/gear';
import { first } from '../data/zdania';
import { BELT } from '../data/joints';
import { gearClips } from '../motion/sprzet';
import type { GearId } from '../types';
import { Mover } from '../components/Mover';
import { Fold, Items, Note } from '../components/ui';

/** Sprzęt w użyciu: ruch na modelu, a pod nim tylko to, co trzeba wiedzieć w trakcie. */
export function GearGuide({ id }: { id: GearId }) {
  const g = id === 'pas' ? BELT : GEAR.find((x) => x.id === id)!; const [side, setSide] = useState<'R' | 'L'>('R');
  return <Mover id={`sprzet-${id}`} title={g.name} back={{ href: '/sprzet', label: 'Sprzęt' }} variants={gearClips(id).map((x) => ({ name: x.name, move: x.move }))} speed={2} side={side} onSide={setSide}>
    <p><b>Ile.</b> {first(g.dose)[0]}</p><p><b>Gdzie nie.</b> {g.brief[0]}</p><p><b>Kiedy przerwać.</b> {g.brief[1]}</p>
    {g.stop.includes(LYDKA) && <Note tone="stop">{LYDKA}</Note>}
    <div><Fold title="Krok po kroku"><p className="mb-2">{g.short}</p><Items list={g.steps} num /></Fold><Fold title="Komu nie wolno i reszta ostrzeżeń"><Items list={g.stop} /></Fold><Fold title="Ile dokładnie i po czym poznasz, że wystarczy"><p>{g.dose}{g.settings && ` ${g.settings}`}</p><p className="mt-2">{g.done}</p></Fold></div>
  </Mover>;
}
