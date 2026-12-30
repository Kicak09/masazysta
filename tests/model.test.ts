import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { base, decode, dirToScene, nearestSkin, through, toScene } from '../src/scene/body';
import { PLACES } from '../src/data/places';

const f = (n: string) => readFileSync(new URL(`../public/model/${n}`, import.meta.url));
const body = decode(JSON.parse(f('body.json').toString()), JSON.parse(f('points.json').toString()), new Uint8Array(inflateRawSync(f('body.bin'))));

describe('model anatomiczny', () => {
  it('dekoduje się w całości', () => { expect(body.parts.length).toBeGreaterThan(300); let ok = true; for (const c of [body.skin, body.muscle, body.bone]) for (const x of c.pos) if (!(x > -0.4 && x < 1.7)) ok = false; expect(ok).toBe(true); });
  it.each(Object.entries(body.marks.punkty))('pod palcem w punkcie %s jest właściwy mięsień', (_, p) => {
    const d = dirToScene(p.d), hits = through(body, toScene(p.s).addScaledVector(d, -0.002), d, ['muscle', 'vessel'], 0.14); const ids = hits.map((h) => body.parts[h.part]!.id);
    expect(ids, `kierunek nacisku mija mięsień, po drodze: ${ids.join()}`).toContain(p.m);
    // Tuż nad celem nie może leżeć nerw ani tętnica.
    const goal = hits.find((h) => body.parts[h.part]!.id === p.m)!; const danger = hits.filter((h) => ['nerw', 'tetnica', 'zyla'].includes(body.parts[h.part]!.kind) && h.dist < goal.dist).map((h) => body.parts[h.part]!.id); expect(danger).toEqual([]);
  });
  it.each(PLACES.map((p) => [p.id, p] as const))('miejsce %s leży na skórze', (_, p) => { const q = toScene(p.at), n = nearestSkin(body, q); expect(n.at.distanceTo(q), n.at.toArray().join()).toBeLessThan(0.022); });
  it('punkty nie leżą w strefach bez ucisku', () => {
    const bad: string[] = []; for (const [id, p] of Object.entries(body.marks.punkty)) for (const [z, s] of Object.entries(body.marks.strefy)) { if (z.slice(-1) !== id.slice(-1)) continue; const k = new THREE.Vector3(...p.q).distanceTo(new THREE.Vector3(...s.c)); if (k < s.r * 0.8) bad.push(`${base(id)} w ${base(z)} (${k.toFixed(0)} mm)`); }
    expect(bad).toEqual([]);
  });
});
