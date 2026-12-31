import type { Routine } from '../types';
import { MASAZE } from './masaze';
import { ZESTAWY_GLOWA } from './glowa-zestawy';
import { ZESTAWY_SPEC } from './specjalne';

/**
 * Procedury po treningu. Każdy krok to jedno zadanie dla rąk albo jeden ruch.
 * `both`: ten sam krok na prawą i lewą stronę, `sec` liczy się na jedną stronę.
 * `set`: zmiana miejsca lub pozycji. Zegar czeka na „Gotowe”.
 * `clip`: ruch dla osoby, która robi to sama. `to` i `stop`: droga dłoni i granica, przy której się kończy.
 */
const ASK_LEGS = ['Jedna noga spuchnięta, ciepła albo wyraźnie grubsza', 'Ostry ból w jednym punkcie, siniak albo trzask podczas treningu', 'Gorączka, choroba albo świeża rana'];
export const ROUTINES: Routine[] = [
  {
    id: 'bieganie-solo', sport: 'bieganie', who: 'sam', name: 'Wałek i piłka: nogi',
    claim: 'Rolowanie daje mały efekt: nogi są trochę mniej obolałe, wyraźniej po dobie. Regeneracja nie przyspiesza.', need: ['Wałek', 'Mata', 'Piłka tenisowa', 'Ściana', 'Krzesło'], ask: ASK_LEGS, masaz: { dla: ['bieganie', 'gory', 'pilka', 'skoki', 'narty', 'silownia-dol'], kiedy: ['po', 'jutro'], czuc: 'Wałek i piłka. Nacisk dobierasz rękami i drugą nogą.', max: 5 },
    steps: [
      { name: 'Łydka na wałku', set: 'Usiądź na macie, łydka na wałku. Druga stopa stoi na macie, dłonie z tyłu.', t: 'Tocz się od połowy łydki do miejsca na szerokość dłoni pod kolanem. Drugą stopą i rękami odciążasz, najwyżej 4 na 10.', warn: 'Nie wjeżdżaj na Achillesa ani pod kolano.', sec: 45, both: true, clip: 'walek-lydka' },
      { name: 'Przód uda na wałku', set: 'Przewróć się na brzuch, wałek pod udem. Oprzyj się na przedramionach.', t: 'Tocz się powoli znad rzepki w stronę biodra. Druga noga leży obok wałka i pomaga się odepchnąć.', warn: 'Na rzepkę nie wjeżdżaj.', sec: 45, both: true, clip: 'walek-udo' },
      { name: 'Tył uda na wałku', set: 'Usiądź z powrotem, wałek pod udem. Druga stopa stoi na macie.', t: 'Tocz się znad kolana w stronę pośladka. Noga na wałku jest luźna, druga i ręce niosą ciężar.', sec: 45, both: true, clip: 'walek-tyl-uda' },
      { name: 'Pośladek na piłce przy ścianie', set: 'Wstań i podejdź z piłką do ściany.', t: 'Stań tyłem do ściany, lekko bokiem, z piłką na zewnętrznej części pośladka. Uginaj kolana i zatrzymaj się na tkliwym miejscu.', warn: 'Prąd albo mrowienie w nodze: odejdź od piłki.', sec: 45, both: true, clip: 'pilka-posladek' },
      { name: 'Piłka pod stopą', set: 'Usiądź na krześle.', t: 'Tocz piłkę od miejsca za palcami do miejsca tuż przed piętą.', warn: 'Na samą piętę nie wjeżdżaj.', sec: 30, both: true, clip: 'pilka-stopa' },
    ],
  },
  {
    id: 'biurko-solo', sport: 'biurko', who: 'sam', name: 'Po biurku, samodzielnie',
    claim: 'Kark, barki i krzyż zwykle robią się na ten wieczór luźniejsze. Dowodów na dłuższy efekt ucisku nie ma, dlatego dodajemy ruch.', need: ['Krzesło', 'Piłka tenisowa', 'Ściana', 'Mata lub dywan'], ask: ['Drętwieje albo słabnie ręka lub noga', 'Ból głowy albo szyi jest nagły i zupełnie nowy', 'Kark boli po upadku lub wypadku'],
    steps: [
      { name: 'Obrót głowy', t: 'Obracaj głowę spokojnie w obie strony. Zapamiętaj, dokąd sięga wzrok.', sec: 30, move: 'obrot-glowy' },
      { name: 'Kaptur własną dłonią', t: 'Złap wałek między szyją a barkiem i powoli przechyl głowę w drugą stronę.', warn: 'Nie wciskaj palców w dół nad obojczykiem.', sec: 40, both: true, clip: 'kaptur-sobie' },
      { name: 'Pod czaszką', t: 'Oprzyj opuszki tuż pod brzegiem czaszki. Trzymaj, oddychaj, nie ciągnij.', sec: 45, clip: 'potylica-sobie' },
      { name: 'Piłka przy łopatce', t: 'Oprzyj się o piłkę, między łopatką a kręgosłupem, i lekko uginaj kolana.', warn: 'Nie na sam kręgosłup.', sec: 40, both: true, clip: 'pilka-lopatka', set: 'Stań tyłem do ściany i weź piłkę.' },
      { name: 'Klatka przy futrynie', t: 'Oprzyj przedramię o futrynę i zrób mały krok do przodu.', sec: 30, both: true, move: 'rozciaganie-futryna', set: 'Podejdź do futryny drzwi.' },
      { name: 'Krzyż: kot', t: 'Na wydechu zaokrąglij plecy, na wdechu opuść brzuch. Powoli, tylko do wygodnego.', sec: 60, move: 'kot', set: 'Uklęknij na macie i oprzyj dłonie pod barkami.' },
      { name: 'Krzyż: mostek', t: 'Ściśnij pośladki, unieś biodra, zatrzymaj na oddech i wolno opuść.', warn: 'Ból schodzi do nogi: przerwij.', sec: 45, move: 'mostek', set: 'Połóż się na plecach, kolana zgięte.' },
      { name: 'Obrót głowy jeszcze raz', t: 'Porównaj: sięgasz wzrokiem dalej, tak samo czy bliżej?', sec: 20, move: 'obrot-glowy', set: 'Usiądź z powrotem na krześle.' },
    ],
  },
  {
    id: 'lozko-solo', sport: 'biurko', who: 'sam', name: 'W łóżku, samodzielnie',
    claim: 'Wersja na wieczór bez sił: leżysz i nic nie uciskasz, więc trudno tu coś zrobić źle. To rozluźnienie na chwilę, nie leczenie.', need: ['Łóżko albo dywan', 'Płaska poduszka'], ask: ['Drętwieje albo słabnie ręka lub noga', 'Ból głowy albo szyi jest nagły i zupełnie nowy', 'Kark boli po upadku lub wypadku'],
    steps: [
      { name: 'Długi wydech', t: 'Wdech nosem do brzucha, potem wydech dłuższy niż wdech. Jeśli robi się nieprzyjemnie, oddychaj po swojemu.', sec: 60, move: 'oddech' },
      { name: 'Broda do szyi', t: 'Głowa leży. Cofnij brodę, jak do drugiego podbródka, i puść po kilku sekundach. Zęby luźno.', sec: 60, move: 'broda' },
      { name: 'Kolano do klatki', t: 'Załóż kostkę na drugie udo i przyciągnij nogi do siebie, aż poczujesz pośladek. Tylko do wygodnego.', warn: 'Boli kolano albo pachwina: opuść ten krok.', sec: 40, both: true, move: 'rozciaganie-posladka' },
      { name: 'Mały mostek', t: 'Ściśnij pośladki, unieś biodra o dłoń, opuść na długim wydechu. Zrób tyle, ile jest przyjemne.', warn: 'Ból schodzi do nogi: przerwij.', sec: 40, move: 'mostek' },
      { name: 'Długi wydech jeszcze raz', t: 'Kolana zgięte, dłonie na brzuchu. Możesz tak zasnąć.', sec: 45, move: 'oddech' },
    ],
  },
  {
    id: 'biurko-wieczor', sport: 'biurko', who: 'para', name: 'Po biurku, we dwoje',
    claim: 'Kark, barki i krzyż zwykle robią się na ten wieczór luźniejsze i mniej tkliwe. Dowodów na dłuższy efekt nie ma.', need: ['Trochę olejku', 'Poduszka pod brzuch'], ask: ['Drętwieje albo słabnie ręka lub noga', 'Ból głowy albo szyi jest nagły i zupełnie nowy', 'Zawroty głowy', 'Ból w klatce, zwłaszcza przy wysiłku'],
    steps: [
      { name: 'Krzyż: długie ruchy', t: 'Dłonie leżą po obu stronach kręgosłupa. Jedź powoli i lekko w górę, rozsuń je na boki i wróć.', warn: 'Nie po samym kręgosłupie. Zostań w dole pleców, pod żebrami lekko.', sec: 70, mid: true, rub: { zone: 'krzyz', stroke: 'glaskanie' }, pose: 'brzuch', set: 'Obróćcie głowę w obie strony i zapamiętajcie zakres. Potem osoba kładzie się na brzuchu, poduszka pod brzuch.' },
      { name: 'Plecy: długie ruchy', t: 'Obie dłonie jadą powoli od pasa do łopatek, obok kręgosłupa. Na górze rozsuń je na boki i wróć lekko.', warn: 'Nie po samym kręgosłupie.', sec: 90, mid: true, rub: { zone: 'plecy', stroke: 'glaskanie' }, pose: 'brzuch' },
      { name: 'Łopatka: wolne koła', t: 'Połóż płaską dłoń na łopatce i rób wolne koła. Skóra jedzie razem z dłonią, dłoń się po niej nie ślizga.', warn: 'Omijaj wystający brzeg kości.', sec: 40, both: true, rub: { zone: 'lopatka', stroke: 'kolka' }, pose: 'brzuch' },
      { name: 'Górny róg łopatki', t: 'Ustaw kciuk tuż nad górnym rogiem łopatki. Dociśnij do pierwszego oporu i czekaj, aż ból osłabnie.', warn: 'Nie schodź na przód szyi.', sec: 45, both: true, point: 'dzwigacz-1', grip: 'kciuk', motion: 'ucisk', pose: 'brzuch' },
      { name: 'Kaptur: ugniatanie', t: 'Usiądź za głową. Zbierz wałek mięśnia całą dłonią, unieś go i puść. Odcinek po odcinku, od szyi do barku.', warn: 'Zostań na mięśniu. Nie schodź palcami na przód szyi.', sec: 45, both: true, rub: { zone: 'kaptur', stroke: 'ugniatanie' }, pose: 'brzuch' },
      { name: 'Klatka', set: 'Osoba przewraca się na plecy.', t: 'Płaską dłonią jedź od mostka w stronę barku, tuż pod obojczykiem. Wolno, na wydechu.', warn: 'Omijaj pierś i sam obojczyk.', sec: 30, both: true, rub: { zone: 'klatka', stroke: 'glaskanie' }, pose: 'plecy' },
      { name: 'Kołyska pod czaszką', t: 'Wsuń dłonie pod głowę, opuszki tuż pod brzegiem czaszki. Głowa leży na dłoniach, żadnego ciągnięcia. Na koniec sprawdźcie obrót głowy.', sec: 150, point: 'podpotyliczne-1', grip: 'kolyska', motion: 'trzymanie', pose: 'plecy' },
    ],
  },
  {
    id: 'plywanie-solo', sport: 'plywanie', who: 'sam', name: 'Piłka przy ścianie i rozciąganie',
    claim: 'Barki mogą się na krótko łatwiej unosić. Nie ma badania, które pokazałoby mniej bólu barku u pływaków po automasażu.', need: ['Piłka tenisowa', 'Ściana', 'Krzesło', 'Mata', 'Futryna drzwi'], ask: ['Ręka spuchnięta, sina albo ciężka', 'Bark uciekł albo coś w nim trzasnęło', 'Drętwieje ręka'], masaz: { dla: ['plywanie', 'silownia-gora', 'rakieta', 'wspinaczka'], kiedy: ['po', 'jutro'], czuc: 'Piłka na łopatkę, potem spokojne otwieranie klatki.', max: 5 },
    steps: [
      { name: 'Piłka na łopatce', set: 'Stań tyłem do ściany i włóż piłkę między ścianę a łopatkę.', t: 'Oprzyj się o piłkę łopatką i lekko uginaj kolana.', warn: 'Nie na sam kręgosłup.', sec: 40, both: true, clip: 'pilka-lopatka' },
      { name: 'Klatka własną dłonią', set: 'Usiądź wygodnie na krześle.', t: 'Jedź płaską dłonią od mostka w stronę barku.', sec: 30, both: true, clip: 'klatka-sobie' },
      { name: 'Otwieranie klatki', set: 'Połóż się na boku na macie.', t: 'Leżąc na boku, otwórz rękę do tyłu i patrz za dłonią.', sec: 40, both: true, move: 'otwieranie-klatki' },
      { name: 'Klatka przy futrynie', set: 'Wstań i podejdź do futryny drzwi.', t: 'Oprzyj przedramię o futrynę i zrób mały krok do przodu.', sec: 30, both: true, move: 'rozciaganie-futryna' },
    ],
  },
  {
    id: 'rower-solo', sport: 'rower', who: 'sam', name: 'Wałek, biodra i kaptur',
    claim: 'Uda mogą szybciej odzyskać luz. Zmęczenie i forma na następną jazdę zostają bez zmian.', need: ['Wałek', 'Krzesło', 'Mata'], ask: ['Jedna łydka spuchnięta i ciepła', 'Ból w klatce albo duszność', 'Boli po upadku'], masaz: { dla: ['rower'], kiedy: ['po', 'jutro'], czuc: 'Uda, przód bioder, plecy i kark.', max: 5 },
    steps: [
      { name: 'Przód uda na wałku', set: 'Połóż się na brzuchu na macie, wałek pod udem.', t: 'Tocz się powoli znad rzepki w stronę biodra, na przedramionach.', sec: 45, both: true, clip: 'walek-udo' },
      { name: 'Przód biodra', set: 'Uklęknij na macie na jednym kolanie.', t: 'W klęku na jednym kolanie podwiń miednicę i przesuń się do przodu.', sec: 30, both: true, move: 'rozciaganie-zginacza' },
      { name: 'Kot', set: 'Oprzyj na macie kolana i dłonie.', t: 'Zaokrąglij plecy na wydechu, opuść brzuch na wdechu.', sec: 45, move: 'kot' },
      { name: 'Kaptur własną dłonią', set: 'Usiądź wygodnie na krześle.', t: 'Złap wałek między szyją a barkiem i powoli przechyl głowę w drugą stronę.', warn: 'Nie wciskaj palców w dół nad obojczykiem.', sec: 40, both: true, clip: 'kaptur-sobie' },
    ],
  },
  ...MASAZE,
  ...ZESTAWY_GLOWA,
  ...ZESTAWY_SPEC,
];
/** Ile trwa całość razem z przerwami na zmianę strony. */
export const GAP = 6;
export const total = (r: Routine): number => r.steps.reduce((n, s) => n + (s.sec + GAP) * (s.both ? 2 : 1) * (s.reps ?? 1), 0);
