import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Vector3 } from 'three';
import type { Side, Sport } from '../types';
import type { Stage } from '../scene/stage';
import { GROUPS, PLACE, PLACES } from '../data/places';
import { MOVES, ONSETS, said, SIGNS, SPORTS, SPREADS, WHENS, type Opt } from '../data/vocab';
import { daily } from '../data/biurko';
import { gatesFor, headAsk, isBoth, newCase, nextTest, nightAsk, optionsFor, type Case } from '../engine/triage';
import { useApp, go } from '../hooks/app';
import { useAlone } from '../hooks/sam';
import { useStage } from '../hooks/stage';
import { EMPTY as BARE } from '../scene/empty';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { TestStep, type Answer } from '../components/TestStep';
import { Chip, Fold, Icon } from '../components/ui';
import { Result } from './Result';

type StepId = 'sport' | 'miejsce' | 'pilne' | 'jak' | 'ruchy' | 'objawy' | 'testy' | 'wynik';
const ORDER: StepId[] = ['sport', 'miejsce', 'pilne', 'jak', 'ruchy', 'objawy', 'testy', 'wynik'];
const toggle = (a: string[], id: string) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]);

/** Miejsca od najbliższego stuknięciu. Punkt po drugiej stronie nogi jest blisko w centymetrach, ale nie tam ktoś stuknął, więc liczy się też kierunek skóry. */
export const nearest = (stage: Stage, p: { at: Vector3; n: Vector3 }, side: Side): { id: string; away: number; d: number }[] => PLACES.map((x) => { const q = stage.place(x.id, side), away = q.at.distanceTo(p.at); return { id: x.id, away, d: away + 0.055 * (1 - q.n.dot(p.n)) }; }).sort((a, b) => a.d - b.d);
/** Wejście z wyszukiwarki: miejsce jest już wybrane, pytamy tylko o resztę. */
export function PainAt({ place, side = 'R' }: { place: string; side?: Side }) {
  const { dispatch } = useApp(); useEffect(() => { dispatch({ t: 'draft', draft: { k: { ...newCase(), places: [place], side }, step: 'sport' } }); location.replace('#/boli/sport'); }, [place]); // eslint-disable-line
  return null;
}
export function Pain({ sub }: { sub: string | undefined }) {
  const { state, dispatch } = useApp(); const { stage } = useStage();
  const k = state.draft?.k ?? newCase(), step = (ORDER.includes(sub as StepId) && (k.places.length || sub === 'sport' || sub === 'miejsce') ? sub : 'sport') as StepId;
  const put = (p: Partial<Case>, next: string = step) => dispatch({ t: 'draft', draft: { k: { ...k, ...p }, step: next } });
  const [back, setBack] = useState(() => k.places.some((p) => PLACE[p]!.at[1] > -40)); const [near, setNear] = useState<string[]>([]); const [none, setNone] = useState(() => !!k.clear); const [forgot, setForgot] = useState(false), [close, setClose] = useState(false), [adding, setAdding] = useState(false), tapped = useRef<string | null>(null);
  const test = useMemo(() => (step === 'testy' ? nextTest(k) : null), [step, k]); const picking = step === 'miejsce', zoom = step !== 'sport' && (!picking || (close && k.places.length > 0));
  const focus = picking ? k.places.at(-1) : k.places[0]; const set = (places: string[], side: Side = k.side) => put({ places, side, gates: [], tests: {}, clear: undefined });

  useEffect(() => { // co widać
    if (!stage || test) return; const marks = k.places.flatMap((p) => (isBoth(k) ? (['R', 'L'] as const) : [k.side]).map((x) => { const q = stage.place(p, x); return { at: q.at, r: q.r * 1.1, color: '#c2362b', a: 0.62, style: 0 as const }; }));
    stage.set({ ...BARE, pose: 'stoi', marks, labels: focus && zoom ? [{ at: stage.place(focus, k.side).at, text: PLACE[focus]!.name, tone: 'stop' }] : [] });
  }, [stage, k.places, k.side, k.both, step, test?.id, zoom]); // eslint-disable-line
  useEffect(() => { // kamera
    if (!stage || test) return; if (!zoom || !focus) { const T = stage.place('brzuch', 'R').at.clone().set(0, 0.92, 0); stage.look({ at: T, d: 3.3, az: back ? 180 : 0, el: 3 }); return; }
    const q = stage.place(focus, k.side); if (picking && tapped.current === focus) stage.zoomTo(q.at, q.at.y > 0.6 && q.at.y < 0.96 && q.n.z > 0.6 ? (k.side === 'R' ? -38 : 38) : 0, q.n); else stage.look({ at: q.at, n: q.n, d: picking ? 0.72 : 1.05 });
  }, [stage, step, back, focus, k.side, zoom, test?.id]); // eslint-disable-line
  useEffect(() => {
    if (!stage || step !== 'miejsce') return;
    stage.onPick = (p) => { if (!p) return; const mine: Side = p.at.x <= 0 ? 'R' : 'L', side = adding || (close && k.places.length > 1) ? k.side : mine; const d = nearest(stage, p, side); const hit = d[0]!.id; setNear(d.slice(0, 5).filter((x) => x.away < 0.13).map((x) => x.id)); const rest = adding ? k.places : k.places.slice(0, -1); if (!rest.includes(hit)) set([...rest, hit].slice(-3), side); tapped.current = hit; setAdding(false); setClose(true); setBack(PLACE[hit]!.at[1] > -40); };
    return () => { stage.onPick = null; };
  }, [stage, step, k, adding, close]); // eslint-disable-line

  const i = ORDER.indexOf(step), to = (s: StepId) => { put({}, s); go(`/boli/${s}`); };
  const gates = gatesFor(k.places, k.sport, k.head), urgent = k.gates.length > 0, headache = headAsk(k.places);
  const forward = () => { if (step === 'pilne' && urgent) return to('wynik'); if (step === 'objawy' && !nextTest(k)) return to('wynik'); to(ORDER[i + 1]!); };
  const canGo = step === 'miejsce' ? k.places.length > 0 : step === 'pilne' ? urgent || (none && (!headache || k.head !== undefined)) : step === 'jak' ? (!!k.onset || forgot) && (!nightAsk(k) || !!k.night) : true;
  const prev = () => { if (step === 'wynik' && urgent) return to('pilne'); if (step === 'wynik' && !Object.keys(k.tests).length) return to('objawy'); to(ORDER[i - 1]!); };
  const answer = (r: Answer) => { if (!test) return; const tests = { ...k.tests, [test.id]: r }; put({ tests }); if (!nextTest({ ...k, tests })) go('/boli/wynik'); };
  useEffect(() => { if (step === 'testy' && !test) go('/boli/wynik'); }, [step, test]); const [, setSolo] = useAlone(), with_ = (alone: boolean) => { setSolo(alone); put({ alone }); };

  const many = (title: string, list: Opt[], field: 'moves' | 'when' | 'signs') => list.length > 0 && <fieldset><legend className="mb-2 font-semibold">{title}</legend><div className="flex flex-wrap gap-2">{list.map((o) => <Chip key={o.id} on={k[field].includes(o.id)} onClick={() => put({ [field]: toggle(k[field], o.id) })}>{said(o, daily(k.sport))}</Chip>)}</div></fieldset>;
  let body: ReactNode = null, title = '';
  if (step === 'sport') { title = 'Po czym boli?'; body = <div className="space-y-4" role="radiogroup" aria-label="Po czym boli"><div className="grid grid-cols-2 gap-2">{([['Praca przy biurku', 'biurko'], ['Nie wiem, samo', null]] as const).map(([t, id]) => <button key={t} type="button" role="radio" aria-checked={k.sport === id} className={`min-h-14 rounded-xl border-2 px-2 font-bold ${k.sport === id ? 'border-main bg-main text-white' : 'border-main/50 text-main'}`} onClick={() => put({ sport: id })}>{t}</button>)}</div><div><p className="mb-2 font-semibold">Po sporcie</p><div className="flex flex-wrap gap-2">{SPORTS.map((s) => <Chip key={s.id} radio on={k.sport === s.id} onClick={() => put({ sport: s.id as Sport })}>{s.name}</Chip>)}</div></div></div>; }
  if (step === 'miejsce') { title = 'Dotknij, gdzie boli'; body = <>
    <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-quiet grow basis-32 px-3" onClick={() => setBack(!back)}><Icon name="turn" className="size-5" />{back ? 'Pokaż przód' : 'Pokaż tył'}</button>{k.places.length > 0 && <div className="grid grow-[3] basis-56 grid-cols-[1fr_1.7fr_1fr] gap-1 rounded-xl border-2 border-line p-1" role="radiogroup" aria-label="Która strona boli">{([['L', 'Lewa'], ['B', 'Środek, obie'], ['R', 'Prawa']] as const).map(([s, t]) => { const on = s === 'B' ? isBoth(k) : !isBoth(k) && k.side === s; return <button key={s} type="button" role="radio" aria-checked={on} className={`min-h-10 rounded-lg font-bold ${on ? 'bg-main text-white' : 'text-main'}`} onClick={() => !on && put(s === 'B' ? { both: true } : { both: false, side: s })}>{t}</button>; })}</div>}</div>
    {k.places.length > 0 ? <div className="flex flex-wrap gap-2">{k.places.map((p) => <Chip key={p} on onClick={() => { set(k.places.filter((x) => x !== p)); if (k.places.length < 2) setClose(false); }}>{PLACE[p]!.name}</Chip>)}</div> : <p className="text-mute">Obróć ciało i stuknij tam, gdzie boli. Przybliżę to miejsce.</p>}
    {k.places.length > 0 && <p className="text-base text-mute">{adding ? (isBoth(k) ? 'Stuknij drugie miejsce.' : `Stuknij drugie miejsce po tej samej stronie (${k.side === 'R' ? 'prawa' : 'lewa'}).`) : 'Nie tu? Stuknij jeszcze raz, dokładniej.'}</p>}
    {near.some((n) => !k.places.includes(n)) && <div><p className="mb-1.5 text-base text-mute">A może dokładniej tutaj?</p><div className="flex flex-wrap gap-2">{near.filter((n) => !k.places.includes(n)).slice(0, 4).map((n) => <Chip key={n} on={false} onClick={() => { tapped.current = n; set([...k.places.slice(0, -1), n]); }}>{PLACE[n]!.name}</Chip>)}</div></div>}
    {k.places.length > 0 && k.places.length < 3 && !adding && <button type="button" className="btn btn-quiet w-full" onClick={() => { setAdding(true); setClose(false); setNear([]); }}><Icon name="plus" className="size-5" />Boli też gdzie indziej</button>}
    <Fold title="Wybierz z listy">{GROUPS.map((g) => <div key={g.id} className="mb-3"><p className="mb-1.5 text-base font-semibold text-mute">{g.name}</p><div className="flex flex-wrap gap-2">{PLACES.filter((p) => p.group === g.id).map((p) => <Chip key={p.id} on={k.places.includes(p.id)} onClick={() => { tapped.current = null; set(toggle(k.places, p.id).slice(-3)); setClose(true); setBack(p.at[1] > -40); }}>{p.name}</Chip>)}</div></div>)}</Fold></>; }
  if (step === 'pilne') { title = 'Najpierw bezpieczeństwo'; body = <><p className="text-mute">Zaznacz pole, gdy zgadza się choć jeden jego punkt, nawet jeśli nie masz pewności.</p>
    {headache && <fieldset className="rounded-xl bg-raised p-3"><legend className="sr-only">Czy boli też głowa?</legend><div className="flex items-center gap-2"><p className="flex-1 font-semibold">Czy boli też głowa?</p>{([['Tak', true], ['Nie', false]] as const).map(([t, v]) => <Chip key={t} radio on={k.head === v} onClick={() => { setNone(false); put({ head: v, clear: undefined, gates: k.gates.filter((id) => gatesFor(k.places, k.sport, v).some((g) => g.id === id)) }); }}>{t}</Chip>)}</div></fieldset>}
    <ul className="space-y-2">{gates.map((g) => <li key={g.id}><button type="button" role="checkbox" aria-checked={k.gates.includes(g.id)} onClick={() => { setNone(false); put({ gates: toggle(k.gates, g.id), clear: undefined }); }} className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left ${k.gates.includes(g.id) ? 'border-stop bg-stop/8' : 'border-line bg-panel'}`}><span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-2 ${k.gates.includes(g.id) ? 'border-stop bg-stop text-white' : 'border-mute'}`}>{k.gates.includes(g.id) && <Icon name="check" className="size-4" />}</span><span className="min-w-0 flex-1"><b className="block font-semibold">{g.head}{g.any.length ? ':' : ''}</b>{g.any.length > 0 && <span className="mt-1 block space-y-0.5 leading-snug">{g.any.map((x) => <span key={x} className="flex gap-2"><span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-stop" />{x}</span>)}</span>}</span></button></li>)}</ul>
    <button type="button" className={`btn w-full ${none && !urgent ? 'btn-main' : 'btn-quiet'}`} aria-pressed={none && !urgent} onClick={() => { put({ gates: [], clear: gates.map((g) => g.id), ...(headache && k.head === undefined ? { head: false } : {}) }); setNone(true); }}>{none && !urgent && <Icon name="check" className="size-5" />}Nic z tego mnie nie dotyczy</button></>; }
  if (step === 'jak') { title = 'Jak to boli?'; body = <><fieldset><legend className="mb-2 font-semibold">Jak się zaczęło?</legend><div className="flex flex-wrap gap-2" role="radiogroup">{ONSETS.map((s) => <Chip key={s.id} radio on={k.onset === s.id} onClick={() => { setForgot(false); put({ onset: s.id }); }}>{s.name}</Chip>)}<Chip radio on={forgot && !k.onset} onClick={() => { setForgot(true); put({ onset: null }); }}>Nie pamiętam</Chip></div></fieldset><fieldset><legend className="mb-2 font-semibold">Pokaż palcem lub dłonią. Co pasuje?</legend><div className="flex flex-wrap gap-2" role="radiogroup">{SPREADS.map((s) => <Chip key={s.id} radio on={k.spread === s.id} onClick={() => put({ spread: k.spread === s.id ? null : s.id })}>{s.name}</Chip>)}</div></fieldset>{many('Kiedy boli?', optionsFor(WHENS, k, 'when'), 'when')}{nightAsk(k) && <fieldset className="rounded-xl border-2 border-main p-3"><legend className="px-1 font-semibold">Kiedy dokładnie boli w nocy?</legend><div className="flex flex-wrap gap-2" role="radiogroup">{([['bok', 'Tylko gdy na tym leżę'], ['kazda', 'W każdej pozycji']] as const).map(([v, t]) => <Chip key={v} radio on={k.night === v} onClick={() => put({ night: v })}>{t}</Chip>)}</div><p className="mt-2 text-base text-mute">Od tego zależy, czy wolno Ci jutro biegać.</p></fieldset>}</>; }
  if (step === 'ruchy') { title = 'Przy czym boli?'; body = <><p className="text-mute">Zaznacz to, co naprawdę wywołuje ten ból. Najlepiej sprawdź teraz.</p>{many('Ruchy i sytuacje', optionsFor(MOVES, k, 'moves'), 'moves')}</>; }
  if (step === 'objawy') { title = 'Czy jest coś jeszcze?'; body = many('Zaznacz, co się zgadza', optionsFor(SIGNS, k, 'signs'), 'signs') || <p>Nie mam tu więcej pytań do tego miejsca.</p>; }
  if (step === 'testy' && test && k.alone === undefined) return <><Tools back={{ href: '/boli/objawy', label: 'Pytania' }} motion={false} plain /><Sheet id="kto" size="true"><div className="space-y-4"><h1 className="text-2xl">Czy ktoś Ci teraz pomoże?</h1><p>Najwyżej cztery krótkie testy odróżnią problemy, które bolą podobnie. Część robi druga osoba, ale mam też wersje w pojedynkę.</p><div className="grid gap-2"><button type="button" className="btn btn-main min-h-14" onClick={() => with_(false)}>Tak, jest ze mną ktoś</button><button type="button" className="btn btn-main min-h-14" onClick={() => with_(true)}>Nie, robię to w pojedynkę</button></div><button type="button" className="min-h-11 font-semibold text-main" onClick={() => go('/boli/wynik')}>Pomiń testy i pokaż wynik</button></div></Sheet></>;
  if (step === 'testy' && test) return <TestStep key={test.id} solo={!!k.alone} onAlone={() => with_(true)} t={test} side={k.side} n={`Test ${Object.keys(k.tests).length + 1}, najwyżej 4`} back={{ href: '/boli/objawy', label: 'Pytania' }} onAnswer={answer} onSkip={() => go('/boli/wynik')} />;
  if (step === 'wynik') return <Result k={k} onBack={prev} />;
  return (
    <>
      <Tools back={{ href: '/', label: 'Gabinet' }} plain={step !== 'miejsce'} />
      <Sheet id={step} size={step === 'miejsce' || step === 'sport' ? 'mid' : 'true'} foot={<div className="flex gap-2">{i > 0 && <button type="button" className="btn btn-quiet" onClick={prev}><Icon name="back" className="size-5" />Wstecz</button>}<button type="button" className="btn btn-main flex-1" disabled={!canGo} onClick={forward}>{step === 'pilne' && urgent ? 'Co robić?' : step === 'miejsce' && !k.places.length ? 'Zaznacz miejsce' : 'Dalej'}</button></div>}>
        <div className="space-y-4"><h1 className="text-2xl">{title}</h1>{body}</div>
      </Sheet>
    </>
  );
}

