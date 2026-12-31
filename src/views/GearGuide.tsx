import { useState } from 'react';
import { GEAR } from '../data/gear';
import { BELT } from '../data/joints';
import { gearClips } from '../motion/sprzet';
import type { GearId } from '../types';
import { Mover } from '../components/Mover';
import { Fold, Items, Note } from '../components/ui';

/** Sprzęt w użyciu: ruch na modelu, a pod nim tylko to, co trzeba wiedzieć w trakcie. */
export function GearGuide({ id }: { id: GearId }) {
  const g = id === 'pas' ? BELT : GEAR.find((x) => x.id === id)!; const [side, setSide] = useState<'R' | 'L'>('R');
  return <Mover id={`sprzet-${id}`} title={g.name} back={{ href: '/sprzet', label: 'Sprzęt' }} variants={gearClips(id).map((x) => ({ name: x.name, move: x.move }))} speed={2} side={side} onSide={setSide}>
    <p>{g.short}</p><p><b>Ile.</b> {g.dose}{g.settings && ` ${g.settings}`}</p><p><b>Po czym poznasz, że wystarczy.</b> {g.done}</p>
    <Note tone="stop" title="Nie używaj"><Items list={g.stop} /></Note><div><Fold title="Krok po kroku"><Items list={g.steps} num /></Fold></div>
  </Mover>;
}
