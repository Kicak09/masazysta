import { useEffect, useMemo, useState } from 'react';
import type { Side } from '../types';
import type { BodyPose, Picked } from '../scene/stage';
import { CONDITION, MUSCLE, POINT_MUSCLE } from '../data';
import { search } from '../data/szukaj';
import { Found } from '../components/Found';
import { base, DELICATE, nazwa } from '../data/nazwy';
import { useApp, dateText, go } from '../hooks/app';
import { useStage } from '../hooks/stage';
import { HandButton } from '../components/Tools';
import { EMPTY as BARE } from '../scene/empty';
import { pending, type Entry } from '../state';
import { nextDay } from '../engine/nazajutrz';
import { decide, groupsOf } from '../engine/triage';
import { PLACE } from '../data/places';
import { dotOf, nearest, oneSide } from '../hooks/miejsce';
import { newCase } from '../engine/triage';
import { Sheet } from '../components/Sheet';
import { Morning, RunMorning, TodayCard } from '../components/Morning';
import { Icon, Note, Scale } from '../components/ui';

/** Którym ruchem sprawdzano ból, żeby następnego dnia zapytać o ten sam. */
const retestOf = (e: Entry): string | null => CONDITION[e.ref]?.retest ?? POINT_MUSCLE[e.ref]?.retest ?? null;
const AFTER = [['Biurko', 'biurko'], ['Bieganie', 'bieganie'], ['Pływanie', 'plywanie'], ['Rower', 'rower']] as const;
const LAYERS = ['Skóra', 'Mięśnie', 'Głębiej', 'Głęboko', 'Kości'];
const POSES: { id: BodyPose; name: string }[] = [{ id: 'stoi', name: 'Stoi' }, { id: 'brzuch', name: 'Na brzuchu' }, { id: 'plecy', name: 'Na plecach' }];
/** Głębokość słowami: palec nie czuje centymetrów, tylko to, czy coś leży tuż pod skórą, czy trzeba wejść głębiej. */
const howDeep = (m: number, last: boolean, first: boolean): string => (m < 0.012 || first ? 'tuż pod skórą' : last ? 'najgłębiej' : m < 0.03 ? 'głębiej' : 'głęboko');
export function Home() {
  const { state, dispatch } = useApp(); const { stage } = useStage(); const [layer, setLayer] = useState(0), [pose, setPose] = useState<BodyPose>('stoi'), [nerves, setNerves] = useState(false), [p, setP] = useState<Picked | null>(null), [open, setOpen] = useState<string | null>(null), [q, setQ] = useState('');
  const [told, setTold] = useState<{ e: Entry; n: number } | null>(null); const wait = pending(state), same = wait ? retestOf(wait) : null, asking = q.trim().length > 1;
  useEffect(() => { if (!stage) return; stage.onPick = (x) => { setP(x); setOpen(x?.part ? base(x.part) : null); if (x && !stage.close) stage.zoomTo(x.at, 0, x.n); }; return () => { stage.onPick = null; }; }, [stage]);
  const glow = open && p ? p.under.map((x) => x.id).concat(p.part ?? []).find((x) => base(x) === open) ?? null : null;
  useEffect(() => { if (!stage) return; stage.set({ ...BARE, pose, layer, vessels: nerves && layer > 0, zones: nerves, glow: glow ? [glow] : [], marks: p ? [{ at: p.at, r: 0.026, color: '#0f766e', a: 0.55, style: 3 }, { at: p.at, r: 0.01, color: '#0b4f4a', a: 1, style: 3 }] : [] }); }, [stage, pose, layer, nerves, glow, p]);
  useEffect(() => { if (!stage) return; const at = stage.point('trapez-1', 'R').s.clone(); if (pose === 'stoi') stage.look({ at: at.set(0, 0.92, 0), d: 3.35, az: 22, el: 5 }); else stage.look({ at: at.set(0, 0.95, 0), d: 2.9, az: 35, el: 38 }); }, [stage, pose]);
  const under = useMemo(() => { const seen = new Set<string>(); return (p?.under ?? []).filter((x) => { const b = base(x.id); if (seen.has(b)) return false; seen.add(b); return true; }); }, [p]);
  const found = useMemo(() => search(q), [q]); const side: Side = p && p.at.x > 0 ? 'L' : 'R', near = useMemo(() => (p && stage ? nearest(stage, p, p.at.x > 0 ? 'L' : 'R') : []), [p, stage]), here = near[0] && near[0].away < 0.13 ? PLACE[near[0].id]! : null;
  const hurts = () => { if (!p || !here) return; dispatch({ t: 'draft', draft: { k: { ...newCase(), places: [here.id], side, dots: { [here.id]: dotOf(p, near) }, both: oneSide(p, here.id) }, step: 'sport' } }); go('/boli/sport'); };
  return (
    <>
      <div className="stage-tools flex flex-col items-start gap-2">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-panel/92 p-1 shadow-sm" role="radiogroup" aria-label="Warstwa ciała">{LAYERS.map((l, i) => <button key={l} type="button" role="radio" aria-checked={layer === i} onClick={() => setLayer(i)} className={`min-h-9 shrink-0 rounded-full px-2.5 text-[0.9rem] font-semibold ${layer === i ? 'bg-main text-white' : ''}`}>{l}</button>)}</div>
      </div>
      <Tools2 nerves={nerves} onNerves={() => setNerves(!nerves)} />
      <Sheet id={p ? 'pick' : 'start'} size={!p && asking ? 'true' : 'mid'}>
        <div className="space-y-4">
          {wait && !asking && <Note tone="main" title="Jak jest dzisiaj?"><p className="mb-3">{wait.title}, {dateText(wait.at)}: było {wait.before}, po pracy {wait.after}.</p>{same && <p className="mb-3"><b>Zrób ten sam ruch:</b> {same.charAt(0).toLowerCase()}{same.slice(1)}</p>}<Scale label="Ile boli dziś?" value={null} onChange={(n) => { setTold({ e: wait, n }); dispatch({ t: 'next', id: wait.id, next: n }); }} /></Note>}
          {told && !asking && !p && <Told {...told} />}
          {!wait && !told && !asking && !p && <><Morning /><RunMorning /></>}
          {p ? <>
            <div className="flex items-start justify-between gap-2"><h1 className="text-2xl">Pod palcem, od góry</h1><button type="button" className="hud-btn shadow-none" aria-label="Zamknij" onClick={() => { setP(null); setOpen(null); stage?.recenter(); }}><Icon name="close" className="size-5" /></button></div>
            {here && <button type="button" onClick={hurts} className="btn btn-main min-h-14 w-full text-lg">Boli mnie tutaj<Icon name="next" className="size-5" /></button>}{here && <p className="text-base text-mute">{here.name}. Albo wybierz mięsień i pracuj od razu:</p>}
            <ol className="overflow-hidden rounded-2xl border border-line">{under.map((x, n) => { const b = base(x.id), m = MUSCLE[b], bad = DELICATE.has(b); return <li key={x.id} className={`border-b border-line last:border-b-0 ${open === b ? 'bg-main/8' : ''}`}>
              <button type="button" className="flex min-h-13 w-full items-center gap-3 px-3 py-2 text-left" onClick={() => { const show = open !== b; setOpen(show ? b : null); if (show && !layer && m && stage) setLayer(stage.layerOf(x.id)); }}><span className="w-24 shrink-0 text-base leading-tight text-mute">{howDeep(x.depth, n === under.length - 1 && under.length > 1, n === 0)}</span><span className={`flex-1 font-semibold ${bad ? 'text-stop' : ''}`}>{nazwa(x.id)}{bad && ', nie uciskaj'}</span>{m && <Icon name="down" className={`size-5 text-mute ${open === b ? 'rotate-180' : ''}`} />}</button>
              {open === b && m && <div className="space-y-3 px-3 pb-3"><p className="lat">{m.lat}</p><p>{m.feels}</p><div className="flex flex-wrap gap-2">{m.look ? <a className="btn btn-quiet" href={`#/punkt/${m.points[0]!.id}/${side}/gabinet`}>Obejrzyj, bez uciskania</a> : m.points.map((pt) => <a key={pt.id} className="btn btn-main" href={`#/punkt/${pt.id}/${side}/gabinet`}>{m.points.length > 1 ? pt.name : 'Pokaż, jak pracować'}</a>)}</div></div>}</li>; })}{!under.length && <li className="p-3">Tu nie ma nic do pracy. Stuknij obok.</li>}</ol>
          </> : <>
            {!asking && <><div><h1 className="text-2xl">Gabinet</h1><p className="mt-1 text-mute">Stuknij w ciało, a pokażę, co masz pod palcem i jak z tym pracować.</p></div>
            <a href="#/boli" className="btn btn-main min-h-14 w-full text-lg">Coś boli, sprawdź co robić<Icon name="next" className="size-5" /></a></>}
            <div><label className="mb-1.5 block font-semibold" htmlFor="szukaj">Czego szukasz?</label><div className="flex gap-2"><input id="szukaj" className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="np. ból głowy, C7, strzałkowy" autoComplete="off" enterKeyHint="search" />{asking && <button type="button" className="btn btn-quiet px-3" aria-label="Wyczyść" onClick={() => setQ('')}><Icon name="close" className="size-5" /></button>}</div>
            {found.length > 0 && <Found list={found} />}{asking && !found.length && <p className="mt-2 text-mute">Nie mam nic pod tą nazwą. Napisz krócej, np. „łydka”, albo stuknij miejsce na ciele.</p>}</div>
            {!asking && <><div><div className="mb-1.5 flex items-baseline justify-between"><p className="font-semibold">Masaż przed i po</p><a href="#/po" className="font-semibold text-main">Inny sport</a></div><div className="grid grid-cols-4 gap-2">{AFTER.map(([t, id]) => <a key={id} href={`#/po/${id}`} className="grid min-h-12 place-items-center rounded-xl border border-line bg-raised text-base font-semibold text-main active:bg-line">{t}</a>)}</div></div>
            <TodayCard />
            <a href="#/pilne" className="btn btn-quiet w-full"><Icon name="warn" className="size-5 text-stop" />Kiedy 112, kiedy lekarz</a>
            {state.log[0] && <a href="#/dziennik" className="flex min-h-11 items-center justify-between font-semibold text-main">Ostatnio: {state.log[0].title}<Icon name="next" className="size-5" /></a>}</>}
          </>}
          {(p || !asking) && <div className="flex gap-2" role="radiogroup" aria-label="Pozycja">{POSES.map((x) => <button key={x.id} type="button" role="radio" aria-checked={pose === x.id} className="chip flex-1 justify-center px-2 text-base" onClick={() => setPose(x.id)}>{x.name}</button>)}</div>}
          {!p && !asking && <div><a href="#/miesnie" className="inline-flex min-h-11 items-center font-semibold text-main">Wszystkie mięśnie</a><a href="#/kosci" className="ml-5 inline-flex min-h-11 items-center font-semibold text-main">Kości pod palcem</a></div>}
        </div>
      </Sheet>
    </>
  );
}
/** Odpowiedź na „Jak jest dzisiaj?”: co ta liczba znaczy i jeden następny krok. */
function Told({ e, n }: { e: Entry; n: number }) {
  const { state } = useApp(); const r = nextDay(e.before!, e.after!, n), c = CONDITION[e.ref], k = state.draft?.k, mine = !!c && !!k && k.places.length > 0 && decide(k).top?.c.id === c.id, p = c?.massage !== 'nie' ? c?.hands[0] : undefined; const neck = !!c && Object.keys(c.places).length > 0 && groupsOf(Object.keys(c.places)).some((g) => g === 'szyja' || g === 'glowa'), worse = n > (e.before ?? 0); const href = !r.work ? '#/pilne' : mine ? '#/boli/wynik' : r.work && p ? `#/punkt/${p}/${e.side ?? 'R'}/boli/${c!.id}` : '#/boli';
  return <Note tone={r.tone} title={r.title}><p className="num">Było {e.before}, po pracy {e.after}, dziś {n}.</p><p className="mt-1">{r.text}</p>{neck && worse && <p className="mt-2 font-semibold">Nagły, najsilniejszy w życiu ból głowy, opadający kącik ust, bełkotliwa mowa, podwójne widzenie, drętwa lub słaba ręka albo chwiejny chód: dzwoń pod 112. Nowe drętwienie rąk albo zawroty głowy: jeszcze dziś do lekarza.</p>}<a href={href} className="btn btn-main mt-3 w-full">{!r.work ? 'Kiedy 112, kiedy lekarz' : mine ? 'Otwórz swój plan' : r.work && p ? 'Pokaż, gdzie pracować' : 'Sprawdź jeszcze raz'}<Icon name="next" className="size-5" /></a></Note>;
}
function Tools2({ nerves, onNerves }: { nerves: boolean; onNerves: () => void }) {
  return <div className="stage-tools mt-14 flex flex-col items-start gap-2"><button type="button" className="hud-btn" aria-pressed={nerves} onClick={onNerves}><Icon name="warn" className="size-5" />Gdzie nie uciskać</button><Spin /></div>;
}
const Spin = () => { const { stage } = useStage(); return <div className="flex gap-2"><HandButton /><button type="button" className="hud-btn" aria-label="Obróć w lewo" onClick={() => stage?.nudge({ az: -45 })}><Icon name="back" className="size-5" /></button><button type="button" className="hud-btn" aria-label="Obróć w prawo" onClick={() => stage?.nudge({ az: 45 })}><Icon name="next" className="size-5" /></button></div>; };
