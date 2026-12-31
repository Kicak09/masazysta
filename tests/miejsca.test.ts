import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { decode, nearestSkin, toScene } from '../src/scene/body';
import { CONDITION } from '../src/data';
import { PLACE, PLACES, roots } from '../src/data/places';
import { dotOf, nearest, spot } from '../src/hooks/miejsce';
import { gatesFor, newCase, placeWeight, rank } from '../src/engine/triage';
import type { Stage } from '../src/scene/stage';

const f = (n: string) => readFileSync(new URL(`../public/model/${n}`, import.meta.url));
const body = decode(JSON.parse(f('body.json').toString()), JSON.parse(f('points.json').toString()), new Uint8Array(inflateRawSync(f('body.bin'))));
const kept = new Map<string, { at: THREE.Vector3; n: THREE.Vector3; r: number }>();
const stage = { place: (id: string, side: 'R' | 'L') => { const k = id + side; if (!kept.has(k)) { const p = PLACE[id]!; kept.set(k, { ...nearestSkin(body, toScene([side === 'L' && !p.mid ? -p.at[0] : p.at[0], p.at[1], p.at[2]])), r: p.r / 1000 }); } return kept.get(k)!; } } as unknown as Stage;
/** Stuknięcie w skórę najbliżej podanego punktu (metry sceny, prawa strona). */
const tap = (x: number, y: number, z: number) => nearestSkin(body, new THREE.Vector3(x, y, z));

describe('stuknięcie w bolące miejsce', () => {
  it('cała skóra prawej strony ma swoje miejsce w zasięgu', () => {
    const pos = body.skin.pos, nor = body.skin.nor, cell = new Map<string, [number, number]>();
    for (let i = 0; i < pos.length; i += 3) { if (pos[i]! > -0.012) continue; const k = [0, 1, 2].map((e) => Math.round(pos[i + e]! / 0.035)).join(); if (!cell.has(k)) cell.set(k, [i, 0]); }
    const far: string[] = []; for (const [i] of cell.values()) { const at = new THREE.Vector3(pos[i]!, pos[i + 1]!, pos[i + 2]!), n = new THREE.Vector3(nor[i]!, nor[i + 1]!, nor[i + 2]!).normalize(), h = nearest(stage, { at, n }, 'R')[0]!; const over = h.away - PLACE[h.id]!.r / 1000; const joint = PLACE[h.id]!.group === 'kolano'; if (over > (joint ? 0.03 : 0.055) && at.y > 0.02 && !(at.x < -0.21 && at.y < 0.7)) far.push(`${h.id} ${Math.round(over * 1000)} mm @ ${at.toArray().map((v) => v.toFixed(2)).join()}`); }
    expect(far).toEqual([]);
  });
  it.each(PLACES.map((p) => [p.id]))('stuknięcie w środek miejsca %s trafia właśnie w nie', (id) => { const q = stage.place(id, 'R'); expect(nearest(stage, q, 'R').slice(0, 2).map((x) => x.id)).toContain(id); });
  it.each<[string, [number, number, number], string]>([
    ['bok kolana 3 cm nad szparą', [-0.14, 0.44, 0.07], 'kolano-bok'], ['bok kolana na szparze', [-0.14, 0.403, 0.08], 'szpara-boczna'], ['bok kolana 4 cm pod szparą, z przodu', [-0.13, 0.368, 0.1], 'kolano-bok-dol'], ['guzek strzałki', [-0.14, 0.37, 0.045], 'glowa-strzalki'],
    ['zewnętrzny brzeg rzepki', [-0.12, 0.424, 0.12], 'rzepka-bok'], ['bok kolana od tyłu', [-0.13, 0.445, 0.04], 'kolano-bok-tyl'], ['bok uda nad kolanem', [-0.15, 0.51, 0.09], 'udo-bok-dol'], ['przód uda nad rzepką', [-0.085, 0.515, 0.16], 'udo-przod-dol'],
  ])('%s', (_, at, id) => { expect(nearest(stage, tap(...at), 'R')[0]!.id).toBe(id); });
  it('znak zostaje tam, gdzie stuknięto, także po zmianie strony', () => {
    for (const [side, m] of [['R', 1], ['L', -1]] as const) { const p = tap(-0.137 * m, 0.455, 0.085), l = nearest(stage, p, side), id = l[0]!.id, k = { dots: { [id]: dotOf(p, l) } }; expect(spot(stage, k, id, side).at.distanceTo(p.at)).toBeLessThan(0.0005); expect(spot(stage, k, id, side === 'R' ? 'L' : 'R').at.x).toBeCloseTo(-p.at.x, 3); }
  });
});

describe('nowe miejsca a reguły', () => {
  const extra = PLACES.filter((p) => p.as);
  it.each(extra.map((p) => [p.id, p] as const))('%s: ma pytania bezpieczeństwa miejsca, od którego je bierze, i jakąś odpowiedź', (_, p) => {
    for (const q of [...p.as!, ...Object.keys(p.mix!)]) { expect(PLACE[q], q).toBeTruthy(); expect(PLACE[q]!.as, `${q} sam jest miejscem pośrednim`).toBeUndefined(); }
    const mine = new Set(gatesFor([p.id]).map((g) => g.id)); for (const g of p.as!.flatMap((q) => gatesFor([q]))) if (g.groups === 'all' || g.groups.includes(p.group)) expect(mine.has(g.id), g.id).toBe(true);
    expect(rank(newCase({ places: [p.id] })).length).toBeGreaterThan(0); expect(roots([p.id])).toContain(p.as![0]);
  });
  it('nazwy się nie powtarzają', () => { expect(new Set(PLACES.map((p) => p.name)).size).toBe(PLACES.length); });
  it('bok kolana biegacza: pasmo biodrowo-piszczelowe także wtedy, gdy palec trafił między miejsca', () => { for (const id of ['kolano-bok', 'kolano-bok-tyl', 'kolano-bok-dol', 'udo-bok-dol']) { const r = rank(newCase({ sport: 'bieganie', places: [id], spread: 'palec', onset: 'stopniowo', moves: ['z-gorki'], when: ['staly-dystans'] })); expect(r.slice(0, 2).map((x) => x.c.id), id).toContain('k-itb'); } });
  it('sąsiad tuż obok palca też się liczy', () => { const c = CONDITION['k-lakotka']!; expect(placeWeight(c, ['kolano-bok'], { 'kolano-bok': { at: [0, 0, 0], n: [0, 0, 1], also: ['szpara-boczna'] } })).toBeGreaterThan(placeWeight(c, ['kolano-bok'])); });
});
