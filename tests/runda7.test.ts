import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { decode } from '../src/scene/body';
import { paint, split, type Patch } from '../src/scene/pola';
import { FIELDS, TWO } from '../src/data/przyczepy';
import { CLASSICS } from '../src/data/klasyczne';
import { classicClips } from '../src/motion/klasyczne';
import { solve } from '../src/motion/rig';
import { GATES } from '../src/data/gates';
import { PLACES } from '../src/data/places';
import { BONE, decide, newCase, rank } from '../src/engine/triage';
import { MUSCLES } from '../src/data';
import { EXTRAS } from '../src/data/dodatkowe';
import { EXERCISE, EXERCISES, fitted, PLANS, stagesFor, startAt, trialStage } from '../src/data/exercises';

const at = (f: string) => new URL(`../public/model/${f}`, import.meta.url); const body = decode(JSON.parse(readFileSync(at('body.json'), 'utf8')), JSON.parse(readFileSync(at('points.json'), 'utf8')), new Uint8Array(inflateRawSync(readFileSync(at('body.bin')))));
const out = new Float32Array(body.bone.pos.length / 3);

describe('pola przyczepów', () => {
  it.each(Object.keys(FIELDS))('%s: pole leży na kości i jest takie samo po obu stronach', (id) => { for (const k of ['a', 'b'] as const) for (const f of FIELDS[id]![k] ?? []) { const [r, l] = paint(body, out, (['R', 'L'] as const).map((side): Patch => ({ f, side, tone: 1 }))); expect(r, `${id}.${k} ${f.part}`).toBeGreaterThan(9); expect(l, `${id}.${k} ${f.part} lewa`).toBeGreaterThan(9); const p = body.parts[body.index.get(`${f.part}.R`) ?? body.index.get(f.part)!]!; if (f.near) expect(r! / p.v, 'pole to nie cała kość').toBeLessThan(0.75); } });
  it.each(Object.keys(TWO))('%s: dwa mięśnie w parze mają dwa odcienie', (id) => { const m = new Float32Array(body.muscle.pos.length / 3), p = body.parts[body.index.get(`${id}.R`)!]!; const c = split(body, m, `${id}.R`, TWO[id]!.seed)!; const n = m.slice(p.v0, p.v0 + p.v).reduce((a, b) => a + b, 0); expect(n / p.v).toBeGreaterThan(0.2); expect(n / p.v).toBeLessThan(0.8); expect(Math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1], c[0][2] - c[1][2])).toBeGreaterThan(0.004); });
});
describe('testy z zajęć', () => { it.each(CLASSICS.map((c) => c.id))('%s ma ruch bez skoków', (id) => { const l = classicClips(id); expect(l.length).toBeGreaterThan(0); for (const m of l) { let was = solve(m.pose(0)).p; for (let i = 1; i <= 120; i++) { const p = solve(m.pose((i % 120) / 120)).p; p.forEach((v, j) => expect(Math.hypot(v[0] - was[j]![0], v[1] - was[j]![1], v[2] - was[j]![2]), `${id} chwila ${i}`).toBeLessThan(0.09)); was = p; } } }); });
describe('próba wejściowa i etapy', () => {
  it('słaby wynik zaczyna od początku, a mocny nigdy nie otwiera skoków', () => { const l = Object.keys(PLANS).filter((c) => trialStage(c) > 0); expect(l).toContain('s-achilles-srodek'); expect(l).toContain('s-achilles-przyczep'); for (const c of l) { expect(startAt(c, 'malo')).toBe(0); for (const t of ['srednio', 'sporo', 'duzo'] as const) { const s = PLANS[c]![startAt(c, t)]!; expect(s.ex.some((e) => e.startsWith('skoki')), c).toBe(false); expect(s.ex).toContain(c === 'g-stozek' ? 'wioslowanie' : 'wspiecia-jedna'); if (c !== 'g-stozek') { const d = fitted(EXERCISE['wspiecia-jedna']!, c, t); expect(d.sets * d.reps!).toBe({ srednio: 15, sporo: 24, duzo: 32 }[t]); } } } });
  it('przyczep Achillesa: najpierw zatrzymania, nigdy z piętą poniżej stopnia', () => { const l = PLANS['s-achilles-przyczep']!; expect(l[0]!.ex).toEqual(['zatrzymanie-lydka']); expect(l.flatMap((x) => x.ex)).not.toContain('wspiecia-stopien'); expect(EXERCISE['zatrzymanie-lydka']!.sec).toBe(45); });
  it('ciągnięcie gumy jak w kraulu dostaje tylko pływak', () => { expect(stagesFor('g-stozek', 'plywanie')[1]!.ex).toContain('kraul-guma'); expect(stagesFor('g-stozek', 'biurko').flatMap((x) => x.ex)).not.toContain('kraul-guma'); });
});
describe('runda 8: ćwiczenia', () => {
  it('każdy świecący mięsień istnieje', () => { expect(EXERCISES.flatMap((e) => e.muscles.filter((m) => !MUSCLES.some((x) => x.id === m)).map((m) => `${e.id}: ${m}`))).toEqual([]); expect(Object.keys(FIELDS).filter((m) => ![...MUSCLES, ...EXTRAS].some((x) => x.id === m))).toEqual([]); });
  it('skoki na jednej nodze są osobnym etapem, a płaszczkowaty kończy na ugiętym kolanie jednonóż', () => { for (const l of Object.values(PLANS)) for (const s of l) if (s.ex.includes('skoki-jedna')) expect(s.ex).not.toContain('skoki'); for (const c of ['s-plaszczkowaty', 's-achilles-srodek', 's-achilles-przyczep']) expect(PLANS[c]!.flatMap((x) => x.ex)).toContain('wspiecia-ugiete-jedna'); });
});
describe('runda 8: wynik zgadza się z odpowiedziami', () => {
  const all = GATES.map((g) => g.id);
  it('przy biurku bez obciążania nogi nie ma pękniętej kości ani nocnego bólu', () => { for (const p of PLACES) for (const when of [[], ['pod-koniec'], ['ciagle'], ['po']]) for (const moves of [[], ['siedzenie']]) for (const sport of ['biurko', null] as const) { const c = decide(newCase({ sport, places: [p.id], onset: 'stopniowo', when, moves, clear: all })).top?.c; if (c) { expect(BONE.test(c.id), `${p.id} ${when} ${c.id}`).toBe(false); expect(c.id, `${p.id} ${when}`).not.toBe('g-krzyz-zapalny'); expect(['k-siodelko', 'k-rwa-kulszowa', 'g-krzyz-wyprost']).not.toContain(c.id); } } });
  it('kość wraca, gdy boli przy każdym kroku, a zapalny krzyż, gdy budzi w nocy', () => { expect(rank(newCase({ places: ['przodostopie'], moves: ['kazdy-krok'], signs: ['kosc'], onset: 'stopniowo' })).some((x) => BONE.test(x.c.id))).toBe(true); expect(rank(newCase({ places: ['kosc-krzyzowa'], when: ['noc', 'rano'] })).some((x) => x.c.id === 'g-krzyz-zapalny')).toBe(true); });
  it('płyn w kolanie odbiera plan biegania i masaż', () => { const k = newCase({ sport: 'bieganie', places: ['kolano-bok'], spread: 'palec', onset: 'stopniowo', moves: ['z-gorki', 'schody-dol'], when: ['staly-dystans'], signs: ['zmiana-treningu'], clear: all, tests: { 't-noble': 'tak' } }); expect(decide(k).kind).toBe('praca'); for (const x of [{ ...k, tests: { ...k.tests, 't-obrzek': 'tak' as const } }, { ...k, signs: [...k.signs, 'obrzek'] }]) { const v = decide(x); expect(v.fluid).toBe(true); expect(v.hands).toBe(false); expect(v.fit).not.toBe('mocno'); expect(v.soon).toBeDefined(); } });
});
