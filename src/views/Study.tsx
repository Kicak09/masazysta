import { useEffect, useMemo, useState } from 'react';
import type { Side } from '../types';
import { MUSCLE, MUSCLES } from '../data';
import { BONES, SPINE, type BoneArea } from '../data/atlas';
import { EXTRA, EXTRAS, facts } from '../data/dodatkowe';
import { PART, PARTS } from '../data/grupy';
import { EDGE, FLAT, ROOTS_NOTE, STUDY } from '../data/nauka';
import { MUSCLE_CHECK } from '../motion/checks';
import { nearLine } from '../engine/linia';
import { go, useApp } from '../hooks/app';
import { useStage } from '../hooks/stage';
import { EMPTY as BARE } from '../scene/empty';
import type { BodyPose, Stage } from '../scene/stage';
import { studyNames } from '../hooks/nazwy';
import { endsOf, lump, Player, spotsOf, type PStep } from '../components/Player';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { Icon, Items, low, Note, Page, Row, Star, plural } from '../components/ui';
import { prosto } from '../data/nazwy';

type V = ReturnType<Stage['point']>['s'];
const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** Karty z okolicy: mięśnie z pracą rękami, a zaraz za nimi te tylko do nauki. */
const cards = (n: number): { id: string; pl: string; lat: string }[] => MUSCLES.filter((m) => PART(m.id) === n).flatMap((m) => [m, ...EXTRAS.filter((x) => x.near === m.id)]);
const areaOf = (id: string) => PART(EXTRA[id]?.near ?? id);
/** Mięśnie podeszwy widać tylko od spodu stopy, więc osoba leży na brzuchu. */
const SOLE = new Set(['fibulares', 'quadratus-plantae', 'flexor-digitorum-brevis', 'flexor-hallucis-brevis']);
/* ---------- karty „Na zajęcia” ---------- */
export const StudyList = () => { studyNames(); return <Page title="Na zajęcia" lead="Przyczepy, nerw i czynność każdego mięśnia. Kości początku i końca świecą na modelu." back="/wiecej">
  <Card><Row href="/cwicz" title="Sprawdź się" sub="Seria 10 pytań: pokaż, nazwij albo zgadnij po przyczepach" /></Card>
  {PARTS.map((p, n) => <div key={p.name}><h2 className="mt-6 mb-2 text-xl">{p.name}</h2><Card>{cards(n).map((m) => <Row key={m.id} href={`/nauka/${m.id}`} title={m.pl} sub={cap(m.lat)} />)}</Card></div>)}</Page>; };
const Fact = ({ t, dot, children }: { t: string; dot?: string; children: React.ReactNode }) => <div className="border-b border-line py-2.5 last:border-b-0"><dt className="flex items-center gap-2 text-base font-semibold text-mute">{dot && <i className="size-4 rounded-full" style={{ background: dot }} />}{t}</dt><dd>{children}</dd></div>;
/** Zakryta odpowiedź: najpierw powiedz z pamięci, potem odsłoń. */
function Cover({ t, children }: { t: string; children: React.ReactNode }) { const [on, setOn] = useState(false); return <button type="button" aria-expanded={on} className="block w-full border-b border-line py-3 text-left last:border-b-0" onClick={() => setOn(!on)}><span className="flex items-center justify-between font-semibold">{t}{!on && <span className="text-base text-main">Odsłoń</span>}</span>{on && <span className="mt-1 block">{children}</span>}</button>; }
export function StudyCard({ id }: { id: string }) {
  const own = MUSCLE[id], x = EXTRA[id], m = (own ?? x)!, s = (STUDY[id] ?? x)!, at = own ? own.points[0]!.id : x!.at, kind = own ? MUSCLE_CHECK[id] : undefined, list = useMemo(() => cards(areaOf(id)), [id]), next = list[(list.findIndex((x) => x.id === id) + 1) % list.length]!; const [side, setSide] = useState<Side>('R');
  const steps = useMemo<PStep[]>(() => { const ends = { a: s.a, b: s.b, id }, pose: BodyPose = SOLE.has(id) ? 'brzuch' : 'stoi'; return [
    { t: m.pl, pose, at, view: 'kosci', ends, body: <><dl><Fact t="Przyczep początkowy" {...(s.a.length ? { dot: '#db6b0f' } : {})}>{s.from}.</Fact><Fact t="Przyczep końcowy" {...(s.b.length ? { dot: '#0f766e' } : {})}>{s.to}.</Fact><Fact t="Unerwienie">{s.nerve}.</Fact><Fact t="Czynność">{s.does}</Fact></dl>{s.tip && <Note tone="main" title="Warto pamiętać">{s.tip}</Note>}<p className="text-base text-mute">{ROOTS_NOTE}</p></> },
    ...(own && kind ? [{ t: 'Zobacz go w pracy', pose: own.pose, at, view: 'miesnie' as const, check: { kind, bare: true as const, ...(kind === 'spokoj' ? { say: ['Napnij', 'Rozluźnij'] as [string, string] } : {}) }, body: <><p><b>{m.pl}.</b> {s.does}</p><p><b>Pod palcem.</b> {own.check}</p></> }] : []),
    { t: 'Powiedz z pamięci', pose, at, view: 'miesnie', ends: { a: [], b: [], id }, body: <><p className="text-lg font-semibold">{m.pl}</p><div>{([['Przyczep początkowy', s.from], ['Przyczep końcowy', s.to], ['Unerwienie', s.nerve], ['Czynność', s.does]] as const).map(([t, x]) => <Cover key={`${id}-${t}`} t={t}>{x}</Cover>)}</div>{!own ? <p className="text-base text-mute">Tego mięśnia nie pokazuję do ucisku. Jest tylko do nauki.</p> : !own.look && <a className="btn btn-quiet w-full" href={`#/punkt/${at}/R/gabinet`}>Znajdź go palcem</a>}</> },
  ]; }, [id, m, s, at]); // eslint-disable-line
  return <Player id={`nauka-${id}`} title="Na zajęcia" sub={<><p className="lat text-lg">{m.lat}</p>{own && <Star id={`m:${id}`} />}</>} steps={steps} side={side} onSide={setSide} back={{ href: '/nauka', label: 'Na zajęcia' }} next={{ href: `/nauka/${next.id}`, label: 'Następny' }} />;
}

/* ---------- sprawdzian ---------- */
/** Zdanie o tym, dokąd przesunąć palec: w układzie ciała, bez „lewo/prawo”. */
function wayTo(from: V, to: V): string {
  const up = (to.y - from.y) * 100, side = (Math.abs(to.x) - Math.abs(from.x)) * 100, front = (to.z - from.z) * 100, foot = to.y < 0.1; const w: string[] = [];
  if (Math.abs(up) > (foot ? 1.5 : 1.2)) w.push(foot ? (up > 0 ? 'w stronę grzbietu stopy' : 'w stronę podeszwy') : up > 0 ? 'w stronę głowy' : 'w stronę stóp'); if (Math.abs(front) > (foot ? 1.2 : 2.5)) w.push(foot ? (front > 0 ? 'w stronę palców' : 'w stronę pięty') : front > 0 ? 'do przodu' : 'do tyłu'); if (Math.abs(side) > 1.2) w.push(side > 0 ? 'na zewnątrz' : 'do środka ciała');
  return w.length > 1 ? `${w.slice(0, -1).join(', ')} i ${w.at(-1)}` : w[0] ?? 'odrobinę obok';
}
type What = 'miesnie' | 'kosci'; type Mode = 'pokaz' | 'kolo' | 'nazwij' | 'przyczepy'; type Say = 'pl' | 'lat' | 'pot';
interface Ask { id: string; area: number; name: string; plain: string; lat: string; pose: BodyPose; at: (st: Stage, s: Side) => { point: string; at: V; q: V }[]; hint: string[]; sure: string; href: (point: string, s: Side) => string; hrefText: string; look?: true; part: ((s: Side) => string) | null }
const BONE_GROUPS: { name: string; areas: BoneArea[] }[] = [{ name: 'Głowa i szyja', areas: ['glowa'] }, { name: 'Kręgosłup i łopatka', areas: ['plecy'] }, { name: 'Klatka i brzuch', areas: ['przod'] }, { name: 'Bark i ręka', areas: ['bark', 'reka'] }, { name: 'Miednica i biodro', areas: ['miednica'] }, { name: 'Kolano', areas: ['kolano'] }, { name: 'Kostka i stopa', areas: ['stopa'] }];
const ASKS: Record<What, Ask[]> = {
  miesnie: MUSCLES.filter((m) => !m.advanced && !m.look).map((m) => ({ id: m.id, area: PART(m.id), name: m.pl, plain: prosto(m.id), lat: m.lat, pose: m.pose, at: (st, s) => m.points.map((p) => { const x = st.point(p.id, s); return { point: p.id, at: x.s, q: x.q }; }), hint: m.find.map((f) => f.t), sure: m.check, href: (p, s) => `/punkt/${p}/${s}/gabinet`, hrefText: 'Pokaż, jak pracować', part: (s: Side) => `${m.id}.${s}` } as Ask)).concat(EXTRAS.map((x) => ({ id: x.id, area: areaOf(x.id), name: x.pl, plain: x.pl, lat: x.lat, pose: 'stoi', at: (st, s) => { const p = st.point(x.at, s); return [{ point: x.at, at: p.s, q: p.q }]; }, hint: [], sure: x.tip ?? x.does, href: () => `/nauka/${x.id}`, hrefText: 'Otwórz kartę', look: true, part: (s) => `${x.id}.${s}` }))),
  kosci: BONES.filter((b) => b.area !== 'tetno' && !['ogonowa', 'lonowa'].includes(b.id)).map((b) => ({ id: b.id, area: BONE_GROUPS.findIndex((g) => g.areas.includes(b.area)), name: b.pro ?? b.name, plain: b.name, lat: b.lat, pose: b.id === 'guz-pietowy' ? 'plecy' : 'stoi', at: (st, s) => { const x = st.boneAt(b.id, s); return [{ point: b.id, at: x.at, q: x.q }]; }, hint: b.find, sure: b.move?.[1] ?? b.feel, href: (p) => `/kosci/${p}`, hrefText: 'Pokaż drogę palca', part: null })),
};
const GROUPS: Record<What, string[]> = { miesnie: PARTS.map((p) => p.name), kosci: BONE_GROUPS.map((g) => g.name) };
const LEN = 10, EXAM = 15; const shuffle = <T,>(l: T[]): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };
interface Res { again?: true; ok: boolean; cm: number; point: string; side: Side; way: string; on: boolean; said?: string; pass?: true; deep?: true; vert?: string }
const VERT = SPINE.map((v) => v.id);
const keep = { mode: 'pokaz' as Mode, say: 'pl' as Say, area: { miesnie: -1, kosci: -1 } };   // wybór zostaje między seriami

/** Sprawdzian: seria pytań z wybranej okolicy. Pokaż palcem, nazwij podświetlone albo zgadnij po przyczepach. */
export function Practice({ what }: { what: What }) {
  const { stage } = useStage(); const [mode, setMode0] = useState<Mode>(what === 'kosci' && keep.mode === 'przyczepy' ? 'pokaz' : keep.mode), [say, setSay0] = useState<Say>(keep.say), [area, setArea0] = useState(keep.area[what]);
  const [set, setSet] = useState<Ask[] | null>(null), [n, setN] = useState(0), [res, setRes] = useState<Res | null>(null), [bad, setBad] = useState<Ask[]>([]), [good, setGood] = useState(0), [help, setHelp] = useState(false), [miss, setMiss] = useState('');
  const setMode = (m: Mode) => { keep.mode = m; setMode0(m); }, setSay = (x: Say) => { keep.say = x; setSay0(x); }, setArea = (x: number) => { keep.area[what] = x; setArea0(x); };
  const { state } = useApp(), pre = what === 'kosci' ? 'k:' : 'm:', mine = ASKS[what].filter((a) => state.mine.includes(pre + a.id)); const [near, setNear] = useState(false);
  const pool = useMemo(() => (area === -2 ? mine : ASKS[what].filter((a) => area < 0 || a.area === area)).filter((a) => (say !== 'lat' || !a.id.startsWith('szpara')) && !(a.look && (mode === 'pokaz' || mode === 'kolo'))), [what, area, say, mode, state.mine]), m = set?.[n], over = !!set && !m;
  const tap = mode === 'pokaz' || mode === 'kolo', many = mode === 'kolo' ? EXAM : LEN; const start = (l: Ask[]) => { setSet(shuffle(l).slice(0, many)); setN(0); setRes(null); setBad([]); setGood(0); setHelp(false); setMiss(''); setNear(false); };
  /** Mięsień na modelu. Przepona jest jedna, bez strony lewej i prawej. */
  const piece = (a: Ask, side: Side) => (a.part ? stage!.part(a.id, side) : null);
  const out = (a: Ask, side: Side) => { const p = a.at(stage!, side)[0]!; return p.at.clone().sub(p.q).normalize(); };
  const title = (a: Ask) => (mode === 'kolo' ? a.name : say === 'lat' ? cap(a.lat) : say === 'pot' ? a.plain : a.name);
  const four = useMemo(() => { if (!m || tap) return []; const near = ASKS[what].filter((a) => a.id !== m.id && a.area === m.area), rest = ASKS[what].filter((a) => a.id !== m.id && a.area !== m.area); return shuffle([m, ...[...shuffle(near), ...shuffle(rest)].slice(0, 3)]); }, [m, mode, what]);
  useEffect(() => { if (!stage) return; if (!m) { stage.set({ ...BARE, pose: 'stoi' }); stage.look({ at: stage.place('klatka', 'R').at.clone().setX(0).setY(0.95), d: 2.9, az: 18, el: 6 }); return; }
    const p = m.at(stage, 'R')[0]!, d = p.q.clone().sub(p.at).normalize().negate(), part = piece(m, 'R'); if (res) return;
    if (tap) { stage.set({ ...BARE, pose: 'stoi' }); stage.look({ at: p.at.clone().set(0, 0.93, 0), d: 3.15, az: 24, el: 5 }); return; }   // zawsze ten sam start: kamera nie zdradza, z której strony szukać
    if (part) { const e = stage.extent(part), s = facts(m.id), E = endsOf(stage, { a: s.a, b: s.b, id: m.id }, 'R'), ends = mode === 'przyczepy'; stage.set({ ...BARE, pose: 'stoi', hands: false, layer: ends ? 4 : stage.layerOf(part), glow: ends ? [] : [part], ...(ends ? { held: E.a, bones: E.b, patches: E.patches, pins: spotsOf(stage, m.id, 'R', false).pins } : {}) }); stage.look({ at: e.c, n: d, d: Math.max(0.6, Math.min(2.4, e.r * 4.2)) }); }
    else { stage.set({ ...BARE, pose: m.pose, layer: 4, hands: false, marks: [], labels: [{ at: p.at, text: 'Co to jest?' }], pins: [{ at: p.at, q: p.q, color: '#c2362b' }] }); stage.look({ at: p.at, n: d, d: 0.95 }); }
  }, [stage, m, mode, res]);
  useEffect(() => { if (!stage) return; stage.onPick = (x) => { if (!x || res || !m || !tap) return; const side: Side = x.at.x <= 0 ? 'R' : 'L'; if (!stage.near) { stage.zoomTo(x.at); setNear(true); return; } const best = m.at(stage, side).map((p) => ({ ...p, cm: p.at.distanceTo(x.at) * 100 })).sort((a, b) => a.cm - b.cm)[0]!;
    // Długa kość: liczy się najbliższe miejsce krawędzi, nie jej środek.
    const line = EDGE[m.id]; if (line) { const e = nearLine(line.map((p) => stage.mm(p, side)), x.at); if (e.d * 100 < best.cm) { best.cm = e.d * 100; best.at = e.at; best.q = e.at; } }
    const bare = (u: { id: string }) => u.id.replace(/\.[LR]$/, ''), mus = x.under.filter((u) => stage.isMuscle(u.id)), inside = !!m.part && mus.some((u) => bare(u) === m.id);
    // Mięsień głęboki liczy się tylko tam, gdzie naprawdę się go wymacuje: pod jedną warstwą i blisko miejsca pracy.
    const reach = inside && (bare(mus[0]!) === m.id || best.cm <= 4); const flat = FLAT[m.id], on = m.part ? reach : !!flat && x.under.some((u) => u.id.replace(/\.[LR]$/, '') === flat && u.depth < 0.03); if (on && !m.part) { best.cm = 0; best.at = x.at.clone(); }
    // Kolce kręgów leżą co 1,5–3 cm, więc liczy się ten najbliższy palca, nie sama odległość.
    const k = VERT.indexOf(m.id), hit = k < 0 ? -1 : VERT.map((id, i) => ({ i, d: stage.boneAt(id, side).at.distanceTo(x.at) })).sort((a, b) => a.d - b.d)[0]!.i, off = k >= 0 && hit !== k && best.cm < 12 ? hit - k : 0;
    const ok = !off && (on || best.cm <= (what === 'kosci' ? 1.6 : 2)); const vert = off ? `To ${SPINE[hit]!.name}, ${Math.abs(off) === 1 ? 'jeden kolec' : `${Math.abs(off)} ${Math.abs(off) < 5 ? 'kolce' : 'kolców'}`} ${off > 0 ? 'za nisko' : 'za wysoko'}` : '';
    if (!ok && !miss && mode === 'pokaz') { setMiss(vert ? `${vert}. Popraw palec.` : inside ? 'Mięsień tu jest, ale za głęboko, żeby go wymacać. Poszukaj, gdzie wychodzi pod skórę.' : best.cm < 5 ? `Blisko: jeszcze ${Math.max(1, Math.round(best.cm))} cm. Przesuń palec ${wayTo(x.at, best.at)}.` : 'Jeszcze nie tu. Możesz oddalić i zacząć od nowa.'); stage.set({ pins: [{ at: x.at, q: x.at, color: '#c2362b' }], labels: [{ at: x.at, text: 'Twój palec', tone: 'stop' }] }); return; }
    setRes({ ok, cm: best.cm, point: best.point, side, on, way: wayTo(x.at, best.at), ...(miss ? { again: true as const } : {}), ...(inside && !ok ? { deep: true as const } : {}), ...(vert ? { vert } : {}) }); if (ok && miss) setBad((b) => [...b, m]); else if (ok) setGood((g) => g + 1); else setBad((b) => [...b, m]);
    const part = piece(m, side), bone = part ? null : stage.boneAt(m.id, side).part; stage.set({ layer: part ? stage.layerOf(part) : 4, glow: part ? [part] : [], bones: bone && !lump(bone) ? [bone] : [], only: !!part, marks: [], pins: [{ at: x.at, q: x.at, color: ok ? '#0f766e' : '#c2362b' }, { at: best.at, q: best.q, color: '#0f766e' }], labels: [{ at: x.at, text: 'Twój palec', tone: ok ? 'ok' : 'stop' }, ...(best.cm > 1 ? [{ at: best.at, text: what === 'kosci' ? title(m) : 'Miejsce pracy', tone: 'ok' as const }] : [])] }); stage.look({ at: best.at.clone().lerp(x.at, best.cm < 12 ? 0.5 : 0), n: out(m, side), d: best.cm < 12 ? 0.85 : 1 }); }; return () => { stage.onPick = null; }; }, [stage, m, res, mode, say, miss]); // eslint-disable-line
  const answer = (a: Ask) => { if (!m || res || !stage) return; const ok = a.id === m.id, part = m.part?.('R'); setRes({ ok, cm: 0, point: m.at(stage, 'R')[0]!.point, side: 'R', on: true, way: '', said: a.id }); if (ok) setGood(good + 1); else setBad([...bad, m]); if (part && mode === 'przyczepy') stage.set({ glow: [part], labels: [{ at: m.at(stage, 'R')[0]!.q, text: title(m), tone: ok ? 'ok' : 'stop' }] }); if (!part) stage.set({ labels: [{ at: m.at(stage, 'R')[0]!.at, text: title(m), tone: ok ? 'ok' : 'stop' }] }); };
  /** „Nie wiem”: najpierw miejsce i nazwa na modelu, dopiero potem następne pytanie. */
  const reveal = () => { if (!m || res || !stage) return; const p = m.at(stage, 'R')[0]!, part = piece(m, 'R'), bone = part ? null : stage.boneAt(m.id, 'R').part; setRes({ ok: false, cm: 0, point: p.point, side: 'R', on: true, way: '', pass: true }); setBad([...bad, m]); if (mode === 'przyczepy') { if (part) stage.set({ glow: [part], labels: [{ at: p.q, text: title(m), tone: 'ok' }] }); return; }
    stage.set({ pose: tap ? 'stoi' : m.part ? 'stoi' : m.pose, layer: part ? stage.layerOf(part) : 4, glow: part ? [part] : [], bones: bone && !lump(bone) ? [bone] : [], only: !!part, marks: [], pins: part ? [] : [{ at: p.at, q: p.q, color: '#0f766e' }], labels: [{ at: p.at, text: title(m), tone: 'ok' }] }); if (tap) stage.look({ at: p.at, n: out(m, 'R'), d: 0.95 }); };
  const next = () => { setMiss(''); setNear(false); setRes(null); setHelp(false); setN(n + 1); };
  const pick = <T extends string | number>(label: string, v: T, on: (x: T) => void, list: [T, string][]) => <fieldset><legend className="mb-1.5 font-semibold">{label}</legend><div className="flex flex-wrap gap-2">{list.map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={v === k} className="chip" onClick={() => on(k)}>{t}</button>)}</div></fieldset>;
  const back = what === 'kosci' ? { href: '/kosci', label: 'Kości' } : { href: '/nauka', label: 'Na zajęcia' };
  if (!set) return <><Tools back={back} plain /><Sheet id={`cwicz-start-${what}`} size="true" foot={<button type="button" className="btn btn-main min-h-14 w-full text-lg" disabled={!pool.length} onClick={() => start(pool)}>Zacznij: {plural(Math.min(many, pool.length), 'pytanie', 'pytania', 'pytań')}<Icon name="next" className="size-5" /></button>}><div className="space-y-5"><h1 className="text-2xl">Sprawdź się</h1>
    {pick('Czego się uczysz', what, (x) => go(x === 'kosci' ? '/cwicz/kosci' : '/cwicz'), [['kosci', 'Kości'], ['miesnie', 'Mięśnie']])}
    {pick('Jak', mode, setMode, [['pokaz', 'Pokaż palcem'], ['nazwij', 'Nazwij podświetlone'], ['kolo', 'Kolokwium: 15 nazw, zero podpowiedzi'], ...(what === 'miesnie' ? [['przyczepy', 'Zgadnij po przyczepach'] as [Mode, string]] : [])])}
    {mode === 'kolo' ? <p className="text-base text-mute">Dostajesz nazwę fachową i łacińską, pokazujesz palcem na skórze. Odpowiedź widać dopiero po stuknięciu. Własne 15 struktur zbierzesz gwiazdką na karcie kości albo mięśnia: pojawią się niżej jako „Moja lista”.</p> : pick('Nazwy', say, setSay, [['pl', 'Fachowe po polsku'], ['lat', 'Łacińskie'], ['pot', 'Potoczne, na początek']])}
    {pick('Okolica', area, setArea, [[-1, 'Całe ciało'], ...(mine.length ? [[-2, `Moja lista (${mine.length})`] as [number, string]] : []), ...GROUPS[what].map((g, i): [number, string] => [i, g]).filter(([i]) => ASKS[what].some((a) => a.area === i))])}</div></Sheet></>;
  if (over) return <><Tools back={back} plain /><Sheet id={`cwicz-koniec-${what}`} size="true" foot={<div className="flex gap-2"><button type="button" className="btn btn-quiet flex-1" onClick={() => setSet(null)}>Zmień</button><button type="button" className="btn btn-main flex-1" onClick={() => start(bad.length ? bad : pool)}>{bad.length ? 'Powtórz błędy' : 'Nowa seria'}</button></div>}><div className="space-y-4"><h1 className="text-3xl"><span className="num">{good} z {set.length}</span></h1><p>{bad.length === 0 ? 'Wszystko trafione. Weź teraz inną okolicę albo nazwy łacińskie.' : 'Obejrzyj te, które uciekły, i zrób je jeszcze raz.'}</p>
    {bad.length > 0 && <Card>{bad.map((a) => <Row key={a.id} href={what === 'kosci' ? `/kosci/${a.id}` : `/nauka/${a.id}`} title={a.name} sub={cap(a.lat)} />)}</Card>}</div></Sheet></>;
  const s = mode === 'przyczepy' ? facts(m!.id) : null, q = m!;
  return <><Tools back={back} /><Sheet id={`cwicz-${what}-${n}-${res ? 1 : 0}`} size="mid" foot={<button type="button" className={`btn w-full ${res ? 'btn-main' : 'btn-quiet'}`} onClick={() => (res ? next() : reveal())}>{res ? (n + 1 < set.length ? 'Następne' : 'Zobacz wynik') : 'Nie wiem, pokaż'}</button>}>
    <div className="space-y-3"><p className="text-base text-mute">{`Pytanie ${n + 1} z ${set.length}, trafione ${good}`}{s && <b className="text-ink">. Który to mięsień?</b>}</p>
      {tap ? <><h1 className="text-2xl">{title(q)}</h1>{(mode === 'kolo' || say === 'pl') && <p className="lat">{q.lat}</p>}{!res && <p>{near ? 'Teraz dokładnie: stuknij samo miejsce. Nie tu? Oddal i zacznij od nowa.' : 'Obróć ciało i stuknij okolicę. Przybliżę ją, a potem wskażesz dokładne miejsce.'}</p>}{!res && miss && <Note tone="warn" title="Spróbuj jeszcze raz">{miss}</Note>}{!res && near && <button type="button" className="btn btn-quiet" onClick={() => { stage?.recenter(); setNear(false); }}>Pokaż całe ciało</button>}</> : <h1 className={mode === 'przyczepy' ? 'sr-only' : 'text-2xl'}>{mode === 'nazwij' ? (what === 'kosci' ? 'Co wskazuje szpilka?' : 'Który to mięsień?') : 'Który mięsień ma takie przyczepy?'}</h1>}
      {s && <div className="space-y-1 text-base leading-snug">{([['Początek', s.from, '#db6b0f'], ['Koniec', s.to, '#0f766e']] as const).map(([t, x, c]) => <p key={t}><span className="mr-1.5 inline-block size-3 rounded-full" style={{ background: c }} /><b>{t}:</b> {x}.</p>)}</div>}
      {res ? <Note tone={res.ok ? 'ok' : 'warn'} title={res.pass ? 'Zapamiętaj to miejsce' : !tap ? (res.ok ? 'Dobrze' : `To: ${title(q)}`) : res.ok ? (res.again ? 'Trafione za drugim razem' : res.on && res.cm > 2 ? 'Trafione w ten mięsień' : 'Trafione') : res.vert ? res.vert : res.deep ? 'Mięsień tu jest, ale tak głęboko, że go nie wymacasz' : res.cm < 5 ? `Blisko: jeszcze ${Math.max(1, Math.round(res.cm))} cm` : `Jeszcze nie tu: ${res.cm < 25 ? `${Math.round(res.cm)} cm obok` : 'to w innej części ciała'}`}><p className="mb-2"><b>{q.name}</b>, <i>{q.lat}</i>{q.plain !== q.name && <>. Potocznie: {low(q.plain)}</>}.</p>{tap && !res.pass && (!res.ok || res.cm > 2) && <p className="mb-2">{res.ok ? 'Najlepsze miejsce do pracy leży' : 'Przesuń palec'} {res.way}{res.ok && `, ${Math.round(res.cm)} cm dalej`}.</p>}<p>{q.sure}</p><button type="button" className="btn btn-quiet mt-3" onClick={() => go(q.href(res.point, res.side))}>{q.hrefText}</button></Note>
        : mode === 'pokaz' && (help ? <Items list={q.hint} num /> : <button type="button" className="btn btn-quiet" onClick={() => setHelp(true)}>Podpowiedz drogę palców</button>)}
      {!tap && <div className={s ? 'grid grid-cols-2 gap-2' : 'space-y-2'}>{four.map((a) => { const right = !!res && a.id === q.id, wrong = !!res && res.said === a.id && !right; return <button key={a.id} type="button" disabled={!!res} className={`flex min-h-13 w-full items-center gap-2 rounded-xl border-2 px-3 py-2 text-left font-semibold ${right ? 'border-ok bg-ok/10' : wrong ? 'border-stop bg-stop/8' : 'border-line'}`} onClick={() => answer(a)}><span className="flex-1">{title(a)}{res && <span className="block text-base font-normal text-mute">{say === 'lat' ? a.name : cap(a.lat)}</span>}</span>{right && <Icon name="check" className="size-5 text-ok" />}{wrong && <Icon name="close" className="size-5 text-stop" />}</button>; })}</div>}</div></Sheet></>;
}
