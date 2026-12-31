import type { GearId } from '../types';
import { CHAIR, clip, names, near, shot, sit, tempo } from './clips';
import type { V3 } from './math';
import { selfClip } from './self';
import { extraClip } from './sobie';
import { jointClip } from './stawy';
import type { Motion, Prop } from './types';

type Tool = Extract<Prop, { kind: 'narzedzie' }>['tool'];
/** Narzędzie na przodzie własnego uda: siedzisz, dłoń trzyma uchwyt, głowica jedzie od połowy uda w górę i z powrotem. */
function thigh(tool: Tool, grip: 'chwyt' | 'szczypta' | 'dlon', off: number, cues: [string, string, string]): Motion {
  const lo: V3 = [-0.1, 0.52, 0.148], hi: V3 = [-0.104, 0.66, 0.158], push: V3 = [0, 0, -1]; const t = tempo([1, 7, cues[0]], [1, 5, cues[1]], [0, 6, cues[2]], [0, 0.8, cues[0]]); const at = (k: number): V3 => { const s = t.s(k); return [lo[0] + (hi[0] - lo[0]) * s, lo[1] + (hi[1] - lo[1]) * s, lo[2] + (hi[2] - lo[2]) * s]; };
  const base: V3 = [lo[0], lo[1] + (tool === 'pistolet' ? 0.08 : 0), lo[2] + off];
  return { ...clip(`sprzet:${tool}`, t, () => sit({}), { props: [CHAIR, { kind: 'narzedzie', tool, at, push }], views: names(['Z bliska', near(tool === 'pistolet' ? -62 : 14, tool === 'pistolet' ? 18 : 40, 1.05, [-0.1, 0.5, 0.3])], ['Cała postać', shot(-34, 14, 2.9, [0, 0.72, 0.1])]) }), hands: [{ pose: grip, at: base, push, from: [-0.25, 0.75, -0.35], hand: 'R', own: true, slide: (k) => { const p = at(k); return [p[0] - lo[0], p[1] - lo[1], p[2] - lo[2]]; } }] };
}
/** Ruchy pokazujące sprzęt w użyciu. */
const MAKE: Partial<Record<GearId, () => { name: string; move: Motion | null }[]>> = {
  pistolet: () => [{ name: 'Przód uda', move: thigh('pistolet', 'chwyt', 0.125, ['Jedź bardzo wolno, nie dociskaj', 'Tkliwe miejsce: 5 do 10 sekund', 'Wracaj tak samo wolno']) }],
  orbita: () => [{ name: 'Przód uda', move: thigh('orbita', 'dlon', 0.072, ['Połóż i jedź wolno, bez docisku', 'Zostań kilka oddechów', 'Wracaj tak samo wolno']) }],
  banki: () => [{ name: 'Przód uda', move: thigh('banka', 'szczypta', 0.05, ['Bańka chwyta skórę, przesuwaj ją po oliwce', 'Przerwa: palec pod brzeg odpuszcza bańkę', 'Wracaj powoli']) }],
  noze: () => [{ name: 'Przód uda', move: thigh('noz', 'szczypta', 0.034, ['Krawędź pod kątem, sunie po oliwce', 'Skóra lekko różowieje? Wystarczy', 'Wracaj bez nacisku']) }],
  pilka: () => [{ name: 'Przy łopatce', move: selfClip('pilka-lopatka') }, { name: 'Pośladek', move: selfClip('pilka-posladek') ?? extraClip('pilka-posladek') }, { name: 'Stopa', move: selfClip('pilka-stopa') }],
  walek: () => [{ name: 'Łydka', move: selfClip('walek-lydka') }, { name: 'Przód uda', move: selfClip('walek-udo') }, { name: 'Tył uda', move: selfClip('walek-tyl-uda') }],
  pas: () => [{ name: 'Kostka', move: jointClip('mwm-skok-pas') }],
};
export const GEAR_SHOWN = Object.keys(MAKE) as GearId[];
const made = new Map<GearId, { name: string; move: Motion }[]>();
export const gearClips = (id: GearId): { name: string; move: Motion }[] => { if (!made.has(id)) made.set(id, (MAKE[id]?.() ?? []).filter((x): x is { name: string; move: Motion } => !!x.move)); return made.get(id)!; };
