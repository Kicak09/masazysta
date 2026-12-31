import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { decode } from '../src/scene/body';
import { paint, split, type Patch } from '../src/scene/pola';
import { FIELDS, TWO } from '../src/data/przyczepy';
import { CLASSICS } from '../src/data/klasyczne';
import { classicClips } from '../src/motion/klasyczne';
import { solve } from '../src/motion/rig';
import { EXERCISE, PLANS, stagesFor, startAt, trialStage } from '../src/data/exercises';

const at = (f: string) => new URL(`../public/model/${f}`, import.meta.url); const body = decode(JSON.parse(readFileSync(at('body.json'), 'utf8')), JSON.parse(readFileSync(at('points.json'), 'utf8')), new Uint8Array(inflateRawSync(readFileSync(at('body.bin')))));
const out = new Float32Array(body.bone.pos.length / 3);

describe('pola przyczepów', () => {
  it.each(Object.keys(FIELDS))('%s: pole leży na kości i jest takie samo po obu stronach', (id) => { for (const k of ['a', 'b'] as const) for (const f of FIELDS[id]![k] ?? []) { const [r, l] = paint(body, out, (['R', 'L'] as const).map((side): Patch => ({ f, side, tone: 1 }))); expect(r, `${id}.${k} ${f.part}`).toBeGreaterThan(9); expect(l, `${id}.${k} ${f.part} lewa`).toBeGreaterThan(9); const p = body.parts[body.index.get(`${f.part}.R`) ?? body.index.get(f.part)!]!; if (f.near) expect(r! / p.v, 'pole to nie cała kość').toBeLessThan(0.75); } });
  it.each(Object.keys(TWO))('%s: dwa mięśnie w parze mają dwa odcienie', (id) => { const m = new Float32Array(body.muscle.pos.length / 3), p = body.parts[body.index.get(`${id}.R`)!]!; const c = split(body, m, `${id}.R`, TWO[id]!.seed)!; const n = m.slice(p.v0, p.v0 + p.v).reduce((a, b) => a + b, 0); expect(n / p.v).toBeGreaterThan(0.2); expect(n / p.v).toBeLessThan(0.8); expect(Math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1], c[0][2] - c[1][2])).toBeGreaterThan(0.004); });
});
describe('testy z zajęć', () => { it.each(CLASSICS.map((c) => c.id))('%s ma ruch bez skoków', (id) => { const l = classicClips(id); expect(l.length).toBeGreaterThan(0); for (const m of l) { let was = solve(m.pose(0)).p; for (let i = 1; i <= 120; i++) { const p = solve(m.pose((i % 120) / 120)).p; p.forEach((v, j) => expect(Math.hypot(v[0] - was[j]![0], v[1] - was[j]![1], v[2] - was[j]![2]), `${id} chwila ${i}`).toBeLessThan(0.09)); was = p; } } }); });
describe('próba wejściowa i etapy', () => {
  it('słaby wynik zaczyna od początku, a mocny nigdy nie otwiera skoków', () => { const l = Object.keys(PLANS).filter((c) => trialStage(c) > 0); expect(l).toContain('s-achilles-srodek'); expect(l).toContain('s-achilles-przyczep'); for (const c of l) { expect(startAt(c, 'malo')).toBe(0); for (const t of ['srednio', 'duzo'] as const) { const s = PLANS[c]![startAt(c, t)]!; expect(s.ex.some((e) => e.startsWith('skoki')), c).toBe(false); expect(s.ex).toContain('wspiecia-jedna'); } } });
  it('przyczep Achillesa: najpierw zatrzymania, nigdy z piętą poniżej stopnia', () => { const l = PLANS['s-achilles-przyczep']!; expect(l[0]!.ex).toEqual(['zatrzymanie-lydka']); expect(l.flatMap((x) => x.ex)).not.toContain('wspiecia-stopien'); expect(EXERCISE['zatrzymanie-lydka']!.sec).toBe(45); });
  it('ciągnięcie gumy jak w kraulu dostaje tylko pływak', () => { expect(stagesFor('g-stozek', 'plywanie').at(-1)!.ex).toEqual(['kraul-guma']); expect(stagesFor('g-stozek', 'biurko').flatMap((x) => x.ex)).not.toContain('kraul-guma'); });
});
