import { useEffect, useMemo, useState } from 'react';
import type { Emotion, EmotionStep, Side } from '../types';
import { CRISIS, EMOTION_FRAME, EMOTION_TRUTH, EMOTIONS, GROUNDING } from '../data/emotions';
import { SOMATICS } from '../data/somatics';
import { PLACE } from '../data/places';
import { useApp, uid } from '../hooks/app';
import { Player, type PStep } from '../components/Player';
import { EV, Evidence, Fold, Icon, Items, Note, Page, Row } from '../components/ui';
import { emoClip } from '../motion/solo';
import { useStage } from '../hooks/stage';
import { EMPTY as BARE } from '../scene/empty';
import { Sheet } from '../components/Sheet';
import { Tools } from '../components/Tools';
import { HINT } from './Guide';

const Crisis = () => <ul className="space-y-3">{CRISIS.map((c) => <li key={c.name}>{/\d{3}/.test(c.num) ? <a className="font-bold text-stop underline" href={`tel:${c.num.replace(/\s/g, '')}`}>{c.num}</a> : <b>{c.num}</b>} <b>{c.name}.</b> {c.when}</li>)}</ul>;
export const Emotions = () => (
  <Page title="Emocje w ciele" lead="Gdzie ludzie je czują i jak pomóc dotykiem, we dwoje albo w pojedynkę.">
    <div className="rounded-2xl bg-panel px-4">{EMOTIONS.map((e) => <Row key={e.id} href={`/emocje/${e.id}`} title={e.name} sub={e.short} />)}</div>
    <h2 className="mt-8 mb-2 text-xl">Zanim położysz dłonie</h2><ol className="space-y-3">{EMOTION_FRAME.map((f, i) => <li key={f.t} className="flex gap-3"><span className="num grid size-7 shrink-0 place-items-center rounded-full bg-main text-sm font-bold text-white">{i + 1}</span><p><b>{f.t}.</b> {f.d}</p></li>)}</ol>
    <div className="mt-6 rounded-2xl bg-panel px-4"><Fold title="Co jest prawdą, a co legendą"><Items list={EMOTION_TRUTH} /></Fold><Fold title="Gdy emocji robi się za dużo"><Items list={GROUNDING} num /></Fold><Fold title="Telefony, gdy ktoś jest w kryzysie"><Crisis /></Fold></div>
    <h2 className="mt-8 mb-1 text-xl">Metody pracy z emocjami przez ciało</h2><p className="mb-3 text-mute">Co z nich brać do domu, a co zostawić terapeucie.</p>
    <div className="rounded-2xl bg-panel px-4">{SOMATICS.map((s) => <Fold key={s.id} title={s.name} tag={<span className={`rounded-md border px-1.5 py-0.5 text-sm font-semibold ${EV[s.ev].c}`}>{EV[s.ev].t}</span>}><div className="space-y-3"><p>{s.idea} <span className="text-mute">{s.origin}</span></p>{s.take.length > 0 && <div><p className="mb-1 font-semibold">W domu</p><Items list={s.take} /></div>}<p><b>Zostaw terapeucie:</b> {s.leave}</p><p className="text-base text-mute">{s.evNote}</p></div></Fold>)}</div>
  </Page>
);
const HANDS = new Set(['dlon', 'palce-reki']);
type With = 'dwoje' | 'sam';
/** Podpowiedzi przy zegarze zależą od chwytu: kółka opuszkami to co innego niż ściskanie całą dłonią. */
const hintOf = (s: EmotionStep): string[] => (s.motion !== 'ugniatanie' ? HINT[s.motion] : s.grip === 'opuszki' ? ['Wolne kółka. Skóra jedzie razem z palcami, nie ślizgasz się po niej.', 'Zapytaj: „Więcej, mniej, czy tak jest dobrze?”.', 'Kończ coraz lżej.'] : s.grip === 'kciuki' ? ['Kciuki na zmianę, powoli i miękko.', 'Zapytaj: „Więcej, mniej, czy tak jest dobrze?”.', 'Kończ coraz lżej.'] : ['Ściskaj całą dłonią na wydechu, puszczaj na wdechu.', 'Przesuń się o szerokość dłoni i powtórz.', 'Kończ coraz lżej.']);
const SOLO_HINT = ['Rób to powoli. Nic nie musi się wydarzyć.', 'Zauważ, czy wydech robi się dłuższy.', 'Kończ łagodnie, bez pośpiechu.'];
/** Zanim zaczniesz: z kim, pytania, które mogą zatrzymać pracę, i trzy zasady. */
function Before({ e, mode, onMode, onStart }: { e: Emotion; mode: With; onMode: (m: With) => void; onStart: () => void }) {
  const { stage } = useStage(); const [yes, setYes] = useState<number[]>([]), [none, setNone] = useState(false), ask = e.ask ?? [], hit = yes.map((i) => ask[i]!), now = hit.some((x) => x.now);
  useEffect(() => { if (!stage) return; const spots = [...e.felt, ...(e.cool ?? [])]; stage.set({ ...BARE, pose: 'stoi', marks: spots.map((p) => { const q = stage.place(p, 'R'); return { at: q.at, r: q.r * 1.1, color: '#c2362b', a: 0.55, style: 0 as const }; }) }); stage.look({ at: stage.place('klatka', 'R').at.clone().setX(0), n: stage.place('mostek', 'R').n.clone().setY(0), d: 2.4 }); }, [stage, e]);
  return <><Tools back={{ href: '/emocje', label: 'Emocje' }} plain /><Sheet id={`przed-${e.id}`} size="true" foot={<button type="button" className="btn btn-main min-h-14 w-full text-lg" disabled={hit.length > 0 || (ask.length > 0 && !none)} onClick={onStart}>Zaczynamy<Icon name="next" className="size-5" /></button>}><div className="space-y-5">
    <div><h1 className="text-2xl">{e.name}</h1><p className="mt-1 text-mute">{e.short}</p></div>
    <div className="grid grid-cols-2 gap-1 rounded-full border border-line bg-raised p-1" role="radiogroup" aria-label="Z kim pracujesz">{([['dwoje', 'We dwoje'], ['sam', 'W pojedynkę']] as const).map(([v, n]) => <button key={v} type="button" role="radio" aria-checked={mode === v} onClick={() => onMode(v)} className={`min-h-12 rounded-full font-bold ${mode === v ? 'bg-main text-white' : ''}`}>{n}</button>)}</div>
    {ask.length > 0 && <section><h2 className="mb-2 text-xl">Czy coś z tego się zgadza?</h2><ul className="space-y-2">{ask.map((x, i) => <li key={x.q}><button type="button" role="checkbox" aria-checked={yes.includes(i)} onClick={() => { setNone(false); setYes(yes.includes(i) ? yes.filter((n) => n !== i) : [...yes, i]); }} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left ${yes.includes(i) ? 'border-stop bg-stop/8' : 'border-line'}`}><span className={`grid size-6 shrink-0 place-items-center rounded-md border-2 ${yes.includes(i) ? 'border-stop bg-stop text-white' : 'border-mute'}`}>{yes.includes(i) && <Icon name="check" className="size-4" />}</span>{x.q}</button></li>)}<li><button type="button" role="checkbox" aria-checked={none} onClick={() => { setNone(!none); setYes([]); }} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left font-semibold ${none ? 'border-main bg-main/8' : 'border-line'}`}><span className={`grid size-6 shrink-0 place-items-center rounded-md border-2 ${none ? 'border-main bg-main text-white' : 'border-mute'}`}>{none && <Icon name="check" className="size-4" />}</span>Nic z tego</button></li></ul></section>}
    {hit.length > 0 && <div className="rounded-2xl bg-stop p-4 text-white"><p className="text-xl font-bold">{now ? 'Dzwoń pod 112' : 'Dziś bez masażu'}</p>{hit.map((x) => <p key={x.q} className="mt-1">{x.then}</p>)}{now && <a className="btn mt-3 w-full bg-white text-stop" href="tel:112">Zadzwoń 112</a>}{hit.some((x) => x.then.includes('116 123')) && <a className="btn mt-3 w-full bg-white text-stop" href="tel:116123">Zadzwoń 116 123</a>}</div>}
    {!hit.length && <section><h2 className="mb-2 text-xl">{mode === 'dwoje' ? 'Umówcie się na trzy rzeczy' : 'Zanim zaczniesz'}</h2><Items num list={mode === 'dwoje' ? ['Zapytaj: „Mogę położyć tu rękę?”. Przy każdym nowym miejscu pytaj od nowa.', 'Ustalcie słowo „stop” i znak ręką. Po „stop” od razu zabierasz dłonie.', 'Przygotujcie koc i wodę. Wyciszcie telefony.'] : ['Znajdź miejsce, w którym nikt Ci nie przeszkodzi przez kilka minut.', 'Oczy mogą być otwarte. Możesz przestać w każdej chwili.', 'Gdy robi się gorzej: wstań, dociśnij stopy do podłogi, nazwij pięć rzeczy w pokoju.']} /></section>}
  </div></Sheet></>;
}
export function EmotionGuide({ id }: { id: string }) {
  const e = EMOTIONS.find((x) => x.id === id)!; const { dispatch } = useApp(); const [side, setSide] = useState<Side>('R'), [note, setNote] = useState(''), [kept, setKept] = useState(false), [on, setOn] = useState(false), [mode, setMode] = useState<With>(() => { try { return sessionStorage.getItem('emocje-z-kim') === 'sam' ? 'sam' : 'dwoje'; } catch { return 'dwoje'; } });
  useEffect(() => setOn(false), [id]); const pick = (m: With) => { setMode(m); try { sessionStorage.setItem('emocje-z-kim', m); } catch { /* bez zapamiętania też działa */ } };
  const steps = useMemo<PStep[]>(() => {
    const spots = [...e.felt, ...(e.cool ?? [])], map: PStep[] = e.feltText || e.muscleText ? [{ t: 'Gdzie to czuć w ciele', pose: 'stoi', at: spots[0] ?? e.muscle[0] ?? 'klatka', places: spots, tense: e.muscle, d: 2.4, body: <>{spots.length > 0 && e.muscle.length > 0 && <p className="flex flex-wrap gap-x-4 gap-y-1 text-base font-semibold"><span className="flex items-center gap-2"><span className="size-4 rounded-full bg-stop/60" />tu ludzie to czują</span><span className="flex items-center gap-2"><span className="size-4 rounded-full border-4 border-warn" />tu napinają się mięśnie</span></p>}{e.feltText && <p>{e.feltText}</p>}</>, ...(e.muscleText ? { after: <Fold title="Co się wtedy napina"><p>{e.muscleText}</p></Fold> } : {}) }] : [];
    if (mode === 'sam') return [...map, ...e.solo.map((s, i): PStep => ({ t: PLACE[s.place]!.name, pose: 'stoi', at: s.place, move: emoClip(s.clip)!, timer: { sec: s.sec, hint: SOLO_HINT }, body: <><p>{s.t}</p>{i === 0 && <p><b>Oddech.</b> {e.breath}</p>}</> }))];
    return [...map, ...e.steps.map((s, i): PStep => ({ t: PLACE[s.place]!.name, pose: s.pose, at: s.place, d: HANDS.has(s.place) ? 0.72 : s.both ? 1.2 : 0.95, ...(s.clip ? { move: emoClip(s.clip)! } : { hands: { grip: s.grip, motion: s.motion, both: s.both } }), timer: { sec: s.sec, hint: hintOf(s) }, body: <><p>{s.t}</p>{i === 0 && <p><b>Oddech.</b> {e.breath}</p>}</>, after: <div><Fold title="Co mówić"><Items list={e.say} /></Fold><Fold title="Na co uważać"><p>{e.watch}</p></Fold></div> }))];
  }, [e, mode]);
  const end = <div className="space-y-4"><h1 className="text-2xl">Po czym poznasz, że puściło</h1><Items list={e.done} />{e.never && <Note tone="stop" title="Tego nie rób">{e.never}</Note>}
    <div><label htmlFor="notatka" className="mb-1.5 block font-semibold">{mode === 'sam' ? 'Co zauważasz?' : 'Co zauważyliście?'}</label><textarea id="notatka" className="field min-h-24 py-2" value={note} onChange={(x) => { setNote(x.target.value); setKept(false); }} placeholder="Zostaje tylko na tym urządzeniu" /></div>
    <button type="button" className="btn btn-quiet w-full" disabled={kept} onClick={() => { dispatch({ t: 'log', e: { id: uid(), at: new Date().toISOString(), kind: 'emocja', ref: e.id, title: e.name, side: null, before: null, after: null, next: null, note } }); setKept(true); }}><Icon name={kept ? 'check' : 'plus'} className="size-5" />{kept ? 'Zapisane w dzienniku' : 'Zapisz w dzienniku'}</button>
    <div><Fold title="Gdy emocji robi się za dużo"><Items list={GROUNDING} num /></Fold><Fold title="Telefony, gdy ktoś jest w kryzysie"><Crisis /></Fold>{e.traditionText && <Fold title="Co mówi tradycja"><p>{e.traditionText}</p><p className="mt-2 text-base text-mute">To wierzenia i szkoły terapii, nie wynik badań.</p></Fold>}<Evidence ev={e.ev} note={e.evNote} /></div></div>;
  if (!on) return <Before key={id} e={e} mode={mode} onMode={pick} onStart={() => setOn(true)} />;
  return <Player id={`emocja-${id}-${mode}`} title={e.name} steps={steps} end={end} back={{ href: '/emocje', label: 'Emocje' }} side={side} onSide={setSide} />;
}
