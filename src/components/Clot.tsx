import { useEffect, useRef, type ReactNode } from 'react';
import { useApp } from '../hooks/app';
import type { Tear } from '../engine/noga';
import { Icon, Note } from './ui';

export const CLOT_ASK = ['Jedna łydka albo cała noga jest wyraźnie grubsza lub spuchnięta', 'Skóra jest cieplejsza, czerwona albo sina', 'Boli od wczoraj lub kilku dni bez treningu ani urazu', 'W ostatnich 3 miesiącach: operacja, gips, leżenie, długa podróż albo poród, a noga teraz boli', 'Nowotwór, ciąża, tabletki antykoncepcyjne albo inne hormony, a noga boli bez powodu', 'Był już kiedyś zakrzep'];
export const TEAR_ASK = 'Nagły, ostry ból, trzask albo siniak w tej nodze w ostatnich 2 tygodniach';
/** Czerwona tablica pojawia się w miejscu listy, więc arkusz wraca do jej początku. */
function Stop({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null); useEffect(() => { const e = ref.current; if (e?.closest('.sheet')) e.scrollIntoView({ block: 'start' }); }, []);
  return <div ref={ref} role="alert" className="scroll-mt-4"><Note tone="stop" title={title}>{children}</Note></div>;
}
/** Wynik „możliwy zakrzep” zamyka masaż obu nóg, dopóki ktoś go nie odwoła. */
export function ClotStop() {
  const { dispatch } = useApp(); const off = () => dispatch({ t: 'clot', at: null });
  return <Stop title="Nie masuj nóg. Lekarz jeszcze dziś"><p>Twoje odpowiedzi pasowały do zakrzepu w żyle, a masaż mógłby go oderwać. Bez wałka, pasa i biegania. Zadzwoń do przychodni albo jedź na SOR. Doszła duszność, ból w klatce albo omdlenie? Dzwoń pod 112.</p>
    <div className="mt-3 grid gap-2"><button type="button" className="btn btn-quiet w-full" onClick={off}>Lekarz wykluczył zakrzep</button><button type="button" className="btn btn-quiet w-full" onClick={off}>To była pomyłka w odpowiedziach</button></div></Stop>;
}
const HERE: Record<Tear, string> = { lydka: 'Łydka i stopa', udo: 'Udo' };
/** Świeże naderwanie: ta część nogi czeka na badanie. */
export function TearStop({ part }: { part: Tear }) {
  const { dispatch } = useApp(); const off = () => dispatch({ t: 'tear', tear: null });
  return <Stop title={`${HERE[part]}: na razie bez masażu`}><p>Mięsień albo ścięgno mogło się naderwać. Bez ucisku, wałka, grzania i rozciągania. Pokaż nogę lekarzowi lub fizjoterapeucie w tym tygodniu. Jeszcze dziś, gdy łydka mocno spuchła, jest ciepła albo nie możesz stanąć na palcach.</p>
    <div className="mt-3 grid gap-2"><button type="button" className="btn btn-quiet w-full" onClick={off}>Zbadane, mogę lekko pracować</button><button type="button" className="btn btn-quiet w-full" onClick={off}>To była pomyłka w odpowiedziach</button></div></Stop>;
}
/** „Nic z tego” dla tej części nogi pamiętamy do końca dnia, do zamknięcia karty. */
export function legsToday(part: Tear | null, set = false): boolean { const key = `noga-${part ?? 'cala'}`, day = new Date().toDateString(); try { if (set) sessionStorage.setItem(key, day); return sessionStorage.getItem(key) === day; } catch { return set; } }
/** Pytania przed pracą na nodze: stuka się to, co się zgadza. Gdy nic, przycisk na dole prowadzi dalej. */
export function LegAsk({ part, ok }: { part: Tear | null; ok: boolean }) {
  const { state, dispatch } = useApp(); if (state.clot) return <ClotStop />; if (part && state.tear?.part === part) return <TearStop part={part} />;
  const now = () => new Date().toISOString();
  return <>{ok ? <p className="flex items-center gap-2 font-semibold text-main"><Icon name="check" className="size-5" />Dziś nic się nie zgadza. Możesz iść dalej.</p> : <p className="font-semibold">Stuknij, jeśli coś się zgadza:</p>}{ok && <p className="text-base text-mute">Inna osoba albo coś się zmieniło? Stuknij, co się zgadza:</p>}<AskList rows={[...CLOT_ASK.map((t) => ({ t, on: () => dispatch({ t: 'clot', at: now() }) })), ...(part ? [{ t: TEAR_ASK, on: () => dispatch({ t: 'tear', tear: { at: now(), part } }) }] : [])]} /></>;
}
/** Lista, w której stuka się to, co się zgadza. */
export const AskList = ({ rows }: { rows: { t: string; on: () => void }[] }) => <ul className="space-y-2">{rows.map(({ t, on }) => <li key={t}><button type="button" className="flex min-h-12 w-full items-center gap-3 rounded-xl border-2 border-line px-3 py-2 text-left active:bg-raised" onClick={on}><span className="size-5 shrink-0 rounded-md border-2 border-mute" aria-hidden="true" /><span className="min-w-0 flex-1">{t}</span></button></li>)}</ul>;
