import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Side, Sport, Urgency } from '../types';
import { POINT_MUSCLE, TEST } from '../data';
import { GROUPS, PLACE, PLACES } from '../data/places';
import { MOVES, ONSETS, SIGNS, SPORTS, SPREADS, WHENS, type Opt } from '../data/vocab';
import { JOINTS } from '../data/joints';
import { RUN_FAULTS } from '../data/running';
import { decide, gatesFor, newCase, nextTest, optionsFor, outcome, plan, type Case, type Fit, type Match } from '../engine/triage';
import { useApp, go, uid } from '../hooks/app';
import { useStage } from '../hooks/stage';
import { EMPTY as BARE } from '../scene/empty';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { Chip, Evidence, Fold, Icon, Items, Note, Row, Scale } from '../components/ui';

type StepId = 'sport' | 'miejsce' | 'pilne' | 'jak' | 'ruchy' | 'objawy' | 'testy' | 'wynik';
const ORDER: StepId[] = ['sport', 'miejsce', 'pilne', 'jak', 'ruchy', 'objawy', 'testy', 'wynik'];
const FIT: Record<Fit, string> = { mocno: 'Odpowiedzi mocno do tego pasują', dosc: 'Odpowiedzi dość dobrze do tego pasują', slabo: 'To tylko luźne dopasowanie' };
const name = (list: Opt[], id: string) => list.find((o) => o.id === id)?.name ?? id;
const toggle = (a: string[], id: string) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]);

export function Pain({ sub }: { sub: string | undefined }) {
  const { state, dispatch } = useApp(); const { stage } = useStage();
  const k = state.draft?.k ?? newCase(), step = (ORDER.includes(sub as StepId) && (k.places.length || sub === 'sport' || sub === 'miejsce') ? sub : 'sport') as StepId;
  const put = (p: Partial<Case>, next: string = step) => dispatch({ t: 'draft', draft: { k: { ...k, ...p }, step: next } });
  const [back, setBack] = useState(() => k.places.some((p) => PLACE[p]!.at[1] > -40)); const [near, setNear] = useState<string[]>([]); const [none, setNone] = useState(false);
  const test = useMemo(() => (step === 'testy' ? nextTest(k) : null), [step, k]); const zoom = step !== 'sport' && step !== 'miejsce';
  const focus = test ? test.focus : k.places[0], pose = test ? test.pose : 'stoi';

  useEffect(() => { // co widać
    if (!stage) return; const marks = (test && !k.places.includes(test.focus) ? [test.focus, ...k.places] : k.places).map((p) => { const q = stage.place(p, k.side); return { at: q.at, r: q.r * 1.1, color: test && p === test.focus && !k.places.includes(p) ? '#0f766e' : '#c2362b', a: 0.62, style: 0 as const }; });
    stage.set({ ...BARE, pose, marks, labels: focus && zoom ? [{ at: stage.place(focus, k.side).at, text: PLACE[focus]!.name, tone: 'stop' }] : [] });
  }, [stage, k.places, k.side, step, test?.id]); // eslint-disable-line
  useEffect(() => { // kamera
    if (!stage) return; if (!zoom || !focus) { const T = stage.place('brzuch', 'R').at.clone().set(0, 0.92, 0); stage.look({ at: T, d: 3.3, az: back ? 180 : 0, el: 3 }); return; }
    const q = stage.place(focus, k.side); stage.look({ at: q.at, n: q.n, d: 1.05 });
  }, [stage, step, back, focus, k.side, zoom, pose]);
  useEffect(() => {
    if (!stage || step !== 'miejsce') return;
    stage.onPick = (p) => { if (!p) return; const side: Side = p.at.x <= 0 ? 'R' : 'L'; const d = PLACES.map((x) => ({ id: x.id, d: stage.place(x.id, side).at.distanceTo(p.at) })).sort((a, b) => a.d - b.d); const hit = d[0]!.id; setNear(d.slice(0, 5).filter((x) => x.d < 0.13).map((x) => x.id)); put({ side, places: k.places.includes(hit) ? k.places.filter((x) => x !== hit) : [...k.places, hit].slice(-3), gates: [], tests: {} }); };
    return () => { stage.onPick = null; };
  }, [stage, step, k]); // eslint-disable-line

  const i = ORDER.indexOf(step), to = (s: StepId) => { put({}, s); go(`/boli/${s}`); };
  const gates = gatesFor(k.places), urgent = k.gates.length > 0;
  const forward = () => { if (step === 'pilne' && urgent) return to('wynik'); if (step === 'objawy' && !nextTest(k)) return to('wynik'); to(ORDER[i + 1]!); };
  const canGo = step === 'miejsce' ? k.places.length > 0 : step === 'pilne' ? urgent || none : true;
  const prev = () => { if (step === 'wynik' && urgent) return to('pilne'); if (step === 'wynik' && !Object.keys(k.tests).length) return to('objawy'); to(ORDER[i - 1]!); };
  const answer = (r: 'tak' | 'nie' | 'nie-wiem') => { if (!test) return; const tests = { ...k.tests, [test.id]: r }; put({ tests }); if (!nextTest({ ...k, tests })) go('/boli/wynik'); };
  useEffect(() => { if (step === 'testy' && !test) go('/boli/wynik'); }, [step, test]);

  const many = (title: string, list: Opt[], field: 'moves' | 'when' | 'signs') => list.length > 0 && <fieldset><legend className="mb-2 font-semibold">{title}</legend><div className="flex flex-wrap gap-2">{list.map((o) => <Chip key={o.id} on={k[field].includes(o.id)} onClick={() => put({ [field]: toggle(k[field], o.id) })}>{o.name}</Chip>)}</div></fieldset>;
  let body: ReactNode = null, title = '';
  if (step === 'sport') { title = 'Po czym boli?'; body = <><p className="text-mute">Pomaga dobrać pytania i testy.</p><div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Sport">{SPORTS.map((s) => <Chip key={s.id} radio on={k.sport === s.id} onClick={() => put({ sport: s.id as Sport })}>{s.name}</Chip>)}<Chip radio on={k.sport === null} onClick={() => put({ sport: null })}>To nie od sportu</Chip></div></>; }
  if (step === 'miejsce') { title = 'Dotknij, gdzie boli'; body = <>
    <div className="flex gap-2"><button type="button" className="btn btn-quiet flex-1" onClick={() => setBack(!back)}><Icon name="turn" className="size-5" />{back ? 'Pokaż przód' : 'Pokaż tył'}</button><button type="button" className="btn btn-quiet flex-1" onClick={() => put({ side: k.side === 'R' ? 'L' : 'R' })}><Icon name="flip" className="size-5" />{k.side === 'R' ? 'Prawa strona' : 'Lewa strona'}</button></div>
    {k.places.length > 0 ? <div className="flex flex-wrap gap-2">{k.places.map((p) => <Chip key={p} on onClick={() => put({ places: k.places.filter((x) => x !== p) })}>{PLACE[p]!.name}</Chip>)}</div> : <p className="text-mute">Obróć ciało i stuknij w miejsce bólu. Możesz zaznaczyć do trzech.</p>}
    {near.some((n) => !k.places.includes(n)) && <div><p className="mb-1.5 text-base text-mute">A może dokładniej tutaj?</p><div className="flex flex-wrap gap-2">{near.filter((n) => !k.places.includes(n)).slice(0, 4).map((n) => <Chip key={n} on={false} onClick={() => put({ places: [...k.places.slice(0, -1), n], gates: [], tests: {} })}>{PLACE[n]!.name}</Chip>)}</div></div>}
    <Fold title="Wybierz z listy">{GROUPS.map((g) => <div key={g.id} className="mb-3"><p className="mb-1.5 text-base font-semibold text-mute">{g.name}</p><div className="flex flex-wrap gap-2">{PLACES.filter((p) => p.group === g.id).map((p) => <Chip key={p.id} on={k.places.includes(p.id)} onClick={() => put({ places: toggle(k.places, p.id).slice(-3), gates: [], tests: {} })}>{p.name}</Chip>)}</div></div>)}</Fold></>; }
  if (step === 'pilne') { title = 'Najpierw bezpieczeństwo'; body = <><p className="text-mute">Zaznacz wszystko, co się zgadza, nawet jeśli nie masz pewności.</p>
    <ul className="space-y-2">{gates.map((g) => <li key={g.id}><button type="button" role="checkbox" aria-checked={k.gates.includes(g.id)} onClick={() => { setNone(false); put({ gates: toggle(k.gates, g.id) }); }} className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left ${k.gates.includes(g.id) ? 'border-stop bg-stop/8' : 'border-line bg-panel'}`}><span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-2 ${k.gates.includes(g.id) ? 'border-stop bg-stop text-white' : 'border-mute'}`}>{k.gates.includes(g.id) && <Icon name="check" className="size-4" />}</span>{g.q}</button></li>)}</ul>
    <button type="button" className={`btn w-full ${none && !urgent ? 'btn-main' : 'btn-quiet'}`} aria-pressed={none && !urgent} onClick={() => { put({ gates: [] }); setNone(true); }}>{none && !urgent && <Icon name="check" className="size-5" />}Nic z tego mnie nie dotyczy</button></>; }
  if (step === 'jak') { title = 'Jak to boli?'; body = <><fieldset><legend className="mb-2 font-semibold">Pokaż palcem lub dłonią. Co pasuje?</legend><div className="flex flex-wrap gap-2" role="radiogroup">{SPREADS.map((s) => <Chip key={s.id} radio on={k.spread === s.id} onClick={() => put({ spread: k.spread === s.id ? null : s.id })}>{s.name}</Chip>)}</div></fieldset><fieldset><legend className="mb-2 font-semibold">Jak się zaczęło?</legend><div className="flex flex-wrap gap-2" role="radiogroup">{ONSETS.map((s) => <Chip key={s.id} radio on={k.onset === s.id} onClick={() => put({ onset: k.onset === s.id ? null : s.id })}>{s.name}</Chip>)}</div></fieldset>{many('Kiedy boli?', optionsFor(WHENS, k, 'when'), 'when')}</>; }
  if (step === 'ruchy') { title = 'Przy czym boli?'; body = <><p className="text-mute">Zaznacz to, co naprawdę wywołuje ten ból. Najlepiej sprawdź teraz.</p>{many('Ruchy i sytuacje', optionsFor(MOVES, k, 'moves'), 'moves')}</>; }
  if (step === 'objawy') { title = 'Czy jest coś jeszcze?'; body = many('Zaznacz, co się zgadza', optionsFor(SIGNS, k, 'signs'), 'signs') || <p>Nie mam tu więcej pytań do tego miejsca.</p>; }
  if (step === 'testy' && test) { title = test.name; body = <>
    <p className="text-base text-mute">{`Test ${Object.keys(k.tests).length + 1}, najwyżej 4. ${test.who === 'sam' ? 'Zrobisz go bez pomocy.' : 'Potrzebna druga osoba.'}`}</p><Items list={test.how} num />{test.safety && <Note tone="warn">{test.safety}</Note>}
    <Note tone="main" title="Zaznacz „tak”, jeśli">{test.positive}</Note><Fold title="Ile wart jest ten test?"><p>{test.worth}</p></Fold></>; }
  if (step === 'wynik') return <Result k={k} onBack={prev} />;
  return (
    <>
      <Tools back={{ href: '/', label: 'Gabinet' }} plain={!['miejsce', 'testy'].includes(step)} />
      <Sheet id={step + (test?.id ?? '')} size={step === 'miejsce' || step === 'testy' || step === 'sport' ? 'mid' : 'true'} foot={step === 'testy'
        ? <div className="flex gap-2"><button type="button" className="btn btn-main flex-1" onClick={() => answer('tak')}>Tak</button><button type="button" className="btn btn-quiet flex-1" onClick={() => answer('nie')}>Nie</button><button type="button" className="btn btn-quiet flex-1" onClick={() => answer('nie-wiem')}>Nie wiem</button></div>
        : <div className="flex gap-2">{i > 0 && <button type="button" className="btn btn-quiet" onClick={prev}><Icon name="back" className="size-5" />Wstecz</button>}<button type="button" className="btn btn-main flex-1" disabled={!canGo} onClick={forward}>{step === 'pilne' && urgent ? 'Co robić?' : step === 'miejsce' && !k.places.length ? 'Zaznacz miejsce' : 'Dalej'}</button></div>}>
        <div className="space-y-4"><h1 className="text-2xl">{title}</h1>{body}{step === 'testy' && <button type="button" className="min-h-11 font-semibold text-main" onClick={() => go('/boli/wynik')}>Pomiń testy i pokaż wynik</button>}</div>
      </Sheet>
    </>
  );
}

const URG: Record<Exclude<Urgency, 'sam'>, { t: string; d: string }> = {
  teraz: { t: 'Dzwoń pod 112', d: 'Nie masuj i nie czekaj, aż przejdzie.' }, dzis: { t: 'Jeszcze dziś: SOR albo nocna pomoc', d: 'Nie masuj tego miejsca, dopóki ktoś Cię nie zbada.' }, tydzien: { t: 'Umów lekarza lub fizjoterapeutę w tym tygodniu', d: 'To trzeba zbadać, zanim zaczniesz tu mocniej pracować.' },
};
function why(m: Match, k: Case): string[] { return m.why.map((w) => { const [t, id] = [w[0], w.slice(2)]; return t === 'm' ? name(MOVES, id) : t === 'w' ? name(WHENS, id) : t === 's' ? name(SIGNS, id) : `Test „${TEST[id]!.name}”: ${k.tests[id] === 'tak' ? 'tak' : 'nie'}`; }); }

export function Result({ k, onBack }: { k: Case; onBack: () => void }) {
  const { dispatch, state } = useApp(); const { stage } = useStage(); const v = useMemo(() => decide(k), [k]); const pts = plan(v), c = v.top?.c; const key = `boli-${k.places.join()}`;
  const mem = (x: string) => { try { const n = sessionStorage.getItem(`${key}-${x}`); return n === null ? null : +n; } catch { return null; } }; const keep = (x: string, n: number) => { try { sessionStorage.setItem(`${key}-${x}`, String(n)); } catch { /* bez zapamiętania też działa */ } };
  const [before, setBefore] = useState(() => mem('przed')), [after, setAfter] = useState(() => mem('po')), [kept, setKept] = useState(false);
  useEffect(() => { if (!stage || !k.places[0]) return; const q = stage.place(k.places[0], k.side); stage.set({ ...BARE, pose: 'stoi', marks: k.places.map((p) => { const x = stage.place(p, k.side); return { at: x.at, r: x.r * 1.1, color: '#c2362b', a: 0.62, style: 0 as const }; }) }); stage.look({ at: q.at, n: q.n, d: 1.2 }); }, [stage]); // eslint-disable-line
  const u = v.gate?.urgency ?? v.soon ?? (v.kind === 'pilne' || v.kind === 'lekarz' ? (c && c.urgency !== 'sam' ? c.urgency : v.rule[0]?.c.urgency ?? 'tydzien') : null); const urg = u && u !== 'sam' ? URG[u] : null;
  const o = before !== null && after !== null ? outcome(before, after) : null; const joints = c && v.hands ? JOINTS.filter((j) => j.conditions.includes(c.id) && j.who !== 'fizjo') : [];
  const faults = c && k.sport === 'bieganie' && c.urgency === 'sam' ? RUN_FAULTS.filter((f) => f.conditions.includes(c.id)).slice(0, 4) : [];
  const save = () => { dispatch({ t: 'log', e: { id: uid(), at: new Date().toISOString(), kind: 'bol', ref: c?.id ?? v.gate?.id ?? '', title: `${PLACE[k.places[0]!]!.name}${c ? `: ${c.name}` : ''}`, side: PLACE[k.places[0]!]!.mid ? null : k.side, before, after, next: null, note: '' } }); setKept(true); };
  return (
    <>
      <Tools back={{ href: '/', label: 'Gabinet' }} plain />
      <Sheet id="wynik" size="true" foot={<div className="flex gap-2"><button type="button" className="btn btn-quiet flex-1" onClick={onBack}><Icon name="back" className="size-5" />Popraw odpowiedzi</button><button type="button" className="btn btn-quiet flex-1" onClick={() => { try { ['przed', 'po'].forEach((x) => sessionStorage.removeItem(`${key}-${x}`)); } catch { /* nic */ } dispatch({ t: 'draft', draft: null }); go('/boli'); }}>Zacznij od nowa</button></div>}>
        <div className="space-y-5">
          {urg && <div className="rounded-2xl bg-stop p-4 text-white"><p className="text-xl font-bold">{urg.t}</p><p className="mt-1">{urg.d}</p>{u === 'teraz' && <a className="btn mt-3 w-full bg-white text-stop" href="tel:112">Zadzwoń 112</a>}</div>}
          {v.gate && <div><h1 className="text-2xl">{v.gate.title}</h1><p className="mt-2">{v.gate.what}</p></div>}
          {!v.gate && v.kind === 'nie-wiem' && <div><h1 className="text-2xl">Nie wiem, co to jest</h1><p className="mt-2">{v.reason} Lepiej to powiedzieć, niż zgadywać. Popraw odpowiedzi albo pokaż to miejsce fizjoterapeucie, jeśli boli dłużej niż 2 tygodnie lub narasta.</p></div>}
          {!v.gate && c && v.kind !== 'nie-wiem' && <>
            <div><p className="font-semibold text-mute">{v.kind === 'pilne' ? 'To może być' : 'Najbardziej pasuje'}</p><h1 className="text-2xl">{c.name}</h1><p className="text-base text-mute">{c.med}</p><p className="mt-2">{c.what}</p></div>
            <div className="rounded-xl bg-raised p-3"><p className="font-semibold">{FIT[v.fit]}</p>{v.top!.why.length > 0 && <p className="mt-1 text-base">Przemawia za tym: {why(v.top!, k).map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join('; ')}.</p>}<p className="mt-1 text-base">{c.tellApart}</p></div>
            {v.because && <Note tone="stop" title="Dlaczego bez masażu">{v.because}</Note>}
            {v.rule.length > 0 && <Note tone="stop" title="Tego nie da się tu wykluczyć">{v.rule.map((m) => <p key={m.c.id} className="mt-1"><b>{m.c.name}.</b> {m.c.doctorIf}</p>)}</Note>}
            {v.hands && pts.length > 0 ? <section className="space-y-3"><h2 className="text-xl">{c.massage === 'lekko' ? 'Praca rękami, lekko' : 'Praca rękami'}</h2><p>{c.handsNote}</p>
              <Scale label={`Najpierw zrób ten ruch: ${c.retest.charAt(0).toLowerCase()}${c.retest.slice(1)} Ile boli teraz?`} value={before} onChange={(n) => { setBefore(n); keep('przed', n); setKept(false); }} />
              <ol className="overflow-hidden rounded-2xl border border-line">{pts.map((p, n) => <li key={p} className="border-b border-line last:border-b-0"><a href={`#/punkt/${p}/${k.side}/boli`} className="flex min-h-16 items-center gap-3 px-3 py-2 active:bg-raised"><span className="num grid size-8 shrink-0 place-items-center rounded-full bg-main font-bold text-white">{n + 1}</span><span className="min-w-0 flex-1"><b className="block">{POINT_MUSCLE[p]!.pl}</b><span className="block text-base leading-snug text-mute">{POINT_MUSCLE[p]!.points.find((x) => x.id === p)!.name}</span></span><Icon name="next" className="size-5 text-mute" /></a></li>)}</ol>
              <Note tone="warn" title="Nie rób">{c.avoid}</Note>
              <Scale label="Po pracy zrób ten sam ruch. Ile boli?" value={after} onChange={(n) => { setAfter(n); keep('po', n); setKept(false); }} />
              {o && <Note tone={o.id === 'lepiej' ? 'ok' : o.id === 'gorzej' ? 'stop' : 'warn'} title={o.title}>{o.text}</Note>}
            </section> : <Note tone="stop" title="Tu bez masażu">{c.massage === 'nie' ? `${c.handsNote} ${c.avoid}` : 'Najpierw niech ktoś to zbada. Do tego czasu nie uciskaj i nie rozciągaj tego miejsca.'}</Note>}
            {joints.length > 0 && <section><h2 className="mb-1 text-xl">Staw w ruchu, bez bólu</h2><p className="text-base text-mute">Dodatek, gdy sam masaż nie wystarcza.</p>{joints.slice(0, 3).map((j) => <Row key={j.id} href={`/stawy/${j.id}/boli`} title={j.name} sub={j.short} />)}</section>}
            {c.now.length > 0 && <section><h2 className="mb-2 text-xl">Co pomaga od razu</h2><Items list={c.now} /></section>}
            {c.fix.length > 0 && <section className="rounded-2xl border-2 border-main p-4"><h2 className="text-xl text-deep">Co to naprawi na dłużej</h2><p className="mb-2 text-base text-mute">Masaż daje ulgę. To usuwa przyczynę.</p><Items list={c.fix} /></section>}
            {faults.length > 0 && <section><h2 className="mb-1 text-xl">Co w bieganiu mogło się dołożyć</h2>{faults.map((f) => <Row key={f.id} href={`/bieganie/${f.id}/boli`} title={f.name} sub={`Hasło: ${f.cue}`} />)}<Row href="/bieganie/buty" title="Moje buty" sub="Sprawdź, czy boli w jednej parze częściej" /></section>}
            {c.sport && <section><h2 className="mb-1 text-xl">Trening</h2><p>{c.sport}</p>{c.time && <p className="mt-1 text-mute">{c.time}</p>}</section>}
            <Note tone="warn" title="Kiedy do lekarza">{c.doctorIf}</Note>
            <div>{v.also.length > 0 && <Fold title="Co jeszcze jest możliwe">{v.also.map((m) => <p key={m.c.id} className="mb-3"><b>{m.c.name}.</b> {m.c.what} {m.c.tellApart}</p>)}</Fold>}<Evidence ev={c.ev} note={c.evNote} advice={!v.hands} /></div>
          </>}
          <button type="button" className="btn btn-main w-full" disabled={kept} onClick={save}><Icon name={kept ? 'check' : 'plus'} className="size-5" />{kept ? 'Zapisane w dzienniku' : 'Zapisz w dzienniku'}</button>
          {kept && o && <p className="text-center text-base text-mute">Jutro zapytam, czy ulga została.</p>}{state.log.length === 0 && !kept && <p className="text-center text-base text-mute">Zapis zostaje tylko na tym urządzeniu.</p>}
        </div>
      </Sheet>
    </>
  );
}
