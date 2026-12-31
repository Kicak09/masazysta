import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { MUSCLES, POINT_MUSCLE, TESTS } from '../src/data';
import { EXTRAS, facts } from '../src/data/dodatkowe';
import { HOLD } from '../src/data/kosci';
import { after, NEW_BACK, pauseOf } from '../src/data/powrot';
import { selfFind } from '../src/data/sobie';
import { SOLO } from '../src/data/solotest';
import { search } from '../src/data/szukaj';
import { TEST_GLOW, TEST_PRO } from '../src/data/testy';
import { topAt, topOf } from '../src/engine/dawka';
import { decide, isBoth, plan, newCase, swollen, type Case } from '../src/engine/triage';
import { decode } from '../src/scene/body';

const f = (n: string) => readFileSync(new URL(`../public/model/${n}`, import.meta.url));
const body = decode(JSON.parse(f('body.json').toString()), JSON.parse(f('points.json').toString()), new Uint8Array(inflateRawSync(f('body.bin'))));
const MARK = new Set(Object.keys(JSON.parse(f('points.json').toString()).kosci)); const PART = new Set(body.parts.map((p) => p.id)), TEST = new Set(TESTS.map((t) => t.id)), MUSCLE = new Set(MUSCLES.map((m) => m.id));

describe('spuchnięta łydka', () => {
  const calf = (p: Partial<Case>) => newCase({ sport: 'bieganie', places: ['lydka-wewn'], signs: ['obrzek'], ...p });
  it.each<[string, Partial<Case>]>([['bez urazu', { onset: 'stopniowo' }], ['nagły początek, ale bez trzasku i siniaka', { onset: 'nagle' }]])('%s: bez rąk i dziś do lekarza', (_, p) => {
    const k = calf(p), v = decide(k); expect(swollen(k)).toBe(true); expect(v.hands).toBe(false); expect(plan(v)).toEqual([]);
  });
  it('trzask i siniak wskazują na uraz', () => { expect(swollen(calf({ onset: 'nagle', signs: ['obrzek', 'trzask', 'siniak'] }))).toBe(false); });
});

describe('powrót do sportu', () => {
  it('na najniższym stopniu zły trening daje przerwę, a drugi z rzędu odsyła do fizjoterapeuty', () => {
    const start = { ...NEW_BACK, picked: true, ready: [true, true, true] }; const one = after(start, 'troche', new Date().toISOString(), 8); expect(pauseOf(one)?.kind).toBe('tydzien');
    const two = after({ ...one, wait: null }, 'troche', new Date().toISOString(), 8); expect(pauseOf(two)?.kind).toBe('fizjo');
  });
});

describe('testy w pojedynkę i nazwy testów', () => {
  it.each(Object.keys(SOLO))('%s istnieje i mówi do jednej osoby', (id) => { expect(TEST.has(id)).toBe(true); expect(SOLO[id]!.how.length).toBeGreaterThan(1); for (const t of SOLO[id]!.how) expect(t).not.toMatch(/(^|\s)([Oo]soba|[Oo]sobę|[Oo]soby)(\s|,|\.)/); });
  it.each(Object.keys(TEST_PRO))('nazwa kliniczna %s prowadzi do testu', (id) => { expect(TEST.has(id)).toBe(true); });
  it.each(Object.entries(TEST_GLOW))('podświetlenie %s wskazuje mięśnie z modelu', (id, g) => { expect(TEST.has(id)).toBe(true); for (const x of g) expect([...PART].some((p) => p === x || p.startsWith(`${x}.`)), x).toBe(true); });
});

describe('dodatkowe karty anatomii', () => {
  it.each(EXTRAS.map((x) => [x.id, x] as const))('%s: punkt, sąsiad i przyczepy istnieją', (_, x) => {
    expect(POINT_MUSCLE[x.at], x.at).toBeTruthy(); expect(MUSCLE.has(x.near), x.near).toBe(true); for (const s of [x.from, x.to, x.nerve, x.does]) expect(s.length).toBeGreaterThan(3);
  });
  it('chwyty do szukania kości mają swoje miejsce na modelu', () => { for (const x of Object.keys(HOLD)) expect(MARK.has(`${x}.R`), x).toBeTruthy(); });
});

describe('siła nacisku i opis dla siebie', () => {
  it.each(MUSCLES.map((m) => [m.id, m] as const))('%s: punkt nigdy nie pozwala na więcej niż opis mięśnia', (_, m) => { for (const p of m.points) expect(topAt(m, p.id)).toBeLessThanOrEqual(topOf(m.press)); });
  it('w wersji dla siebie nikt nie mówi do „osoby”', () => { const bad = MUSCLES.flatMap((m) => m.find.map((x) => selfFind(x.t))).filter((t) => /(^|\s)([Oo]soba|[Oo]sobę)(\s|,|\.)/.test(t)); expect(bad).toEqual([]); });
});

describe('wyszukiwarka codziennym językiem', () => {
  it.each([['ból głowy', /poty|głow|napięci/i], ['boli mnie potylica', /poty|napięci|podpoty/i], ['zaciskam zęby', /żucia|żuchw|żwacz|szczęk/i], ['krzyż', /krzyż|lędźwi/i]])('%s', (q, want) => { const h = search(q); expect(h.length).toBeGreaterThan(0); expect(`${h[0]!.title} ${h[0]!.sub}`).toMatch(want); });
});

it('miejsca pośrodku ciała domyślnie znaczą obie strony', () => { expect(isBoth(newCase({ places: ['ledzwie'] }))).toBe(true); expect(isBoth(newCase({ places: ['rzepka'] }))).toBe(false); expect(isBoth(newCase({ places: ['rzepka'], both: true }))).toBe(true); });

describe('sprawdzian z mięśni', () => {
  it('każdy mięsień z puli ma przyczepy, także z dodatkowych kart', () => { for (const m of [...MUSCLES.filter((x) => !x.advanced && !x.look), ...EXTRAS]) { const s = facts(m.id); expect(s, m.id).toBeTruthy(); expect(Array.isArray(s.a) && Array.isArray(s.b) && s.from.length > 3 && s.to.length > 3, m.id).toBe(true); } });
});

describe('bok biodra biegacza w nocy', () => {
  const base: Partial<Case> = { sport: 'bieganie', places: ['biodro-bok'], onset: 'stopniowo', when: ['noc'], moves: ['stanie-jedna'], signs: ['zmiana-treningu'] };
  it.each([null, 'palec', 'dlon', 'linia'] as const)('boli tylko od leżenia na boku (%s): zwykły plan, bez SOR', (spread) => { for (const places of [['biodro-bok'], ['biodro-bok', 'rzepka'], ['biodro-bok-tyl'], ...(spread === 'dlon' ? [] : [['udo-bok-gora']])]) { // cała dłoń na górze uda może znaczyć kość udową, tam ostrożność zostaje
     const v = decide(newCase({ ...base, places, spread, night: 'bok' })); expect(v.kind, places.join()).toBe('praca'); expect(v.top!.c.id).toBe('k-kretarz'); } });
  it('w każdej pozycji albo przy lądowaniu: najpierw lekarz', () => { expect(decide(newCase({ ...base, night: 'kazda' })).kind).toBe('lekarz'); for (const m of ['ladowanie', 'kazdy-krok']) { const v = decide(newCase({ ...base, spread: 'dlon', night: 'bok', moves: ['stanie-jedna', m] })); expect(['lekarz', 'pilne'], m).toContain(v.kind); expect(v.hands).toBe(false); } });
});
