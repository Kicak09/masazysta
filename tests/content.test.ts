import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONDITIONS, MUSCLES, POINT_MUSCLE, TESTS } from '../src/data';
import { PLACE, PLACES } from '../src/data/places';
import { MOVES, SIGNS, WHENS } from '../src/data/vocab';
import { EMOTIONS } from '../src/data/emotions';
import { EDGE, FLAT, STUDY } from '../src/data/nauka';
import { PART, PARTS } from '../src/data/grupy';
import { BONE } from '../src/data/atlas';
import { search } from '../src/data/szukaj';
import { emoClip, SOLO_CLIPS } from '../src/motion/solo';
import { TECHNIQUES } from '../src/data/techniques';
import { ZONES } from '../src/data/zones';
import { ROUTINES } from '../src/data/routines';
import { GATES } from '../src/data/gates';
import { JOINTS } from '../src/data/joints';
import { SOMATICS } from '../src/data/somatics';
import { GEAR, GEAR_FOR, GEAR_NEVER } from '../src/data/gear';

const MODEL = new Set((JSON.parse(readFileSync(new URL('../public/model/body.json', import.meta.url), 'utf8')) as { parts: [string][] }).parts.map((x) => x[0]));
const P = JSON.parse(readFileSync(new URL('../public/model/points.json', import.meta.url), 'utf8')) as { punkty: Record<string, { m: string }>; kosci: Record<string, unknown>; strefy: Record<string, unknown> };
const has = (o: Record<string, unknown>, id: string) => `${id}.R` in o;
const ids = (l: { id: string }[]) => new Set(l.map((x) => x.id));
const moves = ids(MOVES), whens = ids(WHENS), signs = ids(SIGNS), tests = ids(TESTS), zones = ids(ZONES);
const uniq = (l: { id: string }[]) => expect(l.length, 'powtórzone id: ' + l.map((x) => x.id).filter((x, i, a) => a.indexOf(x) !== i).join()).toBe(ids(l).size);
const missing = (l: string[] | undefined, ok: (s: string) => boolean) => (l ?? []).filter((x) => !ok(x));

describe('treść', () => {
  it('identyfikatory są unikalne', () => { [MUSCLES, CONDITIONS, TESTS, PLACES, EMOTIONS, TECHNIQUES, ZONES, ROUTINES, GATES].forEach(uniq); });
  it.each(MUSCLES.map((m) => [m.id, m] as const))('mięsień %s', (_, m) => {
    expect(m.points.length).toBeGreaterThan(0);
    for (const p of m.points) { expect(has(P.punkty, p.id), p.id).toBe(true); expect(P.punkty[`${p.id}.R`]!.m.split('.')[0], p.id).toBe(m.id); expect(missing(p.refers, (x) => x in PLACE), p.id).toEqual([]); }
    expect(missing(m.find.flatMap((f) => (f.on ? [f.on] : [])), (x) => has(P.kosci, x))).toEqual([]);
    expect(missing(m.zones, (x) => has(P.strefy, x))).toEqual([]);
    expect(m.sec).toBeGreaterThan(9); expect(m.done.length).toBeGreaterThan(1); expect(m.find.length).toBeGreaterThan(1);
  });
  it.each(CONDITIONS.map((c) => [c.id, c] as const))('problem %s', (_, c) => {
    expect(missing(Object.keys(c.places), (x) => x in PLACE)).toEqual([]);
    expect(missing(c.moves, (x) => moves.has(x))).toEqual([]); expect(missing(c.when, (x) => whens.has(x))).toEqual([]); expect(missing(c.signs, (x) => signs.has(x))).toEqual([]);
    expect(missing(Object.keys(c.tests ?? {}), (x) => tests.has(x))).toEqual([]);
    expect(missing(c.hands, (x) => has(P.punkty, x))).toEqual([]);
    if (c.massage === 'nie') expect(c.hands).toEqual([]); else expect(c.hands.length).toBeGreaterThan(0);
    if (c.urgency === 'teraz' || c.urgency === 'dzis') expect(c.massage, 'pilne nie dostaje masażu').toBe('nie');
    expect(c.now.length).toBeGreaterThan(0);
    if (c.urgency === 'sam') expect(c.fix.length, 'brakuje: co to naprawi na dłużej').toBeGreaterThan(0);
    // Ujemny domowy test nie może zdejmować podejrzenia czegoś groźnego.
    if (c.urgency !== 'sam') for (const [t, [, neg]] of Object.entries(c.tests ?? {})) expect(neg, `${t} nie może odejmować`).toBeGreaterThanOrEqual(0);
  });
  it.each(TESTS.map((t) => [t.id, t] as const))('test %s', (_, t) => { expect(t.focus in PLACE, t.focus).toBe(true); expect(t.how.length).toBeGreaterThan(0); });
  it.each(EMOTIONS.map((e) => [e.id, e] as const))('emocja %s', (_, e) => {
    expect(missing([...e.felt, ...e.muscle, ...e.tradition, ...(e.cool ?? []), ...e.steps.map((s) => s.place)], (x) => x in PLACE)).toEqual([]); expect(e.steps.length).toBeGreaterThan(1);
    // W pojedynkę też jest plan, i każdy krok widać w ruchu.
    expect(e.solo.length).toBeGreaterThan(1); expect(missing(e.solo.map((s) => s.place), (x) => x in PLACE)).toEqual([]); expect(missing([...e.solo.map((s) => s.clip), ...e.steps.flatMap((s) => (s.clip ? [s.clip] : []))], (x) => !!emoClip(x))).toEqual([]);
  });
  it('kłopoty z gardłem, sercem i myśli o śmierci zatrzymują plan na emocje', () => {
    const ask = (id: string) => EMOTIONS.find((e) => e.id === id)!.ask ?? []; expect(ask('gula').some((a) => a.now)).toBe(true); expect(ask('gula').length).toBeGreaterThan(2); expect(ask('lek').some((a) => a.now)).toBe(true);
    for (const id of ['smutek', 'wstyd', 'wina', 'samotnosc', 'bezradnosc', 'trauma']) expect(ask(id).some((a) => a.then.includes('116 123')), id).toBe(true);
    const used = new Set(EMOTIONS.flatMap((e) => [...e.solo.map((s) => s.clip), ...e.steps.map((s) => s.clip)])); expect(SOLO_CLIPS.filter((c) => !used.has(c)), 'ruch, którego nikt nie zobaczy').toEqual([]);
  });
  it('każdy mięsień ma kartę na zajęcia, a jej kości są na modelu', () => {
    expect(Object.keys(STUDY).sort()).toEqual(MUSCLES.map((m) => m.id).sort()); const part = (b: string) => MODEL.has(b) || MODEL.has(`${b}.R`);
    for (const [id, s] of Object.entries(STUDY)) { expect(missing([...s.a, ...s.b], part), id).toEqual([]); expect([s.from, s.to, s.nerve].filter((x) => /\.$/.test(x)), `${id}: kropka dostawia się sama`).toEqual([]); }
    expect(missing([...Object.keys(EDGE), ...Object.keys(FLAT)], (b) => b in BONE)).toEqual([]); expect(MUSCLES.filter((m) => /m\. |mm\. /.test(m.lat))).toEqual([]);
    expect(PARTS.slice(0, -1).flatMap((p) => p.ids).filter((x) => !MUSCLES.some((m) => m.id === x))).toEqual([]); expect(PART('occipitalis')).toBe(0);
  });
  it.each([['wyrostek kolczysty C7', 'c7'], ['guzek kości łódkowatej', 'lodkowata'], ['PSIS', 'kolec-tylny'], ['ASIS', 'kolec-przedni'], ['guzek piszczeli', 'guzowatosc'], ['flexor carpi ulnaris', 'flexores-carpi'], ['ból łydki xyz', 'lydka-wewn']] as const)('wyszukiwarka zna „%s”', (q, id) => { expect(search(q).map((h) => h.id)).toContain(id); });
  it.each(TECHNIQUES.map((t) => [t.id, t] as const))('technika %s', (_, t) => { expect(has(P.punkty, t.demo.point), t.demo.point).toBe(true); });
  it.each(ROUTINES.map((r) => [r.id, r] as const))('rozluźnianie %s', (_, r) => { expect(missing(r.steps.flatMap((s) => (s.point ? [s.point] : [])), (x) => has(P.punkty, x))).toEqual([]); });
  it('sprzęt wskazuje istniejące mięśnie', () => {
    uniq(GEAR); const mus = ids(MUSCLES), gear = ids(GEAR); if (!mus.size) return;
    expect([...Object.keys(GEAR_FOR), ...Object.keys(GEAR_NEVER)].filter((m) => !mus.has(m))).toEqual([]);
    for (const [m, l] of Object.entries(GEAR_FOR)) { expect(missing(l.map((x) => x.gear), (x) => gear.has(x)), m).toEqual([]); }
    // Na szyi z przodu i przy żuchwie nie ma miejsca dla pistoletu, baniek ani noży.
    for (const m of ['scm', 'scaleni', 'suboccipitales', 'psoas', 'popliteus']) expect((GEAR_FOR[m] ?? []).filter((x) => ['pistolet', 'banki', 'noze', 'walek'].includes(x.gear)).map((x) => x.gear), m).toEqual([]);
  });
  it.each(JOINTS.map((j) => [j.id, j] as const))('staw %s', (_, j) => {
    expect(j.place in PLACE).toBe(true); for (const b of [j.hold, j.move]) expect(MODEL.has(`${b}.R`) || MODEL.has(b), b).toBe(true);
    if (CONDITIONS.length) expect(missing(j.conditions, (x) => CONDITIONS.some((c) => c.id === x))).toEqual([]);
    expect(Math.hypot(...j.glide)).toBeGreaterThan(0.5); expect(j.stop.length).toBeGreaterThan(0);
    if (['kark', 'szyja-bok', 'podstawa-czaszki', 'szyja-przod'].includes(j.place)) expect(j.who, 'szyja: nigdy na drugiej osobie').not.toBe('para');
  });
  it('miejsca tylko do obejrzenia: nic nie prowadzi tam do pracy dłońmi', () => {
    const look = MUSCLES.filter((m) => m.look), pts = new Set(look.flatMap((m) => m.points.map((p) => p.id)));
    for (const id of ['scm', 'popliteus']) expect(look.map((m) => m.id), 'naczynia i nerwy, brak dowodów').toContain(id);
    expect(CONDITIONS.flatMap((c) => c.hands.filter((p) => pts.has(p)).map((p) => `${c.id}: ${p}`))).toEqual([]);
    expect(TECHNIQUES.filter((t) => pts.has(t.demo.point)).map((t) => t.id)).toEqual([]);
    expect(ROUTINES.flatMap((r) => r.steps.filter((s) => pts.has(s.point ?? '')).map((s) => `${r.id}: ${s.point}`))).toEqual([]);
    expect(look.filter((m) => GEAR_FOR[m.id]?.length).map((m) => m.id)).toEqual([]);
  });
  it('metody somatyczne mają unikalne id', () => { uniq(SOMATICS); });
  it('strefy mają opis i odwrotnie', () => { if (ZONES.length) { expect([...zones].filter((z) => !has(P.strefy, z))).toEqual([]); expect(Object.keys(P.strefy).filter((k) => k.endsWith('.R') && !zones.has(k.slice(0, -2)))).toEqual([]); } });
});

describe('dawka zależna od bólu', () => {
  it('lekki plan nigdy nie pozwala na siłę ani czas jak przy zdrowym mięśniu', async () => {
    const { doseFor, topOf } = await import('../src/engine/dawka'); let n = 0;
    for (const c of CONDITIONS.filter((x) => x.massage !== 'nie')) for (const p of c.hands) { const m = POINT_MUSCLE[p]!; if (m.look) continue; const d = doseFor(c, m); expect(d.top, `${c.id} ${p}`).toBeLessThanOrEqual(topOf(m.press)); if (c.massage !== 'lekko') { expect(d.press).toBe(m.press); continue; } n++; expect(d.top, `${c.id} ${p}`).toBeLessThanOrEqual(4); expect(d.sec, `${c.id} ${p}`).toBeGreaterThanOrEqual(15); expect(d.sec, `${c.id} ${p}`).toBeLessThanOrEqual(120); expect(Math.max(...[...d.press.matchAll(/(\d)(?:\/10| na 10)/g)].map((x) => +x[1]!), 0), `${c.id} ${p}: ${d.press}`).toBeLessThanOrEqual(d.top); }
    expect(n).toBeGreaterThan(80);
  });
  it('technika na stawie zaczyna się od pytania, kiedy jej nie robić', async () => { const { notNow } = await import('../src/engine/przeciw'); for (const j of JOINTS.filter((x) => x.who !== 'fizjo')) { const l = notNow(j.stop); expect(l.length, j.id).toBeGreaterThan(1); expect(l.join(' '), j.id).not.toMatch(/puść od razu/); } });
});
