import { EXTRAS } from './data/dodatkowe';
import { useEffect, useRef } from 'react';
import type { Side } from './types';
import { POINT_MUSCLE, MUSCLES, TESTS } from './data';
import { ClassicGuide, Classics, TestCard, Tests } from './views/Tests';
import { EMOTIONS } from './data/emotions';
import { JOINTS } from './data/joints';
import { ROUTINES } from './data/routines';
import { STOP_SIGNALS, TECHNIQUES } from './data/techniques';
import { AppProvider, useApp, useRoute } from './hooks/app';
import { StageProvider } from './hooks/stage';
import { allowVoice, Icon, Page } from './components/ui';
import { ClotStop } from './components/Clot';
import { legScreen } from './engine/noga';
import { Home } from './views/Home';
import { Pain, PainAt } from './views/Pain';
import { GlowaDziennik, GlowaNapad, GlowaStart, GlowaTyp, GlowaWynik, GlowaWywiad } from './views/Glowa';
import { TYPY } from './data/glowa';
import type { Rodzaj } from './engine/glowa';
import { PLACE } from './data/places';
import { Guide } from './views/Guide';
import { EmotionGuide, Emotions } from './views/Emotions';
import { Gear, JointGuide, Joints, Journal, Methods, More, Muscles, Rules, Sources, TechniqueGuide, Techniques, Urgent } from './views/More';
import { Practice, StudyCard, StudyList } from './views/Study';
import { Distances, FaultGuide, GoodStep, InShoes, Running, Shoes } from './views/Running';
import { RUN_FAULTS } from './data/running';
import { GoodCrawl, SwimFault, Swimming } from './views/Swimming';
import { SWIM_FAULTS } from './data/swimming';
import { ExerciseGuide, Exercises } from './views/Exercises';
import { Return } from './views/Return';
import { After, AFTER, RoutineGuide, Routines } from './views/Routines';
import { Specjalne } from './views/Specjalne';
import { BoneGuide, Bones, CountSpine, Parade } from './views/Bones';
import { BONES } from './data/atlas';
import { EXERCISES } from './data/exercises';
import { GearGuide } from './views/GearGuide';
import { GEAR_SHOWN } from './motion/sprzet';
import type { GearId } from './types';
import { PlanGuide } from './views/Plan';
import { CLASSICS } from './data/klasyczne';
import { Oops } from './components/Oops';
import { Update } from './components/Update';

const TABS = [{ id: '', label: 'Gabinet', icon: 'body' }, { id: 'boli', label: 'Co boli?', icon: 'target' }, { id: 'emocje', label: 'Emocje', icon: 'heart' }, { id: 'po', label: 'Trening', icon: 'run' }, { id: 'wiecej', label: 'Więcej', icon: 'list' }];
export const App = () => <AppProvider><Shell /></AppProvider>;
const has = (l: { id: string }[], id?: string) => !!id && l.some((x) => x.id === id);

function Shell() {
  const { state, dispatch, saved } = useApp(); const [page = '', a, b, c, d] = useRoute(); const main = useRef<HTMLElement>(null), stop = !!state.clot && legScreen(page, a);
  useEffect(() => allowVoice(state.voice), [state.voice]);
  useEffect(() => { document.documentElement.classList.toggle('duze', state.big); }, [state.big]);
  const guide = stop ? null : page === 'glowa' && a !== 'dziennik' ? (!a ? <GlowaStart /> : a === 'typ' && !!b && b in TYPY ? <GlowaTyp key={b} id={b as Rodzaj} /> : a === 'napad' ? <GlowaNapad /> : a === 'wynik' ? <GlowaWynik /> : <GlowaWywiad sub={a} />) : page === 'punkt' && !!a && a in POINT_MUSCLE ? <Guide key={a} point={a} side0={b === 'L' ? 'L' : ('R' as Side)} from={c} cond={d} /> : page === 'emocje' && has(EMOTIONS, a) ? <EmotionGuide key={a} id={a!} /> : page === 'po' && has(ROUTINES, a) ? <RoutineGuide key={a} id={a!} /> : page === 'sprzet' && !!a && GEAR_SHOWN.includes(a as GearId) ? <GearGuide key={a} id={a as GearId} /> : page === 'prowadz' ? <PlanGuide key={a ?? 'razem'} only={a} /> : page === 'nauka' && (has(MUSCLES, a) || has(EXTRAS, a)) ? <StudyCard key={a} id={a!} /> : page === 'testy' && a === 'klasyczne' && has(CLASSICS, b) ? <ClassicGuide key={b} id={b!} /> : page === 'testy' && has(TESTS, a) ? <TestCard key={a} id={a!} /> : page === 'techniki' && has(TECHNIQUES, a) ? <TechniqueGuide key={a} id={a!} /> : page === 'stawy' && has(JOINTS, a) ? <JointGuide key={a} id={a!} from={b} /> : page === 'bieganie' && a === 'krok' ? <GoodStep /> : page === 'bieganie' && a === 'dystanse' ? <Distances /> : page === 'bieganie' && a === 'w-butach' ? <InShoes /> : page === 'bieganie' && a !== 'skok-obciazenia' && has(RUN_FAULTS, a) ? <FaultGuide key={a} id={a!} from={b} /> : page === 'plywanie' && a === 'kraul' ? <GoodCrawl /> : page === 'plywanie' && has(SWIM_FAULTS, a) ? <SwimFault key={a} id={a!} from={b} /> : page === 'cwiczenia' && has(EXERCISES, a) ? <ExerciseGuide key={a} id={a!} from={b} /> : page === 'boli' && a === 'tu' && !!b && b in PLACE ? <PainAt key={b} place={b} side={c === 'L' ? 'L' : 'R'} /> : page === 'boli' ? <Pain sub={a} /> : page === 'cwicz' ? <Practice key={a ?? 'miesnie'} what={a === 'kosci' ? 'kosci' : 'miesnie'} /> : page === 'kosci' && a === 'kregi' ? <CountSpine /> : page === 'kosci' && a === 'pod-rzad' ? <Parade /> : page === 'kosci' && has(BONES, a) ? <BoneGuide key={a} id={a!} named={b === 'fachowe'} /> : null;
  const text = guide ? null : stop ? <Page title="Najpierw lekarz" back={page === 'powrot' ? '/bieganie' : `/${page}`}><ClotStop /></Page> : { emocje: <Emotions />, po: a && a in AFTER ? <After id={a} /> : <Routines />, wiecej: <More />, glowa: <GlowaDziennik />, miesnie: <Muscles />, cwiczenia: <Exercises />, powrot: <Return from={a} back={b} />, bieganie: a === 'buty' ? <Shoes /> : a === 'skok-obciazenia' ? <FaultGuide id={a} from={b} /> : <Running />, plywanie: <Swimming />, techniki: <Techniques />, specjalne: <Specjalne id={a} />, stawy: <Joints />, sprzet: <Gear />, metody: <Methods />, zasady: <Rules />, pilne: <Urgent />, dziennik: <Journal />, zrodla: <Sources />, kosci: <Bones />, nauka: <StudyList />, testy: a === 'klasyczne' ? <Classics /> : <Tests /> }[page] ?? null;
  const is3d = !text, tab = ['', 'boli', 'emocje', 'po'].includes(page) ? page : page === 'glowa' ? 'boli' : ['bieganie', 'plywanie', 'cwiczenia', 'powrot'].includes(page) ? 'po' : text || page === 'cwicz' || ['techniki', 'stawy', 'kosci', 'nauka', 'testy'].includes(page) ? 'wiecej' : ''; const key = [page, a, b].join('/');
  useEffect(() => { if (!is3d) main.current?.focus({ preventScroll: true }); }, [key, is3d]);
  return (
    <div className={guide ? 'no-nav' : 'with-nav'}>
      <StageProvider active={is3d}>
        {!guide && <nav aria-label="Główna nawigacja" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:top-0 lg:bottom-auto lg:border-t-0 lg:border-b"><div className="mx-auto flex max-w-5xl">{TABS.map((t) => <a key={t.id} href={`#/${t.id}`} aria-current={tab === t.id ? 'page' : undefined} className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 text-[0.9rem] font-semibold lg:flex-row lg:gap-2 lg:text-base ${tab === t.id ? 'text-main' : 'text-mute'}`}><Icon name={t.icon} />{t.label}</a>)}</div></nav>}
        <main ref={main} tabIndex={-1} className={is3d ? 'outline-none' : 'px-4 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-28 outline-none lg:pt-24 lg:pb-10'}>
          {!saved && <p role="alert" className="relative z-20 mb-4 rounded-xl border border-stop bg-panel p-3">Ta przeglądarka nie zapisuje danych, np. w trybie prywatnym. Dziennik zniknie po zamknięciu strony.</p>}
          <Oops at={key}>{guide ?? text ?? <Home />}</Oops>
        </main>
      </StageProvider>
      {!state.agreed && <Welcome big={state.big} onBig={() => dispatch({ t: 'big' })} onOk={() => dispatch({ t: 'agree' })} />}
      <Update />
    </div>
  );
}
function Welcome({ big, onBig, onOk }: { big: boolean; onBig: () => void; onOk: () => void }) {
  const ref = useRef<HTMLDialogElement>(null); useEffect(() => { const d = ref.current; if (d && !d.open) { d.showModal(); d.scrollTop = 0; } }, []);
  return <dialog ref={ref} onCancel={(e) => e.preventDefault()} className="m-auto max-h-[92dvh] w-[min(34rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-panel p-5 text-ink backdrop:bg-ink/45" aria-labelledby="zasady-tytul">
    <h1 id="zasady-tytul" autoFocus tabIndex={-1} className="text-2xl outline-none">Zanim położysz na kimś dłonie</h1>
    <p className="mt-2">Apka pokazuje, gdzie i jak pracować, ale nikogo nie bada. Gdy napisze, że coś trzeba pokazać lekarzowi, nie masuj tego miejsca.</p>
    <p className="mt-4 mb-2 font-bold">Przerwij od razu, gdy pojawi się:</p><ul className="space-y-2">{STOP_SIGNALS.slice(0, 5).map((s) => <li key={s.t}><b className="text-stop">{s.t}.</b> {s.d}</li>)}</ul>
    <button type="button" role="switch" aria-checked={big} onClick={onBig} className="mt-4 min-h-12 w-full rounded-xl border-2 border-line px-4 text-left font-semibold">Większe litery: {big ? 'włączone' : 'wyłączone'}</button>
    <button type="button" className="btn btn-main mt-3 min-h-14 w-full text-lg" onClick={onOk}>Rozumiem, zaczynamy</button></dialog>;
}
