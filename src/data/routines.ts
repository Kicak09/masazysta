import type { Routine } from '../types';

export const ROUTINES: Routine[] = [
  {
    id: 'bieganie-para', sport: 'bieganie', name: 'Po bieganiu we dwoje, 10 minut',
    claim: 'Nogi mogą boleć trochę mniej (u 78 biegaczy 10 minut masażu ud obniżyło ból o 0,7 punktu na 10), ale siła, zmęczenie i wyniki się od tego nie zmienią.',
    steps: [
      { t: 'Najpierw zapytaj: jedna noga spuchnięta, ostry ból w jednym punkcie, trzask, gorączka? Jeśli tak, nie zaczynaj. Osoba leży na plecach. Lekko głaszcz udo całą dłonią od kolana w stronę biodra, a potem jedź tak samo wolniej i głębiej, do 4/10. Skończ szerokość dłoni przed pachwiną.', sec: 70, point: 'prosty-uda-2', grip: 'dlon', motion: 'wzdluz', pose: 'plecy' },
      { t: 'To samo udo: chwytaj mięsień całymi dłońmi, unoś go lekko od kości i przekazuj z ręki do ręki, od strony zewnętrznej do wewnętrznej. Ostatnie 10 sekund tylko głaszcz.', sec: 50, point: 'obszerny-boczny-2', grip: 'dlon', motion: 'ugniatanie', pose: 'plecy' },
      { t: 'Drugie udo. Lekkie głaskanie w stronę biodra, po 20 sekundach wolniej i głębiej. Omijaj rzepkę, zaczynaj szerokość dłoni nad nią.', sec: 70, point: 'prosty-uda-2', grip: 'dlon', motion: 'wzdluz', pose: 'plecy' },
      { t: 'Drugie udo, ugniatanie całymi dłońmi. Zapytaj: „Więcej czy mniej?”. Na koniec spokojne głaskanie.', sec: 50, point: 'obszerny-boczny-2', grip: 'dlon', motion: 'ugniatanie', pose: 'plecy' },
      { t: 'Osoba przewraca się na brzuch, pod kostki włóż zwinięty ręcznik, żeby kolana były lekko ugięte. Głaszcz łydkę od Achillesa w górę, potem wolniej i głębiej. Zdejmij nacisk, zanim dojdziesz do dołu pod kolanem.', sec: 70, point: 'brzuchaty-1', grip: 'dlon', motion: 'wzdluz', pose: 'brzuch' },
      { t: 'Ta sama łydka: chwyć brzusiec całą dłonią, unieś lekko od kości i ugniataj na boki. Ostatnie 10 sekund głaszcz.', sec: 50, point: 'brzuchaty-2', grip: 'dlon', motion: 'ugniatanie', pose: 'brzuch' },
      { t: 'Druga łydka, tak samo: lekko, a potem wolniej i głębiej, zawsze w stronę kolana.', sec: 70, point: 'brzuchaty-1', grip: 'dlon', motion: 'wzdluz', pose: 'brzuch' },
      { t: 'Druga łydka, ugniatanie. Oddech osoby ma zostać swobodny.', sec: 50, point: 'brzuchaty-2', grip: 'dlon', motion: 'ugniatanie', pose: 'brzuch' },
      { t: 'Oprzyj luźną pięść w górnej, zewnętrznej części pośladka i zataczaj wolne koła, pochylając się zamiast pchać. Po 30 sekundach druga strona. Omijaj środek pośladka, tam biegnie nerw.', sec: 60, point: 'posladkowy-sredni-2', grip: 'piesc', motion: 'ugniatanie', pose: 'brzuch' },
      { t: 'Tył uda: całą dłonią jedź wolno znad kolana w stronę pośladka, 30 sekund na nogę. Skończ, zdejmując dłoń na wydechu.', sec: 60, point: 'dwuglowy-uda-1', grip: 'dlon', motion: 'wzdluz', pose: 'brzuch' },
    ],
  },
  {
    id: 'bieganie-solo', sport: 'bieganie', name: 'Po bieganiu samodzielnie, 5 minut',
    claim: 'Rolowanie daje mały efekt: nogi są trochę mniej obolałe, wyraźniej po dobie, a regeneracja nie przyspiesza.',
    steps: [
      { t: 'Nie zaczynaj, jeśli jedna łydka jest spuchnięta, ciepła i boli. Usiądź i połóż jedną łydkę na wałku, ręce oprzyj za sobą. Tocz się powoli od połowy łydki do miejsca na szerokość dłoni pod kolanem. Najwyżej 4/10, w razie potrzeby zostaw pośladki na podłodze.', sec: 60, point: 'brzuchaty-1', grip: 'przedramie', motion: 'wzdluz', pose: 'brzuch' },
      { t: 'Druga łydka. Skręć stopę raz trochę na zewnątrz, raz do środka, żeby objąć obie części mięśnia. Nie wjeżdżaj na Achillesa ani pod kolano.', sec: 60, point: 'brzuchaty-2', grip: 'przedramie', motion: 'wzdluz', pose: 'brzuch' },
      { t: 'Odwróć się przodem do podłogi, oprzyj się na przedramionach i połóż udo na wałku. Tocz się od miejsca nad rzepką do połowy uda i wyżej, powoli. Oddychaj.', sec: 60, point: 'prosty-uda-2', grip: 'przedramie', motion: 'wzdluz', pose: 'plecy' },
      { t: 'Drugie udo. Na tkliwym miejscu zatrzymaj się na dwa oddechy i zegnij kilka razy kolano.', sec: 60, point: 'obszerny-boczny-2', grip: 'przedramie', motion: 'wzdluz', pose: 'plecy' },
      { t: 'Stań przy ścianie i połóż piłkę pod łukiem stopy. Tocz ją wolno od poduszki pod palcami do przodu pięty, 30 sekund na stopę. Na samą piętę nie naciskaj.', sec: 60, point: 'zginacz-krotki-palcow-1', grip: 'nasada', motion: 'wzdluz', pose: 'plecy' },
    ],
  },
  {
    id: 'plywanie-para', sport: 'plywanie', name: 'Po pływaniu we dwoje, 5 minut',
    claim: 'Barki mogą się na krótko łatwiej unosić i być mniej zmęczone, ale nie ma badania, które pokazałoby mniej bólu barku u pływaków po masażu.',
    steps: [
      { t: 'Zapytaj o obrzęk, mrowienie i ostry ból w barku. Jeśli coś takiego jest, nie zaczynaj. Osoba unosi obie ręce nad głowę: zapamiętaj, jak wysoko idą. Potem kładzie się na brzuchu, a Ty kładziesz ciepłe dłonie na barkach.', sec: 30, point: 'naramienny-tyl', grip: 'dlon', motion: 'trzymanie', pose: 'brzuch' },
      { t: 'Weź kaptur między kciuk a palce i ściskaj wolno, odcinek po odcinku, od szyi do barku, a potem niżej, w stronę górnego rogu łopatki. 30 sekund na stronę, 3–5/10.', sec: 60, point: 'trapez-1', grip: 'szczypta', motion: 'ugniatanie', pose: 'brzuch' },
      { t: 'Znajdź grzebień łopatki, czyli poziomą kość w jej górnej części, i zejdź dwa palce niżej. Oprzyj tam luźną pięść i powoli dociskaj w stronę łopatki, przesuwając się na bok. Około 35 sekund na stronę.', sec: 75, point: 'podgrzebieniowy-1', grip: 'piesc', motion: 'ucisk', pose: 'brzuch' },
      { t: 'Chwyć tylny fałd pachy w szczyptę i odsuń go od żeber. Ściskaj i puszczaj, 30 sekund na stronę. Nie wciskaj palców w głąb pachy. Po żabce zamiast tego ugniataj przód i wewnętrzną stronę ud w połowie ich długości.', sec: 60, point: 'najszerszy-1', grip: 'szczypta', motion: 'ugniatanie', pose: 'brzuch' },
      { t: 'Długie, spokojne ruchy całą dłonią po łydce, od kostki w stronę kolana, 15 sekund na nogę. Przed dołem pod kolanem zdejmij nacisk.', sec: 30, point: 'brzuchaty-1', grip: 'dlon', motion: 'wzdluz', pose: 'brzuch' },
      { t: 'Osoba przewraca się na plecy. Znajdź mały twardy guzek kości z przodu barku, pod obojczykiem (wyrostek kruczy), i zejdź trzy, cztery palce w dół i do środka. Połóż płasko opuszki, lekko, 20 sekund na stronę. Mrowienie w ręce albo tętno: puść. Na koniec znowu ręce w górę i porównajcie.', sec: 45, point: 'piersiowy-maly-1', grip: 'opuszki', motion: 'trzymanie', pose: 'plecy' },
    ],
  },
  {
    id: 'rower-para', sport: 'rower', name: 'Po rowerze we dwoje, 5 minut',
    claim: 'Uda mogą szybciej odzyskać luz i boleć trochę mniej, ale zmęczenie i forma na następną jazdę zostają bez zmian.',
    steps: [
      { t: 'Zapytaj o upadek, obrzęk, ciepłą łydkę, drętwienie i ból w klatce. Jedno „tak” oznacza, że dziś bez masażu. Osoba leży na plecach, a Ty kładziesz ciepłe dłonie na udach i czekasz trzy oddechy.', sec: 30, point: 'prosty-uda-2', grip: 'dlon', motion: 'trzymanie', pose: 'plecy' },
      { t: 'Zacznij szerokość dłoni nad rzepką i jedź całą dłonią do połowy uda, wróć bez nacisku. Powoli, 30 sekund na nogę, najwyżej 5/10.', sec: 60, point: 'prosty-uda-2', grip: 'dlon', motion: 'wzdluz', pose: 'plecy' },
      { t: 'Znajdź przedni kolec biodrowy, czyli twardy guzek z przodu biodra, i przesuń się trzy palce w bok i w dół. Oprzyj tam luźną pięść i wolno krąż, 15 sekund na stronę. Nie schodź do pachwiny.', sec: 30, point: 'naprezacz-1', grip: 'piesc', motion: 'ugniatanie', pose: 'plecy' },
      { t: 'Osoba przewraca się na brzuch. Oprzyj nasadę dłoni w górnej, zewnętrznej części pośladka i powoli przenoś na nią ciężar na wydechu. 30 sekund na stronę, z dala od środka pośladka.', sec: 60, point: 'posladkowy-sredni-2', grip: 'nasada', motion: 'ucisk', pose: 'brzuch' },
      { t: 'Ugniataj brzuśce łydek całymi dłońmi, 20 sekund na nogę. Dół pod kolanem zostaw w spokoju.', sec: 40, point: 'brzuchaty-1', grip: 'dlon', motion: 'ugniatanie', pose: 'brzuch' },
      { t: 'Połóż dłonie po obu stronach kręgosłupa, na mięśniach, nie na kolcach. Jedź razem od pasa do łopatek, na wydechu, przy ostatnich żebrach najwyżej 3/10, i wracaj lekko bokami.', sec: 40, point: 'najdluzszy-piersiowy', grip: 'dlon', motion: 'wzdluz', pose: 'brzuch' },
      { t: 'Obejmij kaptury obu barków i ściskaj je delikatnie, w rytmie oddechu. Ostatni raz tylko połóż dłonie i odejmij je powoli. Potem sprawdźcie ruch, który wcześniej ciągnął.', sec: 40, point: 'trapez-1', grip: 'szczypta', motion: 'ugniatanie', pose: 'brzuch' },
    ],
  },
  {
    id: 'biurko-wieczor', sport: 'rower', name: 'Wieczór po biurku: kark i barki, 10 minut',
    claim: 'Kark i barki zwykle robią się na ten wieczór luźniejsze i mniej tkliwe, ale nie ma dowodów, że pojedyncza krótka sesja zmienia coś na dłużej.',
    steps: [
      { t: 'Osoba siada i obraca głowę w lewo i w prawo: zapamiętajcie, jak daleko i gdzie ciągnie. Zawroty głowy albo drętwienie ręki: dziś bez masażu szyi. Potem kładzie się na brzuchu. Jedź całymi dłońmi od środka pleców do barków, po bokach kręgosłupa.', sec: 60, point: 'najdluzszy-piersiowy', grip: 'dlon', motion: 'wzdluz', pose: 'brzuch' },
      { t: 'Znajdź wewnętrzny brzeg łopatki i połóż opuszki między nim a kręgosłupem, bliżej łopatki. Dociskaj w stronę żeber i jedź powoli wzdłuż jej brzegu. 30 sekund na stronę, 3–5/10.', sec: 60, point: 'rownolegloboczny-1', grip: 'opuszki', motion: 'wzdluz', pose: 'brzuch' },
      { t: 'Znajdź górny róg łopatki, czyli jej kąt najbliżej szyi, i przesuń kciuk tuż nad niego. Dociskaj w dół i lekko w głąb do progu bólu, a potem czekaj, aż osłabnie. 45 sekund na stronę. Nie schodź na przód szyi.', sec: 90, point: 'dzwigacz-1', grip: 'kciuk', motion: 'ucisk', pose: 'brzuch' },
      { t: 'Osoba przewraca się na plecy, a Ty siadasz za głową. Weź kaptur w szczyptę i odsuń go od szyi. Zatrzymaj się na najbardziej tkliwym miejscu przy najwyżej 5/10, 45 sekund na stronę. Nie wciskaj kciuka w dołek nad obojczykiem.', sec: 90, point: 'trapez-1', grip: 'szczypta', motion: 'ucisk', pose: 'plecy' },
      { t: 'Połóż płaską dłoń na mięśniu piersiowym, między mostkiem a barkiem, i przesuwaj ją powoli w stronę barku na wydechu. 30 sekund na stronę. Omijaj pierś, zostań tuż pod obojczykiem. Jeśli ktoś miewa ból w klatce, najpierw lekarz, potem masaż.', sec: 60, point: 'piersiowy-1', grip: 'dlon', motion: 'wzdluz', pose: 'plecy' },
      { t: 'Wsuń dłonie pod głowę, a opuszki ustaw tuż pod brzegiem czaszki i skieruj do sufitu. Łokcie na stole, żadnego ciągnięcia. Zostań tak cztery minuty, w ciszy. Potem wysuń dłonie po jednej i sprawdźcie obrót głowy.', sec: 240, point: 'podpotyliczne-1', grip: 'kolyska', motion: 'trzymanie', pose: 'plecy' },
    ],
  },
];
