import type { Gate } from '../types';

const LYDKA = ['lydka-wewn', 'lydka-zewn', 'lydka-dol'], GOLEN = ['golen-brzeg', 'golen-kosc', 'golen-przod', 'golen-bok'], ACHILLES = ['achilles', 'achilles-przyczep'];
const KOSTKA = ['kostka-zewn', 'kostka-zewn-tyl', 'kostka-wewn', 'kostka-wewn-tyl', 'skok-przod', 'nad-kostka'], STOPA = ['pieta-spod', 'pieta-boki', 'sklepienie', 'stopa-grzbiet', 'punkt-n', 'stopa-bok', 'przodostopie', 'palce-3-4', 'paluch-spod'];
const UDO = ['udo-przod', 'udo-tyl', 'udo-bok', 'udo-wewn'], LEDZWIE = ['ledzwie', 'bok-ledzwi', 'kosc-krzyzowa', 'dolek-krzyzowy'], POSLADEK = ['posladek-gora', 'posladek', 'guz-kulszowy'], KREGOSLUP = ['miedzy-lopatkami', 'lopatka', 'plecy-srodek', ...LEDZWIE];

/** Pytania bezpieczeństwa zadawane zaraz po wskazaniu miejsca. Kolejność w pliku to kolejność pytań: najpierw 112, potem dziś, potem ten tydzień. */
export const GATES: Gate[] = [
  // ----- TERAZ: 112 -----
  {
    id: 'g-serce', groups: ['przod', 'plecy', 'bark', 'glowa', 'reka'], places: ['klatka', 'mostek', 'pod-zebrami', 'lopatka', 'miedzy-lopatkami', 'plecy-srodek', 'bark-gora', 'bark-przod', 'ramie-przod', 'zuchwa'], urgency: 'teraz',
    q: 'Czujesz ucisk lub ciężar w klatce piersiowej, duszność, zimne poty, mdłości albo bliskość omdlenia?',
    title: 'Podejrzenie zawału lub zatoru płucnego',
    what: 'Dzwoń pod 112. Usiądź i nie prowadź samochodu. Bolesny przy dotyku mięsień klatki niczego nie wyklucza. Tak samo postąp, gdy ból klatki nie mija albo idzie do ręki, szczęki lub pleców, przy kaszlu z krwią, duszności po pływaniu oraz przy bólu czubka barku po uderzeniu w brzuch lub przy możliwej ciąży.',
  },
  {
    id: 'g-udar', groups: ['glowa', 'szyja'], urgency: 'teraz',
    q: 'Masz nagły, najgorszy w życiu ból głowy, podwójne widzenie, bełkotliwą mowę, opadającą powiekę albo chwiejny chód?',
    title: 'Podejrzenie udaru lub rozwarstwienia tętnicy',
    what: 'Dzwoń pod 112, nawet jeśli objawy już słabną. Nie masuj, nie skręcaj i nie nastawiaj szyi. Tak samo postąp przy opadniętym kąciku ust, nagłej utracie widzenia, osłabieniu jednej strony ciała oraz przy sztywnym karku z gorączką lub światłowstrętem.',
  },
  {
    id: 'g-gardlo', groups: ['glowa', 'szyja'], places: ['zuchwa', 'szyja-przod'], urgency: 'teraz',
    q: 'Szyja lub okolica pod żuchwą spuchła i trudno Ci oddychać, połykać ślinę albo otworzyć usta?',
    title: 'Groźny obrzęk szyi',
    what: 'Dzwoń pod 112. Siedź prosto, nie kładź się i nie uciskaj szyi. Obrzęk może zamknąć drogi oddechowe.',
  },
  {
    id: 'g-aorta', groups: ['plecy', 'przod'], places: ['ledzwie', 'bok-ledzwi', 'brzuch'], urgency: 'teraz',
    q: 'Ból przyszedł nagle i jest rozrywający, z omdleniem albo wyraźnym pulsowaniem w brzuchu?',
    title: 'Podejrzenie pęknięcia tętniaka aorty',
    what: 'Dzwoń pod 112. Połóż się, nie uciskaj brzucha ani pleców i nic nie jedz. Po 60. roku życia nagły, silny ból boku łatwo pomylić z kamicą nerkową, więc nie czekaj.',
  },
  {
    id: 'g-ogon-konski', groups: ['plecy', 'biodro'], places: [...LEDZWIE, ...POSLADEK], urgency: 'teraz',
    q: 'Drętwieje Ci krocze, masz nowy kłopot z oddaniem moczu lub stolca albo nagle słabną Ci nogi?',
    title: 'Podejrzenie zespołu ogona końskiego',
    what: 'Jedź natychmiast na SOR albo dzwoń pod 112, liczą się godziny. Powiedz o drętwieniu krocza i kłopotach z oddawaniem moczu. Jeśli słabnie tylko jedna stopa lub noga, zgłoś się na SOR jeszcze dziś. Bez masażu.',
  },
  {
    id: 'g-pachwina-nagle', groups: ['biodro', 'przod'], places: ['pachwina', 'pachwina-wewn', 'podbrzusze'], urgency: 'teraz',
    q: 'Nagle i mocno boli jądro albo w pachwinie jest twardy, bolesny guz z wymiotami lub gorączką?',
    title: 'Podejrzenie skrętu jądra lub uwięźniętej przepukliny',
    what: 'Jedź natychmiast na SOR albo dzwoń pod 112. Przy skręcie jądra na ratunek jest około 6 godzin. Nie wciskaj guza i nie masuj pachwiny.',
  },
  {
    id: 'g-ciasnota', groups: ['udo', 'podudzie', 'stopa', 'reka'], places: ['udo-przod', 'udo-bok', ...GOLEN, ...LYDKA, ...KOSTKA, ...STOPA, 'przedramie-tyl', 'przedramie-przod'], urgency: 'teraz',
    q: 'Ból jest nie do wytrzymania i rośnie w spoczynku, a kończyna jest twarda jak drewno, drętwa albo zimna i blada?',
    title: 'Podejrzenie ostrego zespołu ciasnoty lub zatkania tętnicy',
    what: 'Dzwoń pod 112. Zdejmij opaski, but i skarpetę, ułóż kończynę płasko. Nie masuj, nie uciskaj i nie rozciągaj. Mięśnie mogą zostać trwale uszkodzone w ciągu kilku godzin.',
  },
  // ----- DZIŚ: zakrzep i zerwania -----
  {
    id: 'g-zakrzep', groups: ['podudzie', 'kolano', 'udo', 'stopa'], places: [...LYDKA, 'golen-brzeg', 'kolano-tyl', 'kolano-tyl-bok', 'udo-tyl', 'udo-wewn', 'achilles'], urgency: 'dzis',
    q: 'Jedna noga spuchła, jest ciepła lub czerwona, albo łydka boli stale bez powodu po operacji, gipsie, leżeniu lub długiej podróży?',
    title: 'Podejrzenie zakrzepu',
    what: 'Bez masażu, wałka i pistoletu do masażu na całej nodze. Jedź dziś na SOR albo do nocnej i świątecznej opieki zdrowotnej. Powiedz o wcześniejszym zakrzepie lub nowotworze. Jeśli dochodzi duszność, ból w klatce lub omdlenie, dzwoń pod 112.',
  },
  {
    id: 'g-trzask-achilles', groups: ['podudzie', 'stopa'], places: [...LYDKA, ...ACHILLES], urgency: 'dzis',
    q: 'Czy coś nagle trzasnęło albo było uczucie kopnięcia w łydkę lub piętę?',
    title: 'Podejrzenie zerwania Achillesa lub mięśnia łydki',
    what: 'Nie masuj, nie rozciągaj i nie wspinaj się na palce. Ułóż stopę palcami w dół, nie stawaj na niej i jedź dziś na SOR. To, że da się chodzić, nie wyklucza zerwania.',
  },
  {
    id: 'g-reka-obrzek', groups: ['bark', 'reka', 'szyja'], places: ['kark', 'szyja-bok', 'kat-szyi', 'bark-gora', 'bark-przod', 'bark-bok', 'bark-tyl', 'pacha-tyl', 'ramie-przod', 'ramie-tyl', 'lokiec-bok', 'lokiec-srodek', 'lokiec-tyl', 'przedramie-tyl', 'przedramie-przod', 'nadgarstek', 'nasada-kciuka', 'dlon', 'palce-reki'], urgency: 'dzis',
    q: 'Cała ręka spuchła lub zsiniała, nagle osłabła albo dłonie zrobiły się niezdarne?',
    title: 'Podejrzenie zakrzepu w ręce lub ucisku nerwu',
    what: 'Bez masażu ręki, barku i szyi. Jedź dziś na SOR albo do nocnej i świątecznej opieki zdrowotnej. Jeśli ręka osłabła w kilka minut, opada twarz, bełkocze mowa albo dochodzi duszność, dzwoń pod 112.',
  },
  // ----- DZIŚ: urazy, jedno pytanie na okolicę -----
  {
    id: 'g-uraz-glowa', groups: ['glowa', 'szyja'], places: ['czolo', 'skron', 'ciemie', 'potylica', 'podstawa-czaszki', 'ucho', 'kark', 'szyja-bok', 'szyja-przod', 'kat-szyi'], urgency: 'dzis',
    q: 'Czy zaczęło się po upadku, wypadku, uderzeniu w głowę albo duszeniu na treningu?',
    title: 'Możliwy uraz głowy lub szyi',
    what: 'Bez masażu i bez ruszania szyją. Jedź dziś na SOR, najlepiej z kimś. Dzwoń pod 112, jeśli są wymioty, senność, splątanie, zawroty, drętwienie lub osłabienie rąk albo nóg, albo boli środek karku na kościach.',
  },
  {
    id: 'g-uraz-tulow', groups: ['plecy', 'przod'], places: [...KREGOSLUP, 'klatka', 'mostek', 'pod-zebrami'], urgency: 'dzis',
    q: 'Zaczęło się od wypadku, upadku lub uderzenia i boli sama kość kręgosłupa albo żebro?',
    title: 'Podejrzenie złamania kręgu lub żebra',
    what: 'Bez masażu. Jedź dziś na SOR po badanie i zdjęcie. Po dużym wypadku, przy drętwieniu lub słabości nóg albo duszności nie wstawaj i dzwoń pod 112. Przy osteoporozie wystarczy drobny upadek.',
  },
  {
    id: 'g-uraz-reka', groups: ['bark', 'reka', 'przod'], places: ['bark-gora', 'bark-przod', 'bark-bok', 'bark-tyl', 'pacha-tyl', 'klatka', 'ramie-przod', 'ramie-tyl', 'lokiec-bok', 'lokiec-srodek', 'lokiec-tyl', 'przedramie-tyl', 'przedramie-przod', 'nadgarstek', 'nasada-kciuka', 'dlon', 'palce-reki'], urgency: 'dzis',
    q: 'Po upadku, szarpnięciu lub trzasku zmienił się kształt, jest duży siniak albo nie podniesiesz lub nie wyprostujesz ręki?',
    title: 'Podejrzenie złamania, zwichnięcia lub zerwania',
    what: 'Bez masażu i bez nastawiania. Unieruchom rękę i jedź dziś na SOR. Po upadku na dłoń ból w dołku u nasady kciuka też wymaga zdjęcia dziś, bo może to być złamanie kości łódeczkowatej.',
  },
  {
    id: 'g-uraz-kolano', groups: ['kolano'], urgency: 'dzis',
    q: 'Kolano spuchło w kilka godzin, zablokowało się albo po urazie nie zrobisz 4 kroków lub nie zegniesz go do kąta prostego?',
    title: 'Poważny uraz kolana',
    what: 'Bez masażu i bez prostowania na siłę. Odciąż nogę i jedź dziś na SOR lub ostry dyżur ortopedyczny. Po 55. roku życia po urazie zrób zdjęcie nawet przy słabszym bólu. Jeśli kolano wygląda na przestawione, dzwoń pod 112.',
  },
  {
    id: 'g-uraz-noga', groups: ['biodro', 'udo', 'podudzie', 'stopa'], places: ['biodro-bok', 'biodro-gora', 'biodro-przod', 'pachwina', 'pachwina-wewn', 'posladek', 'posladek-gora', 'guz-kulszowy', ...UDO, ...GOLEN, ...KOSTKA, ...STOPA], urgency: 'dzis',
    q: 'Po upadku, skręceniu, uderzeniu lub trzasku nie zrobisz 4 kroków, boli sama kość albo stopa zaczęła opadać?',
    title: 'Podejrzenie złamania, zerwania lub uszkodzenia nerwu',
    what: 'Bez masażu i bez rozchodzenia. Nie stawaj na nodze i jedź dziś na SOR po badanie i zdjęcie. Dzwoń pod 112, jeśli noga jest krótsza lub wykręcona, zniekształcona albo stopa robi się zimna i blada. Opadająca stopa bez urazu też wymaga badania dziś.',
  },
  // ----- DZIŚ: pozostałe -----
  {
    id: 'g-skron', groups: ['glowa'], places: ['skron', 'czolo', 'ciemie', 'potylica', 'zuchwa'], urgency: 'dzis',
    q: 'Masz ponad 50 lat i to nowy ból głowy lub skroni, z tkliwą skórą głowy albo bólem szczęki przy żuciu?',
    title: 'Podejrzenie zapalenia tętnicy skroniowej',
    what: 'Nie masuj skroni. Zgłoś się dziś do lekarza, w nocy lub w weekend do nocnej i świątecznej opieki zdrowotnej. Pogorszenie widzenia: natychmiast SOR lub 112, bo grozi utrata wzroku.',
  },
  {
    id: 'g-oko', groups: ['glowa'], places: ['oko'], urgency: 'dzis',
    q: 'Oko jest czerwone i boli albo nagle widzisz gorzej?',
    title: 'Pilny problem z okiem',
    what: 'Nie uciskaj oka ani okolicy. Jedź dziś na ostry dyżur okulistyczny lub SOR. Przy nagłej utracie widzenia albo kolorowych obwódkach wokół świateł z wymiotami dzwoń pod 112.',
  },
  {
    id: 'g-kosc-biodro', groups: ['biodro', 'udo'], places: ['pachwina', 'biodro-przod', 'udo-przod'], urgency: 'dzis',
    q: 'Głęboki ból pachwiny lub uda narasta od treningów, a teraz utykasz albo boli też w spoczynku i w nocy?',
    title: 'Podejrzenie pęknięcia zmęczeniowego szyjki kości udowej',
    what: 'Przestań biegać i nie sprawdzaj nogi podskokami. Odciąż ją kulami i jedź dziś na SOR. Bez masażu i rozciągania. U osoby poniżej 18 lat utykanie z bólem pachwiny lub uda także wymaga zdjęcia biodra dziś.',
  },
  {
    id: 'g-nastolatek', groups: ['kolano'], urgency: 'dzis',
    q: 'Osoba ma mniej niż 18 lat i utyka?',
    title: 'Utykanie u nastolatka: trzeba sprawdzić biodro',
    what: 'Bez masażu i bez treningu. Jedź dziś na SOR i poproś o zbadanie także biodra. Ból kolana u nastolatka może pochodzić ze złuszczenia głowy kości udowej.',
  },
  {
    id: 'g-rabdo', groups: ['udo', 'podudzie', 'reka', 'bark', 'plecy'], places: ['udo-przod', 'udo-tyl', 'udo-bok', ...LYDKA, 'ramie-przod', 'ramie-tyl', 'pacha-tyl'], urgency: 'dzis',
    q: 'Po ciężkim wysiłku boli dużo mocniej niż zwykłe zakwasy, mięśnie spuchły i osłabły albo mocz jest ciemny jak cola?',
    title: 'Podejrzenie rozpadu mięśni (rabdomioliza)',
    what: 'Bez masażu. Jedź dziś na SOR, bo rozstrzyga tylko badanie krwi. Jasny mocz niczego nie wyklucza. Splątanie, omdlenie lub kołatanie serca: dzwoń pod 112.',
  },
  {
    id: 'g-goraczka', groups: 'all', urgency: 'dzis',
    q: 'Masz gorączkę, dreszcze lub objawy infekcji, albo skóra czy staw tutaj są gorące, czerwone, z wysypką lub ropą?',
    title: 'Podejrzenie zakażenia',
    what: 'Bez masażu. Zgłoś się dziś do lekarza: wieczorem, w nocy i w weekend działa nocna i świąteczna opieka zdrowotna, a przy gorącym, spuchniętym stawie jedź na SOR. Sama wysypka bez gorączki: nie dotykaj jej i pokaż lekarzowi w tym tygodniu. Przy cukrzycy każda rana lub przebarwienie stopy wymaga lekarza dziś. Sztywny kark z gorączką lub splątanie: 112.',
  },
  // ----- TEN TYDZIEŃ -----
  {
    id: 'g-kosc', groups: ['podudzie', 'stopa'], places: [...GOLEN, 'kostka-wewn', 'skok-przod', 'stopa-grzbiet', 'punkt-n', 'stopa-bok', 'przodostopie', 'pieta-boki'], urgency: 'tydzien',
    q: 'Boli jeden punkt na samej kości i z treningu na trening jest gorzej albo boli też w spoczynku i w nocy?',
    title: 'Podejrzenie pęknięcia zmęczeniowego kości',
    what: 'Przestań biegać i nie sprawdzaj nogi podskokami. Bez masażu tego miejsca. Umów lekarza w tym tygodniu, a gdy boli zwykłe chodzenie, zgłoś się jeszcze dziś. Pierwsze zdjęcie może być prawidłowe, zapytaj o rezonans.',
  },
  {
    id: 'g-antybiotyk', groups: ['stopa'], places: ACHILLES, urgency: 'tydzien',
    q: 'Czy w ostatnich tygodniach był antybiotyk z grupy fluorochinolonów, na przykład cyprofloksacyna lub lewofloksacyna?',
    title: 'Ścięgno osłabione po antybiotyku',
    what: 'Przestań biegać i skakać, nie masuj i nie rozciągaj. Skontaktuj się w tym tygodniu z lekarzem, który przepisał lek. Trzask nad piętą lub nagła słabość: SOR dziś.',
  },
  {
    id: 'g-powazna-choroba', groups: ['szyja', 'plecy', 'bark', 'biodro'], places: ['kark', 'szyja-przod', 'bark-gora', ...KREGOSLUP, 'posladek'], urgency: 'tydzien',
    q: 'Chudniesz bez powodu, masz nocne poty, był u Ciebie nowotwór albo silny ból co noc nie puszcza w żadnej pozycji?',
    title: 'Trzeba wykluczyć poważną chorobę',
    what: 'Umów lekarza rodzinnego w tym tygodniu i opowiedz o tych objawach. Do tego czasu bez masażu. Tak samo postąp przy nowym guzku na szyi lub chrypce, która nie mija.',
  },
  {
    id: 'g-leki', groups: 'all', urgency: 'tydzien',
    q: 'Bierzesz leki przeciw krzepnięciu krwi, leczysz się na nowotwór, masz osteoporozę albo jesteś w ciąży?',
    title: 'Najpierw zapytaj lekarza',
    what: 'To zwykle nie zamyka drogi do masażu, ale wymaga zgody lekarza. Zadzwoń w tym tygodniu i zapytaj, co wolno. Po zgodzie tylko lekki dotyk całą dłonią: bez kciuków, łokci, wałka i pistoletu, a w ciąży bez mocnej pracy na nogach i brzuchu.',
  },
];
