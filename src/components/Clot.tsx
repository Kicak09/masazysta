import { useApp } from '../hooks/app';
import { Note } from './ui';

export const CLOT_ASK = ['Jedna łydka albo cała noga jest wyraźnie grubsza lub spuchnięta', 'Skóra jest cieplejsza, czerwona albo sina', 'Boli od wczoraj lub kilku dni bez treningu ani urazu', 'W ostatnich 3 miesiącach: operacja, gips, leżenie, długa podróż albo poród, a noga teraz boli', 'Nowotwór, ciąża, tabletki antykoncepcyjne albo inne hormony, a noga boli bez powodu', 'Był już kiedyś zakrzep'];
/** Wynik „możliwy zakrzep” zamyka masaż obu nóg, dopóki ktoś go nie odwoła. */
export function ClotStop() {
  const { dispatch } = useApp(); const off = () => dispatch({ t: 'clot', at: null });
  return <Note tone="stop" title="Nie masuj nóg. Lekarz jeszcze dziś"><p>Twoje odpowiedzi pasowały do zakrzepu w żyle, a masaż mógłby go oderwać. Zadzwoń do przychodni albo jedź na SOR. Doszła duszność, ból w klatce albo omdlenie? Dzwoń pod 112.</p>
    <div className="mt-3 grid gap-2"><button type="button" className="btn btn-quiet w-full" onClick={off}>Lekarz wykluczył zakrzep</button><button type="button" className="btn btn-quiet w-full" onClick={off}>To była pomyłka w odpowiedziach</button></div></Note>;
}
