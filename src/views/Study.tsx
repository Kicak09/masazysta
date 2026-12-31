import { useEffect, useMemo, useState } from 'react';
import type { Side } from '../types';
import { MUSCLE, MUSCLES } from '../data';
import { BONES, type BoneArea } from '../data/atlas';
import { PART, PARTS } from '../data/grupy';
import { EDGE, FLAT, ROOTS_NOTE, STUDY } from '../data/nauka';
import { MUSCLE_CHECK } from '../motion/checks';
import { nearLine } from '../engine/linia';
import { go, useApp } from '../hooks/app';
import { useStage } from '../hooks/stage';
import { EMPTY as BARE } from '../scene/empty';
import type { BodyPose, Stage } from '../scene/stage';
import { Player, type PStep } from '../components/Player';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { Icon, Items, Note, Page, Row, Star, plural } from '../components/ui';

type V = ReturnType<Stage['point']>['s'];
const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl bg-panel px-4">{children}</div>;
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/* ---------- karty „Na zajęcia” ---------- */
export const StudyList = () => <Page title="Na zajęcia" lead="Przyczepy, nerw i czynność każdego mięśnia. Kości początku i końca świecą na modelu." back="/wiecej">
  <Card><Row href="/cwicz" title="Sprawdź się" sub="Seria 10 pytań: pokaż, nazwij albo zgadnij po przyczepach" /></Card>
  {PARTS.map((p, n) => <div key={p.name}><h2 className="mt-6 mb-2 text-xl">{p.name}</h2><Card>{MUSCLES.filter((m) => PART(m.id) === n).map((m) => <Row key={m.id} href={`/nauka/${m.id}`} title={m.pl} sub={cap(m.lat)} />)}</Card></div>)}</Page>;
const Fact = ({ t, dot, children }: { t: string; dot?: string; children: React.ReactNode }) => <div className="border-b border-line py-2.5 last:border-b-0"><dt className="flex items-center gap-2 text-base font-semibold text-mute">{dot && <i className="size-4 rounded-full" style={{ background: dot }} />}{t}</dt><dd>{children}</dd></div>;
/** Zakryta odpowiedź: najpierw powiedz z pamięci, potem odsłoń. */
function Cover({ t, children }: { t: string; children: React.ReactNode }) { const [on, setOn] = useState(false); return <button type="button" aria-expanded={on} className="block w-full border-b border-line py-3 text-left last:border-b-0" onClick={() => setOn(!on)}><span className="flex items-center justify-between font-semibold">{t}{!on && <span className="text-base text-main">Odsłoń</span>}</span>{on && <span className="mt-1 block">{children}</span>}</button>; }
export function StudyCard({ id }: { id: string }) {
  const m = MUSCLE[id]!, s = STUDY[id]!, at = m.points[0]!.id, list = useMemo(() => MUSCLES.filter((x) => PART(x.id) === PART(id)), [id]), next = list[(list.findIndex((x) => x.id === id) + 1) % list.length]!; const [side, setSide] = useState<Side>('R');
  const steps = useMemo<PStep[]>(() => { const ends = { a: s.a, b: s.b }; return [
    { t: m.pl, pose: 'stoi', at, view: 'kosci', ends, body: <><dl><Fact t="Przyczep początkowy" {...(s.a.length ? { dot: '#db6b0f' } : {})}>{s.from}.</Fact><Fact t="Przyczep końcowy" {...(s.b.length ? { dot: '#0f766e' } : {})}>{s.to}.</Fact><Fact t="Unerwienie">{s.nerve}.</Fact><Fact t="Czynność">{s.does}</Fact></dl>{s.tip && <Note tone="main" title="Warto pamiętać">{s.tip}</Note>}<p className="text-base text-mute">{ROOTS_NOTE}</p></> },
    ...(MUSCLE_CHECK[id] ? [{ t: 'Zobacz go w pracy', pose: m.pose, at, view: 'miesnie' as const, check: { kind: MUSCLE_CHECK[id]!, bare: true as const, ...(MUSCLE_CHECK[id] === 'spokoj' ? { say: ['Napnij', 'Rozluźnij'] as [string, string] } : {}) }, body: <><p>{s.does}</p><p><b>Pod palcem.</b> {m.check}</p></> }] : []),
    { t: 'Powiedz z pamięci', pose: 'stoi', at, view: 'miesnie', ends: { a: [], b: [] }, body: <><div>{([['Przyczep początkowy', s.from], ['Przyczep końcowy', s.to], ['Unerwienie', s.nerve], ['Czynność', s.does]] as const).map(([t, x]) => <Cover key={`${id}-${t}`} t={t}>{x}</Cover>)}</div>{!m.look && <a className="btn btn-quiet w-full" href={`#/punkt/${at}/R/gabinet`}>Znajdź go palcem</a>}</> },
  ]; }, [id, m, s, at]);
  return <Player id={`nauka-${id}`} title="Na zajęcia" sub={<><p className="lat text-lg">{m.lat}</p><Star id={`m:${id}`} /></>} steps={steps} side={side} onSide={setSide} back={{ href: '/nauka', label: 'Na zajęcia' }} next={{ href: `/nauka/${next.id}`, label: 'Następny' }} />;
}

/* ---------- sprawdzian ---------- */
/** Zdanie o tym, dokąd przesunąć palec: w układzie ciała, bez „lewo/prawo”. */
function wayTo(from: V, to: V): string {
  const up = (to.y - from.y) * 100, side = (Math.abs(to.x) - Math.abs(from.x)) * 100, front = (to.z - from.z) * 100, foot = to.y < 0.1; const w: string[] = [];
  if (Math.abs(up) > (foot ? 1.5 : 1.2)) w.push(foot ? (up > 0 ? 'w stronę grzbietu stopy' : 'w stronę podeszwy') : up > 0 ? 'w stronę głowy' : 'w stronę stóp'); if (Math.abs(front) > (foot ? 1.2 : 2.5)) w.push(foot ? (front > 0 ? 'w stronę palców' : 'w stronę pięty') : front > 0 ? 'do przodu' : 'do tyłu'); if (Math.abs(side) > 1.2) w.push(side > 0 ? 'na zewnątrz' : 'do środka ciała');
  return w.length > 1 ? `${w.slice(0, -1).join(', ')} i ${w.at(-1)}` : w[0] ?? 'odrobinę obok';
}
type What = 'miesnie' | 'kosci'; type Mode = 'pokaz' | 'nazwij' | 'przyczepy'; type Say = 'pl' | 'lat';
interface Ask { id: string; area: number; name: string; sub: string; lat: string; pose: BodyPose; at: (st: Stage, s: Side) => { point: string; at: V; q: V }[]; hint: string[]; sure: string; href: (point: string, s: Side) => string; hrefText: string; part: ((s: Side) => string) | null }
const BONE_GROUPS: { name: string; areas: BoneArea[] }[] = [{ name: 'Głowa i szyja', areas: ['glowa'] }, { name: 'Kręgosłup i łopatka', areas: ['plecy'] }, { name: 'Klatka i brzuch', areas: ['przod'] }, { name: 'Bark i ręka', areas: ['bark', 'reka'] }, { name: 'Miednica i biodro', areas: ['miednica'] }, { name: 'Kolano', areas: ['kolano'] }, { name: 'Kostka i stopa', areas: ['stopa'] }];
const ASKS: Record<What, Ask[]> = {
  miesnie: MUSCLES.filter((m) => !m.advanced && !m.look).map((m) => ({ id: m.id, area: PART(m.id), name: m.pl, sub: m.lat, lat: m.lat, pose: m.pose, at: (st, s) => m.points.map((p) => { const x = st.point(p.id, s); return { point: p.id, at: x.s, q: x.q }; }), hint: m.find.map((f) => f.t), sure: m.check, href: (p, s) => `/punkt/${p}/${s}/gabinet`, hrefText: 'Pokaż, jak pracować', part: (s) => `${m.id}.${s}` })),
  kosci: BONES.filter((b) => !['ogonowa', 'lonowa'].includes(b.id)).map((b) => ({ id: b.id, area: BONE_GROUPS.findIndex((g) => g.areas.includes(b.area)), name: b.name, sub: b.pro ? `${b.pro}, ${b.lat}` : b.lat, lat: b.lat, pose: b.id === 'guz-pietowy' ? 'plecy' : 'stoi', at: (st, s) => { const x = st.boneAt(b.id, s); return [{ point: b.id, at: x.at, q: x.q }]; }, hint: b.find, sure: b.move?.[1] ?? b.feel, href: (p) => `/kosci/${p}`, hrefText: 'Pokaż drogę palca', part: null })),
};
const GROUPS: Record<What, string[]> = { miesnie: PARTS.map((p) => p.name), kosci: BONE_GROUPS.map((g) => g.name) };
const LEN = 10; const shuffle = <T,>(l: T[]): T[] => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };
interface Res { ok: boolean; cm: number; point: string; side: Side; way: string; on: boolean; said?: string }
const keep = { mode: 'pokaz' as Mode, say: 'pl' as Say, area: { miesnie: -1, kosci: -1 } };   // wybór zostaje między seriami

/** Sprawdzian: seria pytań z wybranej okolicy. Pokaż palcem, nazwij podświetlone albo zgadnij po przyczepach. */
export function Practice({ what }: { what: What }) {
  const { stage } = useStage(); const [mode, setMode0] = useState<Mode>(what === 'kosci' && keep.mode === 'przyczepy' ? 'pokaz' : keep.mode), [say, setSay0] = useState<Say>(keep.say), [area, setArea0] = useState(keep.area[what]);
  const [set, setSet] = useState<Ask[] | null>(null), [n, setN] = useState(0), [res, setRes] = useState<Res | null>(null), [bad, setBad] = useState<Ask[]>([]), [good, setGood] = useState(0), [help, setHelp] = useState(false);
  const setMode = (m: Mode) => { keep.mode = m; setMode0(m); }, setSay = (x: Say) => { keep.say = x; setSay0(x); }, setArea = (x: number) => { keep.area[what] = x; setArea0(x); };
  const { state } = useApp(), pre = what === 'kosci' ? 'k:' : 'm:', mine = ASKS[what].filter((a) => state.mine.includes(pre + a.id)); const [near, setNear] = useState(false);
  const pool = useMemo(() => (area === -2 ? mine : ASKS[what].filter((a) => area < 0 || a.area === area)).filter((a) => say !== 'lat' || !a.id.startsWith('szpara')), [what, area, say, state.mine]), m = set?.[n], over = !!set && !m;
  const start = (l: Ask[]) => { setSet(shuffle(l).slice(0, LEN)); setN(0); setRes(null); setBad([]); setGood(0); setHelp(false); setNear(false); };
  const out = (a: Ask, side: Side) => { const p = a.at(stage!, side)[0]!; return p.at.clone().sub(p.q).normalize(); };
  const title = (a: Ask) => (say === 'lat' ? cap(a.lat) : a.name);
  const four = useMemo(() => { if (!m || mode === 'pokaz') return []; const near = ASKS[what].filter((a) => a.id !== m.id && a.area === m.area), rest = ASKS[what].filter((a) => a.id !== m.id && a.area !== m.area); return shuffle([m, ...[...shuffle(near), ...shuffle(rest)].slice(0, 3)]); }, [m, mode, what]);
  useEffect(() => { if (!stage) return; if (!m) { stage.set({ ...BARE, pose: 'stoi' }); stage.look({ at: stage.place('klatka', 'R').at.clone().setX(0).setY(0.95), d: 2.9, az: 18, el: 6 }); return; }
    const p = m.at(stage, 'R')[0]!, d = p.q.clone().sub(p.at).normalize().negate(), part = m.part?.('R'); if (res) return;
    if (mode === 'pokaz') { stage.set({ ...BARE, pose: 'stoi' }); stage.look({ at: p.at.clone().set(0, 0.93, 0), d: 3.15, az: 24, el: 5 }); return; }   // zawsze ten sam start: kamera nie zdradza, z której strony szukać
    if (part) { const e = stage.extent(part), s = STUDY[m.id]!, on = (l: string[]) => l.map((x) => stage.part(x, 'R')).filter((x): x is string => !!x), a = on(s.a), ends = mode === 'przyczepy'; stage.set({ ...BARE, pose: 'stoi', hands: false, layer: ends ? 4 : stage.layerOf(part), glow: ends ? [] : [part], ...(ends ? { held: a, bones: on(s.b).filter((x) => !a.includes(x)) } : {}) }); stage.look({ at: e.c, n: d, d: Math.max(0.6, Math.min(2.4, e.r * 4.2)) }); }
    else { stage.set({ ...BARE, pose: m.pose, layer: 4, hands: false, marks: [], labels: [{ at: p.at, text: 'Co to jest?' }], pins: [{ at: p.at, q: p.q, color: '#c2362b' }] }); stage.look({ at: p.at, n: d, d: 0.95 }); }
  }, [stage, m, mode, res]);
  useEffect(() => { if (!stage) return; stage.onPick = (x) => { if (!x || res || !m || mode !== 'pokaz') return; const side: Side = x.at.x <= 0 ? 'R' : 'L'; if (!stage.near) { stage.zoomTo(x.at); setNear(true); return; } const best = m.at(stage, side).map((p) => ({ ...p, cm: p.at.distanceTo(x.at) * 100 })).sort((a, b) => a.cm - b.cm)[0]!;
    // Długa kość: liczy się najbliższe miejsce krawędzi, nie jej środek.
    const line = EDGE[m.id]; if (line) { const e = nearLine(line.map((p) => stage.mm(p, side)), x.at); if (e.d * 100 < best.cm) { best.cm = e.d * 100; best.at = e.at; best.q = e.at; } }
    const flat = FLAT[m.id], on = m.part ? x.under.some((u) => u.id.replace(/\.[LR]$/, '') === m.id) : !!flat && x.under.some((u) => u.id.replace(/\.[LR]$/, '') === flat && u.depth < 0.03); if (on && !m.part) { best.cm = 0; best.at = x.at.clone(); }
    const ok = on || best.cm <= (what === 'kosci' ? 1.6 : 2); setRes({ ok, cm: best.cm, point: best.point, side, on, way: wayTo(x.at, best.at) }); if (ok) setGood((g) => g + 1); else setBad((b) => [...b, m]);
    const part = m.part?.(side), bone = part ? null : stage.boneAt(m.id, side).part; stage.set({ layer: part ? stage.layerOf(part) : 4, glow: part ? [part] : [], bones: bone ? [bone] : [], only: !!part, marks: [], pins: [{ at: x.at, q: x.at, color: ok ? '#0f766e' : '#c2362b' }, { at: best.at, q: best.q, color: '#0f766e' }], labels: [{ at: x.at, text: 'Twój palec', tone: ok ? 'ok' : 'stop' }, ...(best.cm > 1 ? [{ at: best.at, text: what === 'kosci' ? title(m) : 'Miejsce pracy', tone: 'ok' as const }] : [])] }); stage.look({ at: best.at.clone().lerp(x.at, best.cm < 12 ? 0.5 : 0), n: out(m, side), d: best.cm < 12 ? 0.85 : 1 }); }; return () => { stage.onPick = null; }; }, [stage, m, res, mode, say]); // eslint-disable-line
  const answer = (a: Ask) => { if (!m || res || !stage) return; const ok = a.id === m.id, part = m.part?.('R'); setRes({ ok, cm: 0, point: m.at(stage, 'R')[0]!.point, side: 'R', on: true, way: '', said: a.id }); if (ok) setGood(good + 1); else setBad([...bad, m]); if (part && mode === 'przyczepy') stage.set({ glow: [part] }); if (!part) stage.set({ labels: [{ at: m.at(stage, 'R')[0]!.at, text: title(m), tone: ok ? 'ok' : 'stop' }] }); };
  const next = () => { setNear(false); setRes(null); setHelp(false); setN(n + 1); };
  const pick = <T extends string | number>(label: string, v: T, on: (x: T) => void, list: [T, string][]) => <fieldset><legend className="mb-1.5 font-semibold">{label}</legend><div className="flex flex-wrap gap-2">{list.map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={v === k} className="chip" onClick={() => on(k)}>{t}</button>)}</div></fieldset>;
  const back = what === 'kosci' ? { href: '/kosci', label: 'Kości' } : { href: '/nauka', label: 'Na zajęcia' };
  if (!set) return <><Tools back={back} plain /><Sheet id={`cwicz-start-${what}`} size="true" foot={<button type="button" className="btn btn-main min-h-14 w-full text-lg" disabled={!pool.length} onClick={() => start(pool)}>Zacznij: {plural(Math.min(LEN, pool.length), 'pytanie', 'pytania', 'pytań')}<Icon name="next" className="size-5" /></button>}><div className="space-y-5"><h1 className="text-2xl">Sprawdź się</h1>
    {pick('Czego się uczysz', what, (x) => go(x === 'kosci' ? '/cwicz/kosci' : '/cwicz'), [['kosci', 'Kości'], ['miesnie', 'Mięśnie']])}
    {pick('Jak', mode, setMode, [['pokaz', 'Pokaż palcem'], ['nazwij', 'Nazwij podświetlone'], ...(what === 'miesnie' ? [['przyczepy', 'Zgadnij po przyczepach'] as [Mode, string]] : [])])}
    {pick('Nazwy', say, setSay, [['pl', 'Po polsku i po łacinie'], ['lat', 'Tylko po łacinie']])}
    {pick('Okolica', area, setArea, [[-1, 'Całe ciało'], ...(mine.length ? [[-2, `Moja lista (${mine.length})`] as [number, string]] : []), ...GROUPS[what].map((g, i): [number, string] => [i, g]).filter(([i]) => ASKS[what].some((a) => a.area === i))])}</div></Sheet></>;
  if (over) return <><Tools back={back} plain /><Sheet id={`cwicz-koniec-${what}`} size="true" foot={<div className="flex gap-2"><button type="button" className="btn btn-quiet flex-1" onClick={() => setSet(null)}>Zmień</button><button type="button" className="btn btn-main flex-1" onClick={() => start(bad.length ? bad : pool)}>{bad.length ? 'Powtórz błędy' : 'Nowa seria'}</button></div>}><div className="space-y-4"><h1 className="text-3xl"><span className="num">{good} z {set.length}</span></h1><p>{bad.length === 0 ? 'Wszystko trafione. Weź teraz inną okolicę albo nazwy po łacinie.' : 'Obejrzyj te, które uciekły, i zrób je jeszcze raz.'}</p>
    {bad.length > 0 && <Card>{bad.map((a) => <Row key={a.id} href={what === 'kosci' ? `/kosci/${a.id}` : `/nauka/${a.id}`} title={a.name} sub={a.sub} />)}</Card>}</div></Sheet></>;
  const s = mode === 'przyczepy' ? STUDY[m!.id]! : null, q = m!;
  return <><Tools back={back} /><Sheet id={`cwicz-${what}-${n}-${res ? 1 : 0}`} size="mid" foot={<button type="button" className={`btn w-full ${res ? 'btn-main' : 'btn-quiet'}`} onClick={() => { if (!res) setBad([...bad, q]); next(); }}>{res ? (n + 1 < set.length ? 'Następne' : 'Zobacz wynik') : 'Nie wiem, pomiń'}</button>}>
    <div className="space-y-3"><p className="text-base text-mute">{`Pytanie ${n + 1} z ${set.length}, trafione ${good}`}</p>
      {mode === 'pokaz' ? <><h1 className="text-2xl">{title(q)}</h1>{say === 'pl' ? <p className="lat">{q.sub}</p> : res && <p>{q.name}</p>}{!res && <p>{near ? 'Teraz dokładnie: stuknij samo miejsce. Nie tu? Oddal i zacznij od nowa.' : 'Obróć ciało i stuknij okolicę. Przybliżę ją, a potem wskażesz dokładne miejsce.'}</p>}{!res && near && <button type="button" className="btn btn-quiet" onClick={() => { stage?.recenter(); setNear(false); }}>Pokaż całe ciało</button>}</> : <h1 className="text-2xl">{mode === 'nazwij' ? (what === 'kosci' ? 'Co wskazuje szpilka?' : 'Który to mięsień?') : 'Który mięsień ma takie przyczepy?'}</h1>}
      {s && <dl><Fact t="Początek" {...(s.a.length ? { dot: '#db6b0f' } : {})}>{s.from}.</Fact><Fact t="Koniec" {...(s.b.length ? { dot: '#0f766e' } : {})}>{s.to}.</Fact></dl>}
      {res ? <Note tone={res.ok ? 'ok' : 'warn'} title={mode !== 'pokaz' ? (res.ok ? 'Dobrze' : `To ${say === 'lat' ? cap(q.lat) : q.name}`) : res.ok ? (res.on && res.cm > 2 ? 'Trafione w ten mięsień' : 'Trafione') : res.cm < 5 ? `Blisko: jeszcze ${Math.max(1, Math.round(res.cm))} cm` : `Jeszcze nie tu: ${res.cm < 25 ? `${Math.round(res.cm)} cm obok` : 'to w innej części ciała'}`}>{mode === 'pokaz' && (!res.ok || res.cm > 2) && <p className="mb-2">{res.ok ? 'Najlepsze miejsce do pracy leży' : 'Przesuń palec'} {res.way}{res.ok && `, ${Math.round(res.cm)} cm dalej`}.</p>}<p>{q.sure}</p><button type="button" className="btn btn-quiet mt-3" onClick={() => go(q.href(res.point, res.side))}>{q.hrefText}</button></Note>
        : mode === 'pokaz' && (help ? <Items list={q.hint} num /> : <button type="button" className="btn btn-quiet" onClick={() => setHelp(true)}>Podpowiedz drogę palców</button>)}
      {mode !== 'pokaz' && <div className="space-y-2">{four.map((a) => { const right = !!res && a.id === q.id, wrong = !!res && res.said === a.id && !right; return <button key={a.id} type="button" disabled={!!res} className={`flex min-h-13 w-full items-center gap-2 rounded-xl border-2 px-3 py-2 text-left font-semibold ${right ? 'border-ok bg-ok/10' : wrong ? 'border-stop bg-stop/8' : 'border-line'}`} onClick={() => answer(a)}><span className="flex-1">{title(a)}{res && say === 'lat' && <span className="block text-base font-normal text-mute">{a.name}</span>}</span>{right && <Icon name="check" className="size-5 text-ok" />}{wrong && <Icon name="close" className="size-5 text-stop" />}</button>; })}</div>}</div></Sheet></>;
}
