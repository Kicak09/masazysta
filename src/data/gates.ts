import type { Gate, Sport } from '../types';

/** Sporty z lądowaniem: tu ból w spoczynku każe myśleć o kości. */
export const IMPACT: Sport[] = ['bieganie', 'gory', 'skoki', 'pilka', 'rakieta', 'taniec', 'walka'];

const LYDKA = ['lydka-wewn', 'lydka-zewn', 'lydka-dol'], GOLEN = ['golen-brzeg', 'golen-kosc', 'golen-przod', 'golen-bok'], ACHILLES = ['achilles', 'achilles-przyczep'];
const KOSTKA = ['kostka-zewn', 'kostka-zewn-tyl', 'kostka-wewn', 'kostka-wewn-tyl', 'skok-przod', 'nad-kostka'], STOPA = ['pieta-spod', 'pieta-boki', 'sklepienie', 'stopa-grzbiet', 'punkt-n', 'stopa-bok', 'przodostopie', 'palce-3-4', 'paluch-spod'];
const UDO = ['udo-przod', 'udo-tyl', 'udo-bok', 'udo-wewn'], LEDZWIE = ['ledzwie', 'bok-ledzwi', 'kosc-krzyzowa', 'dolek-krzyzowy'], POSLADEK = ['posladek-gora', 'posladek', 'guz-kulszowy'], KREGOSLUP = ['miedzy-lopatkami', 'lopatka', 'plecy-srodek', ...LEDZWIE];
const KOLANO = ['rzepka', 'rzepka-dol', 'rzepka-gora', 'cialo-hoffy', 'guzowatosc', 'kolano-bok', 'szpara-boczna', 'szpara-przysrodkowa', 'kolano-wewn', 'gesia-stopka', 'kolano-tyl', 'kolano-tyl-bok'];
const PRZEDRAMIE = ['przedramie-tyl', 'przedramie-przod'], REKA = ['ramie-przod', 'ramie-tyl', 'lokiec-bok', 'lokiec-srodek', 'lokiec-tyl', ...PRZEDRAMIE, 'nadgarstek', 'nasada-kciuka', 'dlon', 'palce-reki'], BARK = ['bark-gora', 'bark-przod', 'bark-bok', 'bark-tyl', 'pacha-tyl'];

/** Pytania bezpieczeństwa zadawane zaraz po wskazaniu miejsca. Kolejność w pliku to kolejność pytań: najpierw 112, potem dziś, potem ten tydzień. Najwyżej 7 pytań na jedno miejsce. */
export const GATES: Gate[] = [
  // ----- TERAZ: 112 -----
  {
    id: 'g-serce', groups: ['przod', 'plecy', 'bark', 'szyja', 'glowa', 'reka'], places: ['klatka', 'mostek', 'pod-zebrami', 'brzuch', 'lopatka', 'miedzy-lopatkami', 'plecy-srodek', 'bark-gora', 'bark-przod', 'bark-bok', 'ramie-przod', 'ramie-tyl', 'szyja-przod', 'zuchwa'], urgency: 'teraz',
    q: 'Czujesz ucisk lub ciężar w klatce piersiowej, choćby tylko przy wysiłku, albo masz duszność, zimne poty, mdłości, bliskość omdlenia lub kaszel z krwią?',
    head: 'Klatka piersiowa i oddech', any: ['ucisk lub ciężar w klatce, choćby tylko przy wysiłku', 'duszność, zimne poty, mdłości, prawie omdlenie', 'kaszel z krwią'],
    title: 'Podejrzenie zawału lub zatoru płucnego',
    what: 'Dzwoń pod 112. Usiądź i nie prowadź samochodu. Bolesny przy dotyku mięsień klatki niczego nie wyklucza. Tak samo postąp, gdy ból klatki trwa ponad 15 minut albo idzie z niej do ręki, szczęki lub pleców, oraz przy duszności po pływaniu. Ucisk, który wraca przy wysiłku i puszcza w spoczynku, pokaż lekarzowi dziś, nawet jeśli teraz nic nie boli.',
  },
  {
    id: 'g-najgorszy', groups: ['glowa'], places: ['czolo', 'skron', 'ciemie', 'potylica', 'podstawa-czaszki', 'oko'], urgency: 'teraz',
    q: 'Ból głowy doszedł do szczytu w kilka minut albo szybciej, nawet jeśli nie jest najgorszy w życiu i już słabnie?',
    head: 'Ból głowy doszedł do szczytu w kilka minut albo szybciej, nawet jeśli już słabnie', any: [], note: 'Nie chodzi o krótkie strzały trwające sekundy, które już znasz.',
    title: 'Nagły ból głowy',
    what: 'Dzwoń pod 112 teraz, nawet jeśli ból już słabnie. Taki ból może oznaczać krwawienie w głowie i tylko badanie to rozstrzygnie. Usiądź lub połóż się, nie prowadź samochodu i nie zostawaj w samotności.',
  },
  {
    id: 'g-udar', groups: ['glowa', 'szyja'], urgency: 'teraz',
    q: 'Nagle albo w ciągu kilku dni razem z bólem szyi: opadł kącik ust lub powieka, bełkocze mowa, trudno przełknąć, słabnie lub drętwieje jedna strona ciała, gorzej widzisz, zatacza Cię, są silne zawroty z wymiotami albo był napad drgawek, omdlenie czy splątanie?',
    head: 'Nagle albo razem z bólem szyi w ciągu kilku dni', any: ['opadł kącik ust lub powieka', 'mowa bełkocze albo trudno przełknąć', 'słabnie lub drętwieje jedna strona ciała', 'gorzej widzisz, widzisz podwójnie albo źrenice są nierówne', 'zatacza Cię albo są silne zawroty z wymiotami', 'był napad drgawek, omdlenie albo splątanie'],
    title: 'Podejrzenie udaru lub rozwarstwienia tętnicy',
    what: 'Dzwoń pod 112, nawet jeśli objawy już słabną albo minęły. Przy pękniętej ścianie tętnicy mogą dochodzić przez kilka dni, a na początku boli sama szyja. Zapamiętaj godzinę, o której się zaczęło. Nie masuj, nie skręcaj i nie nastawiaj szyi.',
  },
  {
    id: 'g-opony', groups: ['glowa', 'szyja'], places: ['czolo', 'skron', 'ciemie', 'potylica', 'podstawa-czaszki', 'oko', 'kark', 'szyja-bok', 'kat-szyi'], urgency: 'teraz',
    q: 'Masz gorączkę, a do tego nie możesz przygiąć brody do klatki, razi Cię światło, trudno Ci zebrać myśli albo na skórze są ciemne plamki, które nie bledną pod szklanką?',
    head: 'Gorączka, a do tego', any: ['broda nie sięga klatki', 'razi światło', 'trudno zebrać myśli', 'ciemne plamki na skórze, które nie bledną pod szklanką'],
    title: 'Podejrzenie zapalenia opon mózgowych',
    what: 'Dzwoń pod 112. Liczą się godziny, nawet jeśli objawy przypominają grypę i nie ma ich kompletu. Nie masuj, nie rozciągaj i nie ruszaj szyją na siłę. Nie zostawaj w samotności.',
  },
  {
    id: 'g-czad', groups: ['glowa'], places: ['czolo', 'skron', 'ciemie', 'potylica'], urgency: 'teraz',
    q: 'W domu działa piecyk, junkers, piec lub kominek, a głowa boli też innych domowników albo ból mija po wyjściu na dwór?',
    head: 'W domu działa piecyk, junkers, piec lub kominek, a', any: ['głowa boli też innych domowników', 'ból mija po wyjściu na dwór'],
    title: 'Podejrzenie zatrucia czadem',
    what: 'Wyjdźcie wszyscy na zewnątrz i dopiero tam zadzwońcie pod 112. Czadu nie widać i nie czuć. Nie wracajcie, dopóki straż pożarna nie sprawdzi mieszkania. Badanie krwi rozstrzyga, czy to zatrucie.',
  },
  {
    id: 'g-glowa-ciaza', groups: ['glowa'], places: ['czolo', 'skron', 'ciemie', 'potylica', 'podstawa-czaszki', 'oko'], urgency: 'teraz',
    q: 'Jesteś w ciąży albo do 6 tygodni po porodzie, a głowa boli mocno, gorzej widzisz, boli pod żebrami, są wymioty albo nagle puchną twarz, dłonie lub stopy?',
    head: 'W ciąży i do 6 tygodni po porodzie', any: ['silny ból głowy', 'gorsze widzenie albo błyski', 'ból pod żebrami lub wymioty', 'nagle puchną twarz, dłonie lub stopy'],
    title: 'Pilne w ciąży i po porodzie',
    what: 'Jedź od razu na SOR położniczy albo dzwoń pod 112, gdy nie ma jak dojechać, są drgawki lub gorsze widzenie. Tak może zacząć się stan przedrzucawkowy, groźny dla mamy i dziecka. Prawidłowe ciśnienie w domu tego nie wyklucza. Bez masażu.',
  },
  {
    id: 'g-gardlo', groups: ['glowa', 'szyja'], places: ['zuchwa', 'szyja-przod', 'szyja-bok'], urgency: 'teraz',
    q: 'Szyja lub okolica pod żuchwą spuchła i trudno Ci oddychać, połykać ślinę albo otworzyć usta?',
    head: 'Spuchła szyja lub okolica pod żuchwą i trudno', any: ['oddychać', 'połykać ślinę', 'otworzyć usta'],
    title: 'Groźny obrzęk szyi',
    what: 'Dzwoń pod 112. Siedź prosto, nie kładź się i nie uciskaj szyi. Obrzęk może zamknąć drogi oddechowe.',
  },
  {
    id: 'g-aorta', groups: ['plecy', 'przod'], places: ['ledzwie', 'bok-ledzwi', 'miedzy-lopatkami', 'plecy-srodek', 'klatka', 'mostek', 'brzuch', 'podbrzusze', 'pod-zebrami'], urgency: 'teraz',
    q: 'Ból uderzył nagle, jak rozdzieranie od środka, albo dołączyło omdlenie lub pulsujący guz w brzuchu?',
    head: 'Klatka, plecy lub brzuch', any: ['ból uderzył nagle, jak rozdzieranie od środka', 'do bólu dołączyło omdlenie', 'pulsujący guz w brzuchu'],
    title: 'Podejrzenie pęknięcia lub rozwarstwienia aorty',
    what: 'Dzwoń pod 112. Połóż się, nie uciskaj brzucha ani pleców i nic nie jedz. Po 60. roku życia, przy nadciśnieniu lub paleniu nagły, silny ból boku łatwo pomylić z kamicą nerkową, więc nie czekaj. U młodszych osób zdarza się to po bardzo ciężkim dźwiganiu.',
  },
  {
    id: 'g-brzuch', groups: ['przod', 'bark'], places: ['brzuch', 'podbrzusze', 'pod-zebrami', 'bark-gora'], urgency: 'teraz',
    q: 'Brzuch jest twardy lub boli coraz mocniej, jest krew w wymiotach lub czarny stolec, był cios w brzuch albo ból pojawił się przy możliwej ciąży?',
    note: 'Pytam, bo podrażniona przepona potrafi boleć w barku i karku.',
    head: 'Brzuch', any: ['jest twardy lub boli coraz mocniej', 'krew w wymiotach lub czarny stolec', 'był cios w brzuch', 'możliwa ciąża'],
    title: 'Pilny problem w brzuchu',
    what: 'Dzwoń pod 112 albo jedź od razu na SOR. Nie uciskaj brzucha, nic nie jedz i nie pij. Krwawienie w brzuchu potrafi dać ból na samym czubku barku. Przy możliwej ciąży powiedz o niej od razu, bo ciąża może rozwijać się poza macicą, także bez krwawienia.',
  },
  {
    id: 'g-ogon-konski', groups: ['plecy', 'biodro', 'udo'], places: ['miedzy-lopatkami', 'plecy-srodek', ...LEDZWIE, ...POSLADEK, 'udo-tyl'], urgency: 'teraz',
    q: 'Drętwieje Ci krocze (nie tylko na rowerze), masz nowy kłopot z moczem, stolcem, czuciem lub wzwodem przy seksie, nagle słabnie noga, drętwieją obie nogi albo ból z krzyża przeszedł z jednej nogi na obie?',
    head: 'Nerwy w dole kręgosłupa', any: ['drętwieje krocze, nie tylko na rowerze', 'nowy kłopot z moczem, stolcem, czuciem lub wzwodem przy seksie', 'nagle słabnie noga', 'drętwieją obie nogi', 'ból z krzyża przeszedł z jednej nogi na obie, poniżej kolan'],
    title: 'Podejrzenie ucisku nerwów w kręgosłupie (zespół ogona końskiego)',
    what: 'Jedź natychmiast na SOR albo dzwoń pod 112, liczą się godziny. Powiedz wprost o kroczu, moczu, stolcu i sile nóg. Jeśli słabnie tylko jedna stopa lub noga i nic więcej się nie dzieje, zgłoś się na SOR jeszcze dziś. Bez masażu.',
  },
  {
    id: 'g-pachwina-nagle', groups: ['biodro', 'przod'], places: ['pachwina', 'pachwina-wewn', 'podbrzusze'], urgency: 'teraz',
    q: 'Nagle i mocno boli jądro albo w pachwinie jest twardy, bolesny guz, który nie chce się schować, lub guz z wymiotami?',
    head: 'Pachwina i jądro', any: ['nagły, mocny ból jądra', 'twardy, bolesny guz w pachwinie, który nie chce się schować', 'guz i wymioty'],
    title: 'Podejrzenie skrętu jądra lub uwięźniętej przepukliny',
    what: 'Jedź natychmiast na SOR albo dzwoń pod 112. Przy skręcie najwięcej jąder udaje się uratować w pierwszych 6 godzinach, ale później też warto jechać od razu. Nie wciskaj guza i nie masuj pachwiny.',
  },
  {
    id: 'g-ciasnota', groups: ['udo', 'podudzie', 'stopa', 'reka'], places: [...UDO, ...GOLEN, ...LYDKA, ...KOSTKA, ...STOPA, ...PRZEDRAMIE, 'dlon'], urgency: 'teraz',
    q: 'Ból jest nie do wytrzymania lub szybko rośnie mimo odpoczynku, a mięsień robi się twardy jak drewno, albo ręka czy noga jest nagle zimna, blada lub bez czucia?',
    head: 'Ręka lub noga', any: ['ból nie do wytrzymania albo szybko rośnie mimo odpoczynku', 'mięsień twardy jak drewno', 'nagle zimna, blada lub bez czucia'],
    title: 'Podejrzenie ostrego zespołu ciasnoty lub zatkania tętnicy',
    what: 'Dzwoń pod 112. Zdejmij opaski, but i skarpetę, ułóż rękę lub nogę płasko. Nie masuj, nie uciskaj i nie rozciągaj. Nie czekaj na drętwienie i bladość, bo pojawiają się późno albo wcale. Mięśnie mogą zostać trwale uszkodzone w ciągu kilku godzin.',
  },
  // ----- DZIŚ: zakrzep i zerwania -----
  {
    id: 'g-zakrzep', groups: ['podudzie', 'kolano', 'udo', 'stopa', 'biodro'], places: [...LYDKA, 'golen-brzeg', 'golen-przod', 'golen-bok', 'kolano-tyl', 'kolano-tyl-bok', 'udo-tyl', 'udo-wewn', 'pachwina', 'achilles'], urgency: 'dzis',
    q: 'Jedna noga jest spuchnięta, cieplejsza, czerwona albo sina, choć nie było skręcenia ani stłuczenia?',
    head: 'Jedna noga, bez skręcenia i stłuczenia, jest', any: ['spuchnięta', 'cieplejsza', 'czerwona albo sina'],
    title: 'Podejrzenie zakrzepu',
    what: 'Bez masażu, wałka i pistoletu do masażu na całej nodze. Jedź dziś na SOR albo do nocnej i świątecznej opieki zdrowotnej. Zakrzep zdarza się też osobom młodym i wytrenowanym, a często boli jak zwykły mięsień. Jeśli dochodzi duszność, ból w klatce, kaszel z krwią lub omdlenie, dzwoń pod 112.',
  },
  {
    id: 'g-zakrzep-ryzyko', groups: ['podudzie', 'kolano'], places: [...LYDKA, 'golen-bok', 'kolano-tyl'], urgency: 'dzis',
    q: 'Łydka lub udo boli bez wyraźnego powodu, a w ostatnich 3 miesiącach była operacja, gips, leżenie, długa podróż, poród, nowotwór albo hormony? Lub był już kiedyś zakrzep?',
    head: 'Łydka lub udo boli bez wyraźnego powodu, a był', any: ['w ostatnich 3 miesiącach: operacja, gips, leżenie, długa podróż, poród, nowotwór albo hormony', 'kiedykolwiek: zakrzep'],
    title: 'Podejrzenie zakrzepu',
    what: 'Bez masażu, wałka i pistoletu do masażu na całej nodze. Jedź dziś na SOR albo do nocnej i świątecznej opieki zdrowotnej. Zakrzep zdarza się też osobom młodym i wytrenowanym, a często boli jak zwykły mięsień. Jeśli dochodzi duszność, ból w klatce, kaszel z krwią lub omdlenie, dzwoń pod 112.',
  },
  {
    id: 'g-trzask-achilles', groups: ['podudzie', 'stopa'], places: [...LYDKA, ...ACHILLES], urgency: 'dzis',
    q: 'Czy coś nagle trzasnęło, było uczucie kopnięcia w łydkę lub piętę albo po urazie nie zrobisz 4 kroków?',
    head: 'Nagle, przy wybiciu lub urazie', any: ['coś trzasnęło', 'uczucie kopnięcia w łydkę lub piętę', 'nie zrobisz 4 kroków'],
    title: 'Podejrzenie zerwania Achillesa, mięśnia łydki lub złamania',
    what: 'Nie masuj, nie rozciągaj i nie wspinaj się na palce. Ułóż stopę luźno, palcami w dół, nie stawaj na niej i jedź dziś na SOR. To, że da się chodzić, nie wyklucza zerwania.',
  },
  {
    id: 'g-reka-obrzek', groups: ['bark', 'reka', 'szyja'], places: ['kark', 'szyja-bok', 'kat-szyi', ...BARK, ...REKA], urgency: 'dzis',
    q: 'Cała ręka spuchła lub zsiniała, wyraźnie osłabła, dłonie zrobiły się niezdarne, chód stał się sztywny i chwiejny albo przy pochylaniu głowy prąd biegnie w dół pleców?',
    head: 'Ręka, dłonie i chód', any: ['cała ręka spuchła lub zsiniała', 'ręka wyraźnie osłabła', 'dłonie zrobiły się niezdarne', 'chód stał się sztywny i chwiejny', 'przy pochylaniu głowy prąd biegnie w dół pleców'],
    title: 'Podejrzenie zakrzepu w ręce lub ucisku nerwów w szyi',
    what: 'Bez masażu ręki, barku i szyi. Jedź dziś na SOR albo do nocnej i świątecznej opieki zdrowotnej. Jeśli ręka osłabła w kilka minut, opada twarz, bełkocze mowa albo dochodzi duszność, dzwoń pod 112.',
  },
  // ----- DZIŚ: urazy, jedno pytanie na okolicę -----
  {
    id: 'g-uraz-glowa', groups: ['glowa', 'szyja'], urgency: 'dzis',
    q: 'Zaczęło się po upadku, wypadku, uderzeniu w głowę, mocnym szarpnięciu szyją lub duszeniu na treningu, to nowy ból jednej strony szyi lub głowy, inny niż wszystkie dotąd, albo pierwszy silny ból głowy w trakcie wysiłku lub seksu?',
    head: 'Głowa i szyja', any: ['upadek, wypadek, uderzenie w głowę, mocne szarpnięcie szyją lub duszenie na treningu', 'nowy ból jednej strony szyi lub głowy, inny niż wszystkie dotąd', 'pierwszy silny ból głowy w trakcie wysiłku lub seksu'],
    title: 'Możliwy uraz głowy, szyi lub tętnicy szyjnej',
    what: 'Bez masażu i bez ruszania szyją. Jedź dziś na SOR, najlepiej z kimś. Dzwoń pod 112, gdy była utrata przytomności lub luka w pamięci, są wymioty, drgawki, senność, splątanie, zawroty, drętwienie lub osłabienie, boli środek karku na kościach albo bierzesz leki na krzepliwość. Także po wypadku na rowerze, skoku do wody, upadku z ponad metra i po każdym urazie szyi od 65. roku życia. Gdy lekarz wykluczy uraz: ruszaj szyją łagodnie i wracaj do zwykłych zajęć, a kołnierz noś tylko, jeśli go zalecił.',
  },
  {
    id: 'g-uraz-tulow', groups: ['plecy', 'przod'], places: [...KREGOSLUP, 'klatka', 'mostek', 'pod-zebrami'], urgency: 'dzis',
    q: 'Zaczęło się od wypadku, upadku lub uderzenia, a przy słabszych kościach choćby od schylenia lub potknięcia, i boli sama kość kręgosłupa albo żebro?',
    head: 'Boli sama kość kręgosłupa albo żebro, po', any: ['wypadku, upadku lub uderzeniu', 'samym schyleniu, potknięciu lub podniesieniu czegoś, gdy masz osteoporozę, dawne złamanie kręgu, ponad 65 lat albo od miesięcy bierzesz sterydy'],
    title: 'Podejrzenie złamania kręgu lub żebra',
    what: 'Bez masażu. Jedź dziś na SOR po badanie i zdjęcie. Po dużym wypadku, przy drętwieniu lub słabości nóg, duszności albo krwi w moczu po ciosie w bok dzwoń pod 112 i nie wstawaj. Palenie, dużo alkoholu i wczesna menopauza też osłabiają kości: powiedz o nich lekarzowi.',
  },
  {
    id: 'g-uraz-reka', groups: ['bark', 'reka', 'przod'], places: [...BARK, 'klatka', ...REKA], urgency: 'dzis',
    q: 'Po upadku, szarpnięciu lub trzasku zmienił się kształt, jest duży siniak albo nie podniesiesz ręki, nie wyprostujesz łokcia lub palca?',
    head: 'Po upadku, szarpnięciu lub trzasku', any: ['zmienił się kształt', 'jest duży siniak', 'nie podniesiesz ręki', 'nie wyprostujesz łokcia lub palca'],
    title: 'Podejrzenie złamania, zwichnięcia lub zerwania',
    what: 'Bez masażu i bez nastawiania. Zdejmij pierścionki, unieruchom rękę i jedź dziś na SOR. Zimna, blada lub całkiem zdrętwiała dłoń po urazie: 112.',
  },
  {
    id: 'g-lodeczkowata', groups: ['reka'], places: ['nadgarstek', 'nasada-kciuka', 'dlon'], urgency: 'dzis',
    q: 'Po upadku na dłoń lub uderzeniu boli nadgarstek albo dołek u nasady kciuka?',
    head: 'Po upadku na dłoń lub uderzeniu boli', any: ['nadgarstek', 'dołek u nasady kciuka'],
    title: 'Możliwe złamanie kości łódeczkowatej',
    what: 'Bez masażu. Usztywnij nadgarstek razem z kciukiem i jedź dziś na zdjęcie. Obrzęk bywa mały, a pierwsze zdjęcie może nie pokazać pęknięcia. Jeśli dołek dalej boli, zapytaj o rezonans lub kontrolę.',
  },
  {
    id: 'g-uraz-kolano', groups: ['kolano'], urgency: 'dzis',
    q: 'Kolano spuchło w kilka godzin, zablokowało się, nie uniesiesz prostej nogi albo po upadku lub uderzeniu masz ponad 50 lat, nie zrobisz 4 kroków lub nie zegniesz go do kąta prostego?',
    head: 'Kolano', any: ['spuchło w kilka godzin', 'zablokowało się', 'nie uniesiesz prostej nogi', 'po upadku lub uderzeniu nie zrobisz 4 kroków albo nie zegniesz go do kąta prostego', 'uderzone, a masz ponad 50 lat'],
    title: 'Poważny uraz kolana',
    what: 'Bez masażu i bez prostowania na siłę. Odciąż nogę i jedź dziś na SOR lub ostry dyżur ortopedyczny. Jeśli kolano było lub jest przestawione, choćby samo wróciło na miejsce, albo stopa jest zimna, blada lub drętwa, dzwoń pod 112.',
  },
  {
    id: 'g-uraz-noga', groups: ['biodro', 'udo', 'podudzie', 'stopa'], places: ['biodro-bok', 'biodro-gora', 'biodro-przod', 'pachwina', 'pachwina-wewn', ...POSLADEK, ...UDO, ...GOLEN, ...KOSTKA, ...STOPA], urgency: 'dzis',
    q: 'Po upadku, skręceniu, uderzeniu lub trzasku nie zrobisz 4 kroków lub boli sama kość, albo stopa zaczęła nagle opadać?',
    head: 'Noga lub stopa', any: ['po upadku, skręceniu lub trzasku nie zrobisz 4 kroków', 'po urazie boli sama kość', 'stopa zaczęła nagle opadać'],
    title: 'Podejrzenie złamania, zerwania lub uszkodzenia nerwu',
    what: 'Bez masażu i bez rozchodzenia. Nie stawaj na nodze i jedź dziś na SOR po badanie i zdjęcie. Dzwoń pod 112, jeśli noga jest krótsza lub wykręcona, zniekształcona albo stopa robi się zimna i blada. Opadająca stopa bez urazu też wymaga badania dziś.',
  },
  // ----- DZIŚ: pozostałe -----
  {
    id: 'g-skron', groups: ['glowa'], places: ['skron', 'czolo', 'ciemie', 'potylica'], urgency: 'dzis',
    q: 'Masz ponad 50 lat i to nowy ból głowy lub skroni, a do tego tkliwa skóra głowy, ból szczęki przy żuciu, gorsze widzenie albo sztywne barki rano?',
    head: 'Masz ponad 50 lat i nowy ból głowy, a do tego', any: ['tkliwa skóra głowy', 'ból szczęki przy żuciu', 'gorsze widzenie', 'sztywne barki rano'],
    title: 'Podejrzenie zapalenia tętnicy skroniowej',
    what: 'Nie masuj skroni. Zgłoś się dziś do lekarza, w nocy lub w weekend do nocnej i świątecznej opieki zdrowotnej. Pogorszenie widzenia, nawet chwilowe: natychmiast SOR lub 112, bo grozi utrata wzroku.',
  },
  {
    id: 'g-zuchwa-50', groups: ['glowa'], places: ['zuchwa'], urgency: 'dzis',
    q: 'Masz ponad 50 lat i od niedawna szczęka boli przy żuciu, a przestaje, gdy przerwiesz, albo doszedł nowy ból głowy, tkliwa skóra głowy, gorsze widzenie lub sztywne oba barki rano?',
    head: 'Masz ponad 50 lat i od niedawna', any: ['szczęka boli przy żuciu, a przestaje, gdy przerwiesz', 'boli głowa albo skóra głowy przy czesaniu', 'gorzej widzisz', 'rano sztywne są oba barki'],
    title: 'Podejrzenie zapalenia tętnicy skroniowej',
    what: 'Nie masuj szczęki ani skroni. Zgłoś się dziś do lekarza, w nocy lub w weekend do nocnej i świątecznej opieki zdrowotnej. Pogorszenie widzenia, nawet chwilowe: natychmiast SOR lub 112, bo grozi utrata wzroku.',
  },
  {
    id: 'g-oko', groups: ['glowa'], places: ['oko', 'czolo', 'skron'], urgency: 'dzis',
    q: 'Oko jest czerwone i boli, nagle widzisz gorzej albo pojawiły się błyski, męty czy zasłona?',
    head: 'Oko', any: ['czerwone i boli', 'nagle widzisz gorzej', 'tęczowe obwódki wokół świateł', 'nowe błyski, męty albo zasłona'], note: 'Nie chodzi o Twoją zwykłą aurę przed migreną.',
    title: 'Pilny problem z okiem',
    what: 'Nie uciskaj oka ani okolicy. Jedź dziś na ostry dyżur okulistyczny lub SOR. Przy nagłej utracie widzenia, podwójnym widzeniu albo kolorowych obwódkach wokół świateł z wymiotami dzwoń pod 112.',
  },
  {
    id: 'g-kosc-biodro', groups: ['biodro', 'udo'], places: ['pachwina', 'pachwina-wewn', 'biodro-przod', 'biodro-bok', 'udo-przod', 'udo-wewn', 'udo-bok'], urgency: 'dzis',
    q: 'Głęboki ból pachwiny, biodra lub uda narasta od treningów, a teraz utykasz, boli każde lądowanie albo boli też w spoczynku i w nocy?',
    head: 'Głęboki ból pachwiny, biodra lub uda narasta od treningów, a teraz', any: ['utykasz', 'boli każde lądowanie', 'boli też w spoczynku i w nocy'],
    title: 'Podejrzenie pęknięcia zmęczeniowego szyjki kości udowej',
    what: 'Przestań biegać i nie sprawdzaj nogi podskokami. Odciąż ją kulami i jedź dziś na SOR. Bez masażu i rozciągania. Zwykłe zdjęcie często wychodzi prawidłowo, więc poproś o rezonans.',
  },
  {
    id: 'g-nastolatek', groups: ['kolano', 'biodro', 'udo', 'podudzie'], places: [...KOLANO, 'guz-kulszowy', 'biodro-przod', 'biodro-bok', 'biodro-gora', 'pachwina', 'pachwina-wewn', 'udo-przod', 'udo-wewn', 'udo-bok', 'golen-kosc'], urgency: 'dzis',
    q: 'Osoba ma mniej niż 18 lat i utyka, kość boli co noc albo rośnie na niej guz?',
    head: 'Osoba ma mniej niż 18 lat i', any: ['utyka', 'kość boli co noc', 'na kości rośnie guz'],
    title: 'Ból nogi u nastolatka: potrzebne badanie i zdjęcie',
    what: 'Bez masażu i bez treningu. Przy utykaniu jedź dziś na SOR i poproś o zbadanie także biodra: ból uda lub kolana może pochodzić ze złuszczenia głowy kości udowej. Przy bólu kości co noc lub rosnącym guzie zadzwoń dziś do lekarza rodzinnego lub pediatry i poproś o zdjęcie w ciągu 2 dni.',
  },
  {
    id: 'g-rabdo', groups: ['udo', 'podudzie', 'biodro', 'reka', 'bark', 'plecy', 'przod'], places: ['udo-przod', 'udo-tyl', 'udo-bok', ...LYDKA, 'posladek', 'klatka', 'bark-bok', 'ramie-przod', 'ramie-tyl', ...PRZEDRAMIE, 'pacha-tyl'], urgency: 'dzis',
    q: 'Po ciężkim wysiłku boli dużo mocniej niż zwykłe zakwasy, mięśnie spuchły i osłabły albo mocz jest ciemny jak cola?',
    head: 'Po ciężkim wysiłku', any: ['boli dużo mocniej niż zwykłe zakwasy, a mięśnie spuchły i osłabły', 'mocz jest ciemny jak cola'],
    title: 'Podejrzenie rozpadu mięśni (rabdomioliza)',
    what: 'Bez masażu. Jedź dziś na SOR, bo rozstrzyga tylko badanie krwi. Jasny mocz niczego nie wyklucza. Splątanie, omdlenie lub kołatanie serca: dzwoń pod 112.',
  },
  {
    id: 'g-cukrzyca-stopa', groups: ['stopa'], urgency: 'dzis',
    q: 'Masz cukrzycę lub słabe czucie w stopach, a stopa spuchła, jest cieplejsza, zmieniła kolor albo ma ranę?',
    head: 'Masz cukrzycę lub słabe czucie w stopach, a stopa', any: ['spuchła', 'jest cieplejsza', 'zmieniła kolor', 'ma ranę'],
    title: 'Pilny problem ze stopą przy cukrzycy',
    what: 'Bez masażu. Nie stawaj na tej stopie i zgłoś się dziś do lekarza, choćby prawie nie bolało. Ciepła, spuchnięta stopa może mieć złamania, których nie czuć. Gorączka, czarna skóra, ropa lub szybko rosnące zaczerwienienie: od razu SOR.',
  },
  {
    id: 'g-neuro', groups: ['glowa'], places: ['czolo', 'skron', 'ciemie', 'potylica', 'podstawa-czaszki', 'oko'], urgency: 'dzis',
    q: 'Od dni lub tygodni pojawia się albo narasta osłabienie ręki lub nogi, kłopot z mową, widzeniem, pamięcią lub chodzeniem, zmienia się zachowanie albo rano są wymioty?',
    head: 'Od dni lub tygodni pojawia się albo narasta', any: ['osłabienie lub drętwienie ręki, nogi albo twarzy', 'kłopot z mową, pamięcią lub chodzeniem', 'gorsze widzenie', 'zmiana zachowania albo duża senność', 'poranne wymioty'],
    title: 'Objawy, które wymagają badania jeszcze dziś',
    what: 'Jedź dziś na SOR albo do nocnej pomocy, nawet jeśli objawy są słabe. Lekarz zbada układ nerwowy i zdecyduje o zdjęciu głowy. Do tego czasu bez masażu i bez prowadzenia samochodu. Objaw przyszedł nagle albo szybko się nasila: 112.',
  },
  {
    id: 'g-goraczka', groups: 'all', urgency: 'dzis',
    q: 'Masz gorączkę, dreszcze lub objawy infekcji, albo skóra czy staw tutaj są gorące, czerwone, z wysypką lub ropą?',
    head: 'Zakażenie', any: ['gorączka, dreszcze lub objawy infekcji', 'skóra lub staw tutaj są gorące i czerwone', 'wysypka lub ropa'],
    title: 'Podejrzenie zakażenia',
    what: 'Bez masażu. Sztywny kark z gorączką, splątanie lub bardzo szybki oddech: 112. Gorący, spuchnięty staw, także bez gorączki, oraz gorączka z bólem kręgosłupa: SOR dziś. W pozostałych sytuacjach zgłoś się dziś do lekarza, a wieczorem, w nocy i w weekend do nocnej i świątecznej opieki zdrowotnej. Pęcherzyki w jednym pasie mogą być półpaścem: lek działa najlepiej w ciągu 3 dni od wysypki, a przy oku lub na twarzy liczy się każdy dzień.',
  },
  // ----- TEN TYDZIEŃ -----
  {
    id: 'g-glowa-50', groups: ['glowa'], places: ['czolo', 'skron', 'ciemie', 'potylica', 'podstawa-czaszki', 'oko'], urgency: 'tydzien',
    q: 'Masz ponad 50 lat i taki ból pierwszy raz w życiu, ból jest z tygodnia na tydzień silniejszy lub inny niż dawniej, przychodzi od kaszlu albo tylko na stojąco lub na leżąco, był nowotwór, jest słaba odporność albo uraz głowy z ostatnich 3 miesięcy?',
    head: 'Nowy albo zmieniony ból głowy', any: ['masz ponad 50 lat i taki ból pierwszy raz w życiu', 'z tygodnia na tydzień jest silniejszy, częstszy albo wyraźnie inny niż dawniej', 'przychodzi od kaszlu, kichnięcia lub parcia', 'boli tylko na stojąco albo tylko na leżąco', 'nowotwór teraz lub dawniej, słaba odporność, chudnięcie', 'uraz głowy w ostatnich 3 miesiącach'],
    title: 'Ten ból głowy trzeba sprawdzić',
    what: 'Umów lekarza w tym tygodniu, zanim ktokolwiek zacznie masować. Najczęściej przyczyna jest niegroźna, ale taki ból trzeba zbadać. Jeszcze dziś jedź do lekarza, gdy dochodzi ból szczęki przy żuciu, tkliwa skroń, wymioty bez powodu albo gorączka przy słabej odporności. Gorsze widzenie, osłabienie ręki lub nogi, kłopot z mową: 112.',
  },
  {
    id: 'g-noc', groups: ['biodro', 'udo', 'kolano', 'podudzie', 'stopa'], sports: IMPACT, urgency: 'tydzien',
    q: 'Boli w nocy albo gdy leżysz i nic nie robisz, także wtedy, gdy nic nie uciska tego miejsca?',
    head: 'Boli w nocy albo gdy leżysz, i to w każdej pozycji, a nie tylko pod naciskiem', any: [],
    title: 'Ból w spoczynku: najpierw trzeba wykluczyć pęknięcie kości',
    what: 'Zwykłe przeciążenie cichnie, gdy leżysz. Ból w nocy lub w spoczynku u osoby, która dużo biega albo skacze, może oznaczać pęknięcie zmęczeniowe kości. Nie biegaj i nie skacz, nie masuj tego miejsca i umów lekarza w tym tygodniu. Utykasz albo boli każdy krok: zgłoś się dziś. Powiedz też o rzadkich miesiączkach, małej ilości jedzenia i dawnych pęknięciach, bo to zwiększa ryzyko.',
  },
  {
    id: 'g-kosc', groups: ['podudzie', 'stopa', 'kolano', 'plecy', 'biodro', 'przod'], places: [...GOLEN, ...KOSTKA, ...STOPA, 'rzepka', 'kolano-wewn', 'szpara-przysrodkowa', 'gesia-stopka', 'kosc-krzyzowa', 'dolek-krzyzowy', 'posladek-gora', 'lopatka', 'pod-zebrami'], urgency: 'tydzien',
    q: 'Boli jeden punkt na samej kości i z treningu na trening jest gorzej?',
    head: 'Boli jeden punkt na samej kości i z treningu na trening jest gorzej', any: [],
    title: 'Podejrzenie pęknięcia zmęczeniowego kości',
    what: 'Przestań biegać i nie sprawdzaj nogi podskokami. Bez masażu tego miejsca. Umów lekarza w tym tygodniu, a gdy boli zwykłe chodzenie, zgłoś się jeszcze dziś. Szczyt łuku stopy, jej zewnętrzny brzeg, poduszka pod paluchem, rzepka, kostka od wewnątrz i przód piszczeli goją się najtrudniej: tam odciąż nogę od razu. Pierwsze zdjęcie może być prawidłowe, zapytaj o rezonans.',
  },
  {
    id: 'g-antybiotyk', groups: ['stopa', 'kolano', 'bark', 'reka'], places: [...ACHILLES, 'rzepka-dol', 'rzepka-gora', 'bark-przod', 'bark-tyl', 'lokiec-bok'], urgency: 'tydzien',
    q: 'Czy w ostatnich miesiącach był antybiotyk z grupy fluorochinolonów, na przykład cyprofloksacyna lub lewofloksacyna?',
    head: 'W ostatnich miesiącach był antybiotyk z grupy fluorochinolonów', any: ['cyprofloksacyna', 'lewofloksacyna', 'inna nazwa z końcówką -floksacyna'],
    title: 'Ścięgno osłabione po antybiotyku',
    what: 'Jeśli bierzesz go nadal, zadzwoń do lekarza dziś, przed kolejną dawką. Nie skacz, nie dźwigaj, nie masuj i nie rozciągaj tego ścięgna. Gdy leczenie już się skończyło, pokaż ścięgno lekarzowi w tym tygodniu, bo osłabienie może wyjść nawet po kilku miesiącach. Trzask lub nagła słabość: SOR dziś.',
  },
  {
    id: 'g-powazna-choroba', groups: ['szyja', 'plecy', 'bark', 'biodro', 'przod'], places: ['kark', 'szyja-przod', 'szyja-bok', 'kat-szyi', 'bark-gora', ...KREGOSLUP, 'posladek', 'posladek-gora', 'biodro-gora', 'mostek', 'brzuch', 'podbrzusze'], urgency: 'tydzien',
    q: 'Chudniesz bez powodu, masz nocne poty, był u Ciebie nowotwór, rośnie tu guzek, silny ból co noc nie puszcza w żadnej pozycji, ból opasuje tułów jak obręcz albo stale narasta po niedawnym zakażeniu lub operacji?',
    head: 'Coś poważniejszego', any: ['chudniesz bez powodu lub masz nocne poty', 'był u Ciebie nowotwór', 'rośnie tu guzek', 'silny ból co noc nie puszcza w żadnej pozycji', 'ból opasuje tułów jak obręcz albo nie możesz przez niego leżeć płasko', 'ból stale narasta po niedawnym zakażeniu lub operacji'], note: 'Chudnięcie liczy się od około 5% w pół roku, na przykład 4 kg z 75. Jeśli po zmianie pozycji zasypiasz dalej, to zwykły ból w nocy.',
    title: 'Trzeba wykluczyć poważną chorobę',
    what: 'Umów lekarza rodzinnego w tym tygodniu i opowiedz o tych objawach. Do tego czasu bez masażu. Jeśli był nowotwór, a teraz boli kręgosłup, zadzwoń do lekarza jeszcze dziś. Zakażenie kręgosłupa u około połowy osób przebiega bez gorączki. Słabnące nogi, chwiejny chód albo kłopot z moczem lub stolcem: SOR teraz. Chrypkę, która nie mija po kilku tygodniach, też pokaż lekarzowi.',
  },
  {
    id: 'g-leki', groups: 'all', urgency: 'tydzien',
    q: 'Bierzesz leki przeciw krzepnięciu krwi, łatwo krwawisz, leczysz się na nowotwór, masz osteoporozę, świeżą operację albo jesteś w ciąży lub połogu?',
    head: 'Leki i zdrowie', any: ['leki przeciw krzepnięciu krwi albo łatwo krwawisz', 'leczenie nowotworu', 'osteoporoza lub świeża operacja', 'ciąża lub połóg'],
    title: 'Najpierw zapytaj lekarza',
    what: 'To zwykle nie zamyka drogi do masażu, ale wymaga zgody lekarza. Zadzwoń w tym tygodniu i zapytaj, co wolno. Po zgodzie tylko lekki dotyk całą dłonią: bez kciuków, łokci, wałka i pistoletu. W ciąży i połogu zostaw nogi i brzuch, bo zakrzep w nodze bywa wtedy niezauważony. W ciąży i do 6 tygodni po porodzie nowy silny ból głowy, zaburzenia widzenia, nagły obrzęk lub duszność to powód, by jechać na SOR od razu.',
  },
];
