import type { Routine } from '../types';

/**
 * Procedury po treningu. Każdy krok to jedno zadanie dla rąk albo jeden ruch.
 * `both`: ten sam krok na prawą i lewą stronę, `sec` liczy się na jedną stronę.
 * `set`: zmiana miejsca lub pozycji. Zegar czeka na „Gotowe”.
 * `clip`: ruch dla osoby, która robi to sama. `to` i `stop`: droga dłoni i granica, przy której się kończy.
 */
const ASK_LEGS = ['Jedna noga spuchnięta, ciepła albo wyraźnie grubsza', 'Ostry ból w jednym punkcie, siniak albo trzask podczas treningu', 'Gorączka, choroba albo świeża rana'];
export const ROUTINES: Routine[] = [
  {
    id: 'bieganie-solo', sport: 'bieganie', who: 'sam', name: 'Po bieganiu, samodzielnie',
    claim: 'Rolowanie daje mały efekt: nogi są trochę mniej obolałe, wyraźniej po dobie. Regeneracja nie przyspiesza.', need: ['Wałek', 'Piłka tenisowa'], ask: ASK_LEGS,
    steps: [
      { name: 'Łydka na wałku', set: 'Usiądź na macie, łydka na wałku. Druga stopa stoi na macie, dłonie z tyłu.', t: 'Tocz się od połowy łydki do miejsca na szerokość dłoni pod kolanem. Drugą stopą i rękami odciążasz, najwyżej 4 na 10.', warn: 'Nie wjeżdżaj na Achillesa ani pod kolano.', sec: 45, both: true, clip: 'walek-lydka' },
      { name: 'Przód uda na wałku', set: 'Przewróć się na brzuch, wałek pod udem. Oprzyj się na przedramionach.', t: 'Tocz się powoli znad rzepki w stronę biodra. Druga noga leży obok wałka i pomaga się odepchnąć.', warn: 'Na rzepkę nie wjeżdżaj.', sec: 45, both: true, clip: 'walek-udo' },
      { name: 'Tył uda na wałku', set: 'Usiądź z powrotem, wałek pod udem. Druga stopa stoi na macie.', t: 'Tocz się znad kolana w stronę pośladka. Noga na wałku jest luźna, druga i ręce niosą ciężar.', sec: 45, both: true, clip: 'walek-tyl-uda' },
      { name: 'Pośladek na piłce przy ścianie', set: 'Wstań i podejdź z piłką do ściany.', t: 'Stań tyłem do ściany, lekko bokiem, z piłką na zewnętrznej części pośladka. Uginaj kolana i zatrzymaj się na tkliwym miejscu.', warn: 'Prąd albo mrowienie w nodze: odejdź od piłki.', sec: 45, both: true, clip: 'pilka-posladek' },
      { name: 'Piłka pod stopą', set: 'Usiądź na krześle.', t: 'Tocz piłkę od miejsca za palcami do miejsca tuż przed piętą.', warn: 'Na samą piętę nie wjeżdżaj.', sec: 30, both: true, clip: 'pilka-stopa' },
    ],
  },
  {
    id: 'bieganie-para', sport: 'bieganie', who: 'para', name: 'Po bieganiu, we dwoje',
    claim: 'U 78 biegaczy 10 minut masażu ud obniżyło ból o 0,7 punktu na 10. Siła, zmęczenie i wyniki się nie zmieniły.', need: ['Zwinięty ręcznik pod kostki', 'Trochę olejku'], ask: ASK_LEGS,
    steps: [
      { name: 'Przód uda: długie ruchy', t: 'Jedź całą dłonią po strzałce, tuż znad rzepki do połowy uda. Najpierw lekko, potem wolniej i głębiej, do 4 na 10.', warn: 'Zdejmij dłoń w połowie uda. Dalej jest pachwina.', sec: 60, both: true, point: 'prosty-uda-2', from: [-104, -150, 478], to: [-108, -152, 542], edge: [-112, -152, 626], stop: 'Tu zdejmij dłoń', grip: 'dlon', motion: 'wzdluz', pose: 'plecy' },
      { name: 'Przód uda: ugniatanie', t: 'Połóż obie dłonie w poprzek uda. Jedna zbiera mięsień i unosi go od kości, druga w tym czasie puszcza. Na zmianę, bardzo wolno.', warn: 'Zostań w dolnej połowie uda, od czerwonej kropki w stronę kolana.', sec: 45, both: true, point: 'prosty-uda-2', to: [-112, -152, 615], stop: 'Nie wyżej', two: true, grip: 'dlon', motion: 'ugniatanie', pose: 'plecy' },
      { name: 'Łydka: długie ruchy', set: 'Osoba przewraca się na brzuch. Pod kostki daj ręcznik.', t: 'Jedź całą dłonią po strzałce, znad pięty w stronę kolana.', warn: 'Zdejmij nacisk przed dołem pod kolanem.', sec: 60, both: true, point: 'brzuchaty-1', from: [-80, 2, 150], to: [-78, 8, 288], edge: [-78, 4, 376], stop: 'Tu zdejmij nacisk', grip: 'dlon', motion: 'wzdluz', pose: 'brzuch' },
      { name: 'Łydka: ugniatanie', t: 'Połóż obie dłonie w poprzek łydki. Jedna zbiera brzusiec i unosi go od kości, druga puszcza. Na zmianę, bardzo wolno.', sec: 45, both: true, point: 'brzuchaty-2', two: true, grip: 'dlon', motion: 'ugniatanie', pose: 'brzuch' },
      { name: 'Tył uda', t: 'Całą dłonią jedź wolno znad kolana w stronę pośladka.', warn: 'Zdejmij dłoń szerokość dłoni przed fałdem pośladka.', sec: 30, both: true, point: 'dwuglowy-uda-1', from: [-95, 0, 480], to: [-92, 5, 660], edge: [-92, 6, 745], stop: 'Tu zdejmij dłoń', grip: 'dlon', motion: 'wzdluz', pose: 'brzuch' },
      { name: 'Bok pośladka', t: 'Oprzyj luźną pięść w górnej, zewnętrznej części pośladka i zataczaj wolne koła. Pochylaj się, nie pchaj.', warn: 'Omijaj środek pośladka, tam biegnie nerw.', sec: 30, both: true, point: 'posladkowy-sredni-2', grip: 'piesc', motion: 'ugniatanie', pose: 'brzuch' },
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
      { name: 'Krzyż', t: 'Stań po drugiej stronie. Połóż nasadę dłoni obok kręgosłupa, palcami w stronę boku, i jedź wolno od kości krzyżowej w górę. Skończ w talii, zanim dojdziesz do żeber.', warn: 'Nie naciskaj na sam kręgosłup ani pod ostatnie żebra.', sec: 45, both: true, point: 'najdluzszy-ledzwie', from: [-46, 8, 905], to: [-48, 6, 985], stop: 'Tu skończ', grip: 'nasada', motion: 'wzdluz', pose: 'brzuch', set: 'Obróćcie głowę w obie strony i zapamiętajcie zakres. Potem osoba kładzie się na brzuchu, poduszka pod brzuch.' },
      { name: 'Plecy: długie ruchy', t: 'Jedź całą dłonią od pasa do barków, obok kręgosłupa.', sec: 45, both: true, point: 'najdluzszy-piersiowy', from: [-38, 0, 1000], to: [-46, 20, 1300], grip: 'dlon', motion: 'wzdluz', pose: 'brzuch' },
      { name: 'Brzeg łopatki', t: 'Połóż opuszki między łopatką a kręgosłupem, bliżej łopatki. Dociskaj w stronę żeber i jedź powoli wzdłuż jej brzegu.', sec: 40, both: true, point: 'rownolegloboczny-1', grip: 'opuszki', motion: 'wzdluz', pose: 'brzuch' },
      { name: 'Górny róg łopatki', t: 'Ustaw kciuk tuż nad górnym rogiem łopatki. Dociśnij do pierwszego oporu i czekaj, aż ból osłabnie.', warn: 'Nie schodź na przód szyi.', sec: 45, both: true, point: 'dzwigacz-1', grip: 'kciuk', motion: 'ucisk', pose: 'brzuch' },
      { name: 'Kaptur', set: 'Osoba przewraca się na plecy, a Ty siadasz za głową.', t: 'Weź kaptur w szczyptę, unieś go i czekaj, najwyżej 4 na 10.', warn: 'Nie wciskaj kciuka w dół nad obojczykiem.', sec: 45, both: true, point: 'trapez-1', grip: 'szczypta', motion: 'ucisk', pose: 'plecy' },
      { name: 'Klatka', t: 'Płaską dłonią przesuwaj powoli od mostka w stronę barku, tuż pod obojczykiem, na wydechu.', warn: 'Omijaj pierś.', sec: 30, both: true, point: 'piersiowy-1', grip: 'dlon', motion: 'wzdluz', pose: 'plecy' },
      { name: 'Kołyska pod czaszką', t: 'Wsuń dłonie pod głowę, opuszki tuż pod brzegiem czaszki. Głowa leży na dłoniach, żadnego ciągnięcia. Na koniec sprawdźcie obrót głowy.', sec: 150, point: 'podpotyliczne-1', grip: 'kolyska', motion: 'trzymanie', pose: 'plecy' },
    ],
  },
  {
    id: 'plywanie-solo', sport: 'plywanie', who: 'sam', name: 'Po pływaniu, samodzielnie',
    claim: 'Barki mogą się na krótko łatwiej unosić. Nie ma badania, które pokazałoby mniej bólu barku u pływaków po automasażu.', need: ['Piłka tenisowa', 'Ściana', 'Mata'], ask: ['Ręka spuchnięta, sina albo ciężka', 'Bark uciekł albo coś w nim trzasnęło', 'Drętwieje ręka'],
    steps: [
      { name: 'Piłka na łopatce', t: 'Oprzyj się o piłkę łopatką i lekko uginaj kolana.', warn: 'Nie na sam kręgosłup.', sec: 40, both: true, clip: 'pilka-lopatka' },
      { name: 'Klatka własną dłonią', t: 'Jedź płaską dłonią od mostka w stronę barku.', sec: 30, both: true, clip: 'klatka-sobie' },
      { name: 'Otwieranie klatki', t: 'Leżąc na boku, otwórz rękę do tyłu i patrz za dłonią.', sec: 40, both: true, move: 'otwieranie-klatki' },
      { name: 'Klatka przy futrynie', t: 'Oprzyj przedramię o futrynę i zrób mały krok do przodu.', sec: 30, both: true, move: 'rozciaganie-futryna' },
    ],
  },
  {
    id: 'plywanie-para', sport: 'plywanie', who: 'para', name: 'Po pływaniu, we dwoje',
    claim: 'Barki mogą się na krótko łatwiej unosić i być mniej zmęczone. Nie ma badania, które pokazałoby mniej bólu barku u pływaków po masażu.', need: ['Trochę olejku'], ask: ['Ręka spuchnięta, sina albo ciężka', 'Bark uciekł albo coś w nim trzasnęło', 'Drętwieje ręka'],
    steps: [
      { name: 'Kaptur', t: 'Najpierw obie ręce w górę: zapamiętajcie zakres. Potem osoba leży na brzuchu. Ściskaj kaptur wolno, odcinek po odcinku, od szyi do barku.', sec: 40, both: true, point: 'trapez-1', grip: 'szczypta', motion: 'ugniatanie', pose: 'brzuch' },
      { name: 'Łopatka', t: 'Oprzyj luźną pięść dwa palce pod grzebieniem łopatki i powoli dociskaj.', sec: 40, both: true, point: 'podgrzebieniowy-1', grip: 'piesc', motion: 'ucisk', pose: 'brzuch' },
      { name: 'Tylny fałd pachy', t: 'Chwyć fałd w szczyptę, odsuń go od żeber, ściskaj i puszczaj.', warn: 'Nie wciskaj palców w głąb pachy.', sec: 40, both: true, point: 'najszerszy-1', grip: 'szczypta', motion: 'ugniatanie', pose: 'brzuch' },
      { name: 'Klatka', set: 'Osoba przewraca się na plecy.', t: 'Płaską dłonią jedź od mostka w stronę barku. Na koniec znowu ręce w górę i porównajcie.', warn: 'Mrowienie w ręce: puść.', sec: 40, both: true, point: 'piersiowy-1', grip: 'dlon', motion: 'wzdluz', pose: 'plecy' },
    ],
  },
  {
    id: 'rower-solo', sport: 'rower', who: 'sam', name: 'Po rowerze, samodzielnie',
    claim: 'Uda mogą szybciej odzyskać luz. Zmęczenie i forma na następną jazdę zostają bez zmian.', need: ['Wałek', 'Krzesło', 'Mata'], ask: ['Jedna łydka spuchnięta i ciepła', 'Ból w klatce albo duszność', 'Boli po upadku'],
    steps: [
      { name: 'Przód uda na wałku', t: 'Tocz się powoli znad rzepki w stronę biodra, na przedramionach.', sec: 45, both: true, clip: 'walek-udo' },
      { name: 'Przód biodra', t: 'W klęku na jednym kolanie podwiń miednicę i przesuń się do przodu.', sec: 30, both: true, move: 'rozciaganie-zginacza' },
      { name: 'Kot', t: 'Zaokrąglij plecy na wydechu, opuść brzuch na wdechu.', sec: 45, move: 'kot' },
      { name: 'Kaptur własną dłonią', t: 'Złap wałek między szyją a barkiem i powoli przechyl głowę w drugą stronę.', warn: 'Nie wciskaj palców w dół nad obojczykiem.', sec: 40, both: true, clip: 'kaptur-sobie' },
    ],
  },
  {
    id: 'rower-para', sport: 'rower', who: 'para', name: 'Po rowerze, we dwoje',
    claim: 'Uda mogą szybciej odzyskać luz i boleć trochę mniej. Zmęczenie i forma na następną jazdę zostają bez zmian.', need: ['Trochę olejku'], ask: ['Jedna łydka spuchnięta i ciepła', 'Ból w klatce albo duszność', 'Boli po upadku'],
    steps: [
      { name: 'Przód uda: długie ruchy', t: 'Osoba leży na plecach. Jedź całą dłonią znad rzepki do połowy uda, wracaj bez nacisku.', warn: 'Zdejmij dłoń w połowie uda. Dalej jest pachwina.', sec: 45, both: true, point: 'prosty-uda-2', from: [-104, -150, 478], to: [-109, -152, 572], edge: [-113, -152, 662], stop: 'Tu zdejmij dłoń', grip: 'dlon', motion: 'wzdluz', pose: 'plecy' },
      { name: 'Bok biodra', t: 'Od twardego guzka z przodu biodra zejdź trzy palce w bok i w dół. Oprzyj luźną pięść i wolno krąż.', warn: 'Nie schodź do pachwiny.', sec: 25, both: true, point: 'naprezacz-1', grip: 'piesc', motion: 'ugniatanie', pose: 'plecy' },
      { name: 'Bok pośladka', set: 'Osoba przewraca się na brzuch.', t: 'Oprzyj nasadę dłoni w górnej, zewnętrznej części pośladka i przenoś na nią ciężar na wydechu.', sec: 30, both: true, point: 'posladkowy-sredni-2', grip: 'nasada', motion: 'ucisk', pose: 'brzuch' },
      { name: 'Łydka: ugniatanie', t: 'Ugniataj brzusiec całymi dłońmi.', warn: 'Dół pod kolanem zostaw w spokoju.', sec: 30, both: true, point: 'brzuchaty-2', two: true, grip: 'dlon', motion: 'ugniatanie', pose: 'brzuch' },
      { name: 'Plecy obok kręgosłupa', t: 'Jedź całą dłonią od pasa do łopatek, na wydechu. Przy ostatnich żebrach najwyżej 3 na 10.', sec: 30, both: true, point: 'najdluzszy-piersiowy', from: [-38, 0, 1000], to: [-46, 20, 1300], grip: 'dlon', motion: 'wzdluz', pose: 'brzuch' },
      { name: 'Kaptur', t: 'Ściskaj kaptur delikatnie, w rytmie oddechu.', sec: 30, both: true, point: 'trapez-1', grip: 'szczypta', motion: 'ugniatanie', pose: 'brzuch' },
    ],
  },
];
/** Ile trwa całość razem z przerwami na zmianę strony. */
export const GAP = 6;
export const total = (r: Routine): number => r.steps.reduce((n, s) => n + (s.sec + GAP) * (s.both ? 2 : 1) * (s.reps ?? 1), 0);
