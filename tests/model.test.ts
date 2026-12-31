import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { base, decode, dirToScene, nearestSkin, through, toScene } from '../src/scene/body';
import { POINT_MUSCLE } from '../src/data';
import { PLACES } from '../src/data/places';

const f = (n: string) => readFileSync(new URL(`../public/model/${n}`, import.meta.url));
const body = decode(JSON.parse(f('body.json').toString()), JSON.parse(f('points.json').toString()), new Uint8Array(inflateRawSync(f('body.bin'))));

describe('model anatomiczny', () => {
  it('stuknięcie dokładnie w róg siatki nie przelatuje na drugą stronę ciała', () => { const { pos, idx } = body.skin; let bad = 0, all = 0; for (let i = 0; i < idx.length; i += 499 * 3) { const a = idx[i]! * 3, v = new THREE.Vector3(pos[a], pos[a + 1], pos[a + 2]), n = nearestSkin(body, v).n, h = through(body, v.clone().addScaledVector(n, 0.02), n.clone().negate(), ['skin'], 0.3)[0]; all++; if (!h || h.dist > 0.024) bad++; } expect(all).toBeGreaterThan(60); expect(bad).toBe(0); });
  it('dekoduje się w całości', () => { expect(body.parts.length).toBeGreaterThan(300); let ok = true; for (const c of [body.skin, body.muscle, body.bone]) for (const x of c.pos) if (!(x > -0.4 && x < 1.7)) ok = false; expect(ok).toBe(true); });
  it.each(Object.entries(body.marks.punkty))('pod palcem w punkcie %s jest właściwy mięsień', (_, p) => {
    const d = dirToScene(p.d), hits = through(body, toScene(p.s).addScaledVector(d, -0.002), d, ['muscle', 'vessel'], 0.14); const ids = hits.map((h) => body.parts[h.part]!.id);
    expect(ids, `kierunek nacisku mija mięsień, po drodze: ${ids.join()}`).toContain(p.m);
    // Tuż nad celem nie może leżeć nerw ani tętnica.
    const goal = hits.find((h) => body.parts[h.part]!.id === p.m)!; const danger = hits.filter((h) => ['nerw', 'tetnica', 'zyla'].includes(body.parts[h.part]!.kind) && h.dist < goal.dist).map((h) => body.parts[h.part]!.id); expect(danger).toEqual([]);
  });
  it.each(PLACES.map((p) => [p.id, p] as const))('miejsce %s leży na skórze', (_, p) => { const q = toScene(p.at), n = nearestSkin(body, q); expect(n.at.distanceTo(q), n.at.toArray().join()).toBeLessThan(0.022); });
  it('punkt leży po tej samej stronie ciała co mięsień', () => {
    expect(Object.entries(body.marks.punkty).filter(([id, p]) => (id.endsWith('.R') ? p.s[0]! : -p.s[0]!) > 2).map(([id]) => id)).toEqual([]);
  });
  it('blisko nerwu lub tętnicy: mięsień jest tylko do obejrzenia albo ma ostrzeżenie', () => {
    const run = body.parts.filter((x) => ['nerw', 'tetnica'].includes(x.kind)).map((x) => ({ id: x.id, p: body.vessel.pos.subarray(x.v0 * 3, (x.v0 + x.v) * 3) })); expect(run.length).toBeGreaterThan(20);
    const bad: string[] = [];
    for (const [id, p] of Object.entries(body.marks.punkty)) {
      const m = POINT_MUSCLE[base(id)]!; if (m.look) continue; const a = toScene(p.s), d = dirToScene(p.d), len = p.g / 1000 + 0.008; // nacisk może wejść jeszcze 8 mm za cel
      for (const r of run) { let best = 1; for (let i = 0; i < r.p.length; i += 3) { const x = r.p[i]! - a.x, y = r.p[i + 1]! - a.y, z = r.p[i + 2]! - a.z, t = Math.min(len, Math.max(0, x * d.x + y * d.y + z * d.z)); best = Math.min(best, Math.hypot(x - d.x * t, y - d.y * t, z - d.z * t)); }
        if (best < 0.003) bad.push(`${id}: ${r.id} ${(best * 1000).toFixed(0)} mm, za blisko`); else if (best < 0.01 && !/nerw|tętn|prąd|mrow/i.test(m.avoid)) bad.push(`${id}: ${r.id} ${(best * 1000).toFixed(0)} mm, brak ostrzeżenia`); }
    }
    expect(bad).toEqual([]);
  });
  it('punkty nie leżą w strefach bez ucisku', () => {
    const bad: string[] = []; for (const [id, p] of Object.entries(body.marks.punkty)) for (const [z, s] of Object.entries(body.marks.strefy)) { if (z.slice(-1) !== id.slice(-1)) continue; const k = new THREE.Vector3(...p.q).distanceTo(new THREE.Vector3(...s.c)); if (k < s.r * 0.8) bad.push(`${base(id)} w ${base(z)} (${k.toFixed(0)} mm)`); }
    expect(bad).toEqual([]);
  });
});
