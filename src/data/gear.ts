import type { Gear, GearUse } from '../types';

/** Przypomnienie przy wszystkim, co trafia na nogi. */
const LYDKA = 'Jedna łydka spuchnięta, ciepła, czerwona albo boląca bez jasnej przyczyny: niczego na nią nie kładź, lekarz jeszcze dziś, a przy duszności lub bólu w klatce 112.';
const KREW = 'Leki przeciwkrzepliwe, skaza krwotoczna, łatwe siniaki: najpierw zgoda lekarza.';

/** Kolejność: od najbardziej do najmniej wartego kupienia. Źródła: docs/research/11-sprzet.md. */
export const GEAR: Gear[] = [
  {
    id: 'walek', name: 'Wałek i kij do rolowania', aka: 'roller, foam roller, stick',
    short: 'Rolujesz mięsień własnym ciężarem albo kijem trzymanym w rękach. Najlepiej zbadany sprzęt na nogi po treningu.',
    verdict: 'kup', why: 'Kosztuje mało, działa bez drugiej osoby i ma najwięcej badań. Ulga jest niewielka i krótka, ale widać ją w większości badań.',
    good: ['Uda i łydki po bieganiu i rowerze.', 'Bok pleców pod pachą po pływaniu.', 'Sztywność przed ruchem: na chwilę zwiększa zakres.'],
    steps: [
      'Ułóż mięsień na wałku i podeprzyj się rękami oraz drugą nogą, tak żeby spokojnie oddychać.',
      'Tocz się wolno wzdłuż mięśnia, krótkimi odcinkami, od jednego końca do drugiego.',
      'Na tkliwym miejscu zatrzymaj się na kilka oddechów, aż ból osłabnie.',
      'Kijem pracuj na nodze ustawionej luźno: obie ręce na uchwytach, długie ruchy po samym mięśniu.',
      'Na koniec wykonaj ruch, który przeszkadzał, i porównaj.',
    ],
    dose: 'Około 90 sekund na mięsień, ból najwyżej 4–5/10. Trwalsza gibkość wymaga regularnej pracy przez ponad 4 tygodnie.',
    done: 'To samo miejsce boli mniej przy tym samym nacisku, a przysiad lub skłon idzie swobodniej.',
    stop: [LYDKA, 'Dół pod kolanem, pachwina, głowa strzałki, kości, lędźwie i szyja: tych miejsc nie roluj.', 'Świeży uraz, złamanie, otwarta rana, stan zapalny: poczekaj i pokaż to lekarzowi.', 'Mrowienie albo ból samej kości: przerwij.'],
    buy: ['Gładki, średnio twardy, 33–45 cm. Kolce i wypustki nie są potrzebne.', 'Kij wybierz zamiast wałka, jeśli trudno Ci podpierać się na rękach albo zabierasz sprzęt na wyjazd.', 'Za wibracje nie dopłacaj: zakres ruchu poprawia się podobnie bez nich.'],
    price: 'Wałek około 29–35 zł, kij około 15–60 zł (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'A', evNote: 'W 7 z 8 badań co najmniej 90 sekund na mięsień zmniejszało bolesność na krótko, a po wysiłku ból spadał średnio o około 6%. Są też wyniki przeciwne: w badaniu 60 osób ani wałek, ani pistolet nie zmniejszyły bólu bardziej niż odpoczynek.',
  },
  {
    id: 'pilka', name: 'Piłka do masażu', aka: 'piłka tenisowa, lacrosse, podwójna „orzeszek”',
    short: 'Mały, punktowy nacisk tam, gdzie wałek nie sięga: łopatka, pośladek, stopa.',
    verdict: 'kup', why: 'Za kilkanaście złotych robisz na sobie to samo, co kciuk drugiej osoby. Zacznij od tenisowej, twarda jest na później.',
    good: ['Między łopatką a kręgosłupem i tył barku po pływaniu.', 'Górna, zewnętrzna część pośladka po rowerze i bieganiu.', 'Podeszwa stopy i przedramię.'],
    steps: [
      'Włóż piłkę między mięsień a ścianę. Na podłodze nacisk jest dużo większy i trudniej go zmniejszyć.',
      'Odległością stóp od ściany ustaw ból na 3–5/10.',
      'Przetaczaj się powoli, aż znajdziesz miejsce, które boli znajomo.',
      'Zostań na nim bez ruchu i oddychaj, aż ból osłabnie. Potem zrób kilka wolnych przetoczeń.',
      'Pod stopą pracuj na siedząco, dopiero później na stojąco.',
    ],
    dose: '30–60 sekund na punkt, 1–3 punkty, raz dziennie.',
    done: 'Ból w tym miejscu słabnie, choć opierasz się tak samo.',
    stop: ['Mrowienie, prąd lub drętwienie: od razu zejdź. Opisano uszkodzenie nerwu kulszowego po masowaniu pośladka piłką, więc nie kładź się na niej całym ciężarem.', 'Kręgosłup, żebra po urazie, brzuch, szyja z przodu i z boku, pacha, pachwina, dół pod kolanem.', 'Bolesny punkt pod piętą lub pojedynczy bolesny punkt na kości stopy.'],
    buy: ['Na początek zwykła piłka tenisowa.', 'Twarda piłka lacrosse, około 6 cm, dopiero gdy tenisowa jest za miękka.', 'Podwójna piłka omija kręgosłup. Zastąpią ją dwie tenisowe sklejone taśmą.'],
    price: 'Około 13–25 zł za sztukę (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'B', evNote: 'W badaniu 40 osób pięć dni domowego uciskania punktów i rozciągania zmniejszyło ból karku i góry pleców. Badań samej piłki na pośladek czy bark nie znaleziono, a pilotaże dotyczą po kilkanaście osób.',
  },
  {
    id: 'olejek', name: 'Oliwka lub balsam do masażu', aka: 'olejek, emulsja, krem',
    short: 'Pozwala dłoni sunąć zamiast szarpać skórę i włosy.',
    verdict: 'kup', why: 'Bez poślizgu nie zrobisz długich ruchów, z których składa się masaż po treningu. Sam olejek niczego nie leczy.',
    good: ['Długie ruchy po łydkach, udach i plecach.', 'Przesuwanie baniek po skórze.', 'Początek i koniec każdej sesji.'],
    steps: [
      'Zrób próbę na małym kawałku skóry i zapytaj o alergie, zwłaszcza na orzechy.',
      'Wylej trochę na swoją dłoń, rozgrzej między rękami i dopiero wtedy dotknij.',
      'Zacznij od małej ilości. Jeśli ręka ucieka z mięśnia, jest jej za dużo, więc zetrzyj ręcznikiem.',
      'Punkty uciskaj na sucho, a olejek zostaw na ruchy wzdłuż mięśnia.',
    ],
    dose: 'Tyle, żeby dłoń sunęła, ale czuła mięsień pod skórą.',
    done: 'Skóra się nie marszczy przed dłonią i nie piecze.',
    stop: ['Wysypka, pieczenie, swędzenie: zmyj wodą z mydłem i zmień produkt.', 'Uszkodzona lub zakażona skóra.', 'Olejek orzechowy lub migdałowy przy alergii na orzechy.', 'Po masażu stóp wytrzyj podeszwy, żeby nikt się nie poślizgnął.'],
    buy: ['Bezzapachowy, z krótkim składem. Olejki eteryczne niczego tu nie poprawiają, a mogą uczulać.', 'Oliwka daje najwięcej poślizgu i jest dobra na plecy oraz całe nogi.', 'Balsam lub krem trzyma trochę mocniej i jest lepszy do wolnej, głębszej pracy oraz przy owłosionej skórze.'],
    price: 'Około 25 zł za 500 ml oliwki zapachowej, około 65 zł za litr bezzapachowej (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'C', evNote: 'To praktyka masażystów. Nie znaleziono badań porównujących olejek, balsam i krem pod względem ulgi.',
  },
  {
    id: 'klin', name: 'Wałek do podłożenia, klin, mata lub stół', aka: 'półwałek, poduszka, kształtka',
    short: 'Podpiera kostki, kolana albo brzuch, żeby mięsień mógł odpuścić, zanim go dotkniesz.',
    verdict: 'kup', why: 'Mięsień, który sam trzyma nogę, nie rozluźni się pod Twoją dłonią. To tani sposób na wygodę osoby i na Twoje plecy.',
    good: ['Pod kostki na brzuchu: łydki, tył uda, plecy.', 'Pod kolana na plecach: uda, brzuch, lędźwie.', 'Między kolana na boku: pośladek i bok biodra.'],
    steps: [
      'Na brzuchu podłóż wałek pod kostki, tak żeby palce stóp nie wbijały się w podłoże.',
      'Na plecach podłóż go pod kolana.',
      'Na boku włóż poduszkę między kolana i małą pod głowę.',
      'Przy bólu lędźwi na brzuchu spróbuj płaskiej poduszki pod brzuchem i zapytaj, czy jest lżej.',
      'Pracuj na macie albo stole. Materac się ugina i zabiera nacisk.',
    ],
    dose: 'Przez całą sesję.',
    done: 'Noga lub ręka leży ciężko, a osoba nie pomaga i nie poprawia się co chwilę.',
    stop: ['Drętwienie albo ból w ułożeniu: zmień je od razu.', 'W zaawansowanej ciąży osoba leży na boku, nie na brzuchu ani na płasko.'],
    buy: ['Półwałek około 60 × 15 × 10 cm, z pokryciem, które da się przetrzeć.', 'Na próbę wystarczy ciasno zwinięty koc lub ręcznik.', 'Stół składany kup dopiero, gdy masujecie się regularnie. Liczy się regulacja wysokości i stabilność.'],
    price: 'Półwałek około 40–50 zł, prosty stół składany około 270–590 zł (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'C', evNote: 'Ułożenia pochodzą z praktyki i nauczania zawodu. Badań, które sprawdzałyby samo podparcie, nie znaleziono.',
  },
  {
    id: 'cieplo', name: 'Ciepły okład', aka: 'kompres żelowy, termofor, pas rozgrzewający',
    short: 'Kwadrans ciepła przed pracą rękami albo zamiast niej.',
    verdict: 'kup', why: 'Tanie, przyjemne i w badaniach na zakwasy wypadło najlepiej w pierwszych dwóch dobach. Jeden kompres żelowy działa na ciepło i na zimno.',
    good: ['Zakwasy w pierwszych 48 godzinach.', 'Ból krzyża, który trwa krócej niż trzy miesiące.', 'Sztywny kark i plecy przed masażem.'],
    steps: [
      'Podgrzej kompres według ulotki i sprawdź go na wewnętrznej stronie swojego przedramienia.',
      'Zawiń go w cienki ręcznik. Nigdy prosto na skórę.',
      'Połóż na mięsień, a nie pod osobę leżącą na nim całym ciężarem.',
      'Po kilku minutach zajrzyj pod spód. Skóra może być różowa, nie czerwona w plamy.',
    ],
    dose: 'W praktyce 10–20 minut. Badania nie dają jednej najlepszej liczby.',
    done: 'Mięsień jest ciepły i mniej sztywny, a pierwszy ruch łatwiejszy.',
    stop: ['Świeży uraz, stłuczenie, naderwanie lub skręcenie: przez pierwsze 2–3 doby bez ciepła.', 'Gorące, spuchnięte miejsce, stan zapalny, gorączka, rana.', LYDKA, 'Słabsze czucie, na przykład przy cukrzycy. Nie zasypiaj z okładem: niska temperatura działająca długo też parzy.'],
    buy: ['Kompres żelowy ciepło–zimno, około 10 × 26 cm lub większy, z pokrowcem.', 'Jeśli termofor, to nowy, z pokrowcem. Nie zalewaj go wrzątkiem i wymień, gdy guma parcieje.'],
    price: 'Kompres około 17–39 zł, termofor około 15–31 zł (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'B', evNote: 'W porównaniu różnych metod ciepła i zimna gorący okład był najlepszy na zakwasy do 48 godzin, ale badania były słabej jakości. Przy świeżym bólu krzyża pas rozgrzewający daje małą, krótką ulgę.',
  },
  {
    id: 'pistolet', name: 'Pistolet do masażu', aka: 'masażer perkusyjny, massage gun',
    short: 'Głowica szybko uderza w mięsień. Na krótko poprawia gibkość, na zakwasy pomaga słabo.',
    verdict: 'opcja', why: 'Masz go, to używaj na nogi i pośladki. Nie masz, zacznij od wałka: w badaniu 60 osób pistolet nie zmniejszył bólu bardziej niż wałek, a kosztuje kilka razy więcej.',
    good: ['Uda, łydki i pośladki, gdy ruch jest sztywny.', 'Krótka ulga w zakwasach od następnego dnia.', 'Gdy bolą Cię dłonie, a mięsień jest duży.'],
    steps: [
      'Sprawdź, co masz. Głowica pistoletu wysuwa się i chowa jak młotek. Jeśli tylko drży albo kręci się w miejscu, to masażer wibracyjny: czytaj jego opis.',
      'Załóż miękką kulę, włącz najniższy bieg i zacznij na swoim udzie, potem na drugiej osobie.',
      'Połóż głowicę na środku mięśnia i pozwól jej leżeć własnym ciężarem. Nie dociskaj.',
      'Jedź wzdłuż mięśnia bardzo wolno, kilka centymetrów na jeden oddech.',
      'Na tkliwym miejscu zostań 5–10 sekund i jedź dalej. Nie wierć w jednym punkcie.',
      'Druga dłoń leży obok i czuwa, czy głowica nie zbliża się do kości.',
    ],
    dose: '1–2 minuty na mięsień, najwyżej 3. Nie zaraz po wyczerpującym treningu, lepiej następnego dnia. Nie tuż przed sprintem ani ciężką siłownią.',
    settings: 'Miękka kula, niski lub średni bieg. W badaniach używano od 35 do 53 uderzeń na sekundę, a między 35 a 45 różnicy prawie nie było, więc szybciej nie znaczy lepiej. Twardy „pocisk” zostaw w pudełku.',
    done: 'Mięsień jest ciepły, a ruch w stawie idzie trochę dalej niż przed.',
    stop: [
      'Szyja, kark, głowa i twarz: nigdy. Opisano rozwarstwienie tętnicy kręgowej i udar po używaniu na szyi oraz uszkodzenia siatkówki po używaniu przy oczach.',
      'Klatka piersiowa, brzuch, boki lędźwi, pachwina, pacha, dół pod kolanem, kręgosłup, kości i stawy. Opisano krwawienie w klatce piersiowej i krwiak brzucha.',
      `${KREW} Rozrusznik serca, kardiowerter, zakrzepica: nie używaj.`,
      LYDKA,
      'Bardzo wyczerpany mięsień po długim wysiłku. Opisano rozpad mięśni u kobiety z nieleczoną niedokrwistością, której po jeździe na rowerze masowano uda pistoletem. Ciemny mocz, duży obrzęk albo osłabienie: lekarz jeszcze dziś.',
    ],
    buy: ['Jeśli masz działający, nie wymieniaj go na droższy.', 'Skok głowicy 10–12 mm wystarczy. Modele 16 mm biją mocniej, a mocniej nie znaczy lepiej.', 'Szukaj miękkiej głowicy, naprawdę niskiego najniższego biegu, małej wagi i hałasu poniżej około 55 dB.', 'Siły zatrzymania (stall force) nie porównuj: producenci podają ją bez wspólnej normy, a do delikatnej pracy duża nie jest potrzebna.'],
    price: 'Około 100–500 zł, markowe do około 1700 zł (rankingi i oferty z wyszukiwarki, grudzień 2026).',
    ev: 'A', evNote: 'Najpewniejszy jest krótki wzrost zakresu ruchu. Podsumowanie badań z 2026 roku nie znalazło wyraźnej ulgi w zakwasach, a w jednym badaniu 5 minut zaraz po ciężkim wysiłku lekko zwiększyło bolesność łydki.',
  },
  {
    id: 'hak', name: 'Hak do punktów na plecach', aka: 'laska do masażu, thera cane',
    short: 'Wygięty kij, którym sięgasz na własne plecy i dociskasz punkt ręką z przodu.',
    verdict: 'opcja', why: 'Przydaje się, gdy pracujesz bez drugiej osoby. We dwoje niewiele zmienia, a na plecach zwykle wystarczy piłka przy ścianie.',
    good: ['Górny kaptur i róg łopatki.', 'Miejsce między łopatką a kręgosłupem.', 'Dni, kiedy nikt nie może Cię pomasować.'],
    steps: [
      'Przełóż hak przez bark, tak żeby końcówka oparła się na mięśniu.',
      'Ciągnij powoli obiema rękami i zatrzymaj się na bólu 3–5/10.',
      'Trzymaj spokojnie, aż ból osłabnie. Potem kilka razy powoli poruszaj barkiem.',
      'Puszczaj wolno i przejdź do następnego punktu.',
    ],
    dose: '30–60 sekund na punkt, najwyżej 3 punkty.',
    done: 'Punkt boli mniej, a skręt głowy lub uniesienie ręki idzie łatwiej.',
    stop: ['Szyja, dołek nad obojczykiem, kręgosłup, brzuch, pacha i pachwina. Długa dźwignia łatwo daje za duży nacisk.', 'Mrowienie w ręce, prąd albo ból kości: puść.', KREW],
    buy: ['Sztywny, z okrągłymi, gładkimi końcówkami i dwoma uchwytami.', 'Ostre lub wąskie końcówki omijaj.'],
    price: 'Około 65 zł, znaleziono tylko jedną aktualną ofertę (grudzień 2026).',
    ev: 'B', evNote: 'W badaniu 40 osób samodzielny ucisk punktów z rozciąganiem przez 5 dni zmniejszył ból karku i góry pleców. Nie wiadomo, ile dał sam przyrząd, bo badano cały program.',
  },
  {
    id: 'tasma', name: 'Taśma na skórę', aka: 'sztywny plaster sportowy, kinesiotaping',
    short: 'Sztywna taśma podpiera łuk stopy albo rzepkę. Kolorowa, elastyczna w badaniach zwykle nie była lepsza od udawanej.',
    verdict: 'opcja', why: 'Kup sztywną, jeśli boli pięta albo przód kolana. Kolorowej na zakwasy nie warto, bo różnica jest mała.',
    good: ['Ból pięty przy pierwszych krokach: taśmowanie łuku stopy (Low-Dye).', 'Ból z przodu kolana: sztywna taśma ustawiająca rzepkę, razem z ćwiczeniami.'],
    steps: [
      'Pierwszy raz niech pokaże to fizjoterapeuta. Ułożenie ma znaczenie, sam kolor nie.',
      'Umyj i osusz skórę, bez olejku. Zrób próbę małym kawałkiem.',
      'Połóż miękki podkład, potem sztywną taśmę bez marszczenia skóry.',
      'Od razu sprawdź ruch, który bolał. Bez różnicy zdejmij taśmę, bo nie pomoże.',
      'Zdejmuj powoli, przytrzymując skórę, najlepiej pod prysznicem.',
    ],
    dose: 'Na czas chodzenia lub treningu, zwykle do 1–2 dni.',
    done: 'Ruch, który bolał, boli mniej zaraz po naklejeniu.',
    stop: ['Swędzenie, pęcherze, pieczenie: zdejmij od razu.', 'Palce sinieją, drętwieją lub są zimne: taśma jest za ciasna.', 'Uszkodzona skóra i uczulenie na plaster.'],
    buy: ['Sztywna taśma bawełniana około 3,8 cm i miękki podkład.', 'Elastyczną 5 cm × 5 m wybierz najtańszą, jeśli po prostu ją lubisz.'],
    price: 'Elastyczna około 10–30 zł za rolkę (grudzień 2026). Dla sztywnej nie znaleziono wiarygodnego przedziału.',
    ev: 'A', evNote: 'Sztywna taśma pod stopą zmniejszyła ból pierwszych kroków o 12 mm na 100 bardziej niż zabieg udawany. Przy rzepce ulga bywa natychmiastowa, ale przegląd Cochrane uznał te dowody za zbyt słabe. Kolorowa na zakwasy dawała mniej niż 1 punkt na 10 po 2–3 dobach.',
  },
  {
    id: 'kompresja', name: 'Ucisk: skarpety, nogawki, buty, guma', aka: 'kompresja, presoterapia, FlossBand',
    short: 'Skarpety bywają przyjemne po długim biegu, ale pewnej ulgi w zakwasach nie potwierdzono. Buty pneumatyczne i guma nie są warte ceny.',
    verdict: 'opcja', why: 'Jeśli coś, to skarpety. Buty dają mało za setki albo tysiące złotych, a guma FlossBand w badaniach nie zmniejszała bólu.',
    good: ['Skarpety na łydki po maratonie lub długim wybieganiu, jeśli lubisz ucisk.'],
    steps: [
      'Załóż skarpety po treningu, równo, bez fałd pod kolanem.',
      'Noś je, dopóki jest wygodnie, i zdejmij na noc.',
      'Porównaj dwa podobne treningi, raz ze skarpetami, raz bez. Bez różnicy szkoda pieniędzy.',
    ],
    dose: 'W praktyce kilka godzin po długim wysiłku. Buty w badaniach: 20–30 minut przy około 80 mmHg.',
    done: 'W skarpetach jest wygodniej, a następnego dnia nogi bolą mniej niż bez nich. Na wynik sportowy nie licz.',
    stop: [LYDKA, 'Drętwienie, sine lub zimne palce: zdejmij od razu.', 'Choroba tętnic nóg, cukrzyca z gorszym czuciem, rany: tylko po rozmowie z lekarzem.', 'Gumy nie owijaj na szyi ani tułowiu. Na nodze zdejmij ją przy pierwszym drętwieniu.'],
    buy: ['Skarpety dobierz do obwodu łydki, a nie tylko do rozmiaru buta.', 'Buty pneumatyczne najpierw wypróbuj w gabinecie lub klubie.', 'Gumy FlossBand nie kupuj z myślą o bólu.'],
    price: 'Skarpety około 70–280 zł, guma około 33 zł, buty od około 430 do ponad 4000 zł (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'B', evNote: 'U 24 maratończyków legginsy uciskowe noszone przez trzy doby zmniejszyły bolesność po dobie bardziej niż zabieg udawany, ale siła i badania krwi się nie różniły. Nowszy przegląd 9 badań (158 osób) nie potwierdził pewnej ulgi. Buty: efekt na bolesność od znikomego do umiarkowanego (17 badań). Guma: znikomy wzrost zakresu ruchu, bez wpływu na ból (20 badań).',
  },
  {
    id: 'orbita', name: 'Masażer wibracyjny lub orbitalny', aka: 'domowy masażer ręczny, starszy „masażer”',
    short: 'Duża głowica drży albo kręci się w miejscu. Łagodniejszy od pistoletu.',
    verdict: 'opcja', why: 'Masz w domu, to używaj, bo jest przyjemny i łagodny. Specjalnie nie kupuj.',
    good: ['Rozgrzanie dużych mięśni przed pracą rękami.', 'Obolałe uda, łydki i pośladki w dniach po treningu.', 'Osoby, dla których pistolet jest za mocny.'],
    steps: [
      'Połóż głowicę płasko na mięśniu, przez koszulkę lub cienki ręcznik.',
      'Zacznij od najsłabszego trybu i prowadź ją powoli, bez dociskania.',
      'Na jednym miejscu nie stój dłużej niż kilkanaście sekund.',
      'Jeśli ma podgrzewanie, sprawdzaj skórę co minutę.',
    ],
    dose: '2–3 minuty na okolicę, do 10–15 minut łącznie. To praktyka, dawki nie zbadano.',
    done: 'Skóra jest ciepła, a mięsień miększy w dotyku. Lekkie mrowienie skóry od drgań mija w kilka minut.',
    stop: ['Szyja, głowa, brzuch, kręgosłup, kości, pachwina i dół pod kolanem: tak samo jak przy pistolecie.', LYDKA, `${KREW} Przy rozruszniku serca najpierw zapytaj lekarza.`, 'Uszkodzona skóra, świeży uraz, słabe czucie.'],
    buy: ['Jeśli kupujesz pierwszy sprzęt, wybierz wałek i piłkę.', 'W tym, co masz, sprawdź całą obudowę i kabel oraz to, czy głowica jest gładka.'],
    price: 'Około 60–175 zł (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'B', evNote: 'W podsumowaniu 10 badań (258 osób) wibracja zmniejszała zakwasy po 24, 48 i 72 godzinach. Były tam jednak różne urządzenia, także platformy, więc o masażerze ręcznym wiadomo mało.',
  },
  {
    id: 'tens', name: 'TENS', aka: 'elektrostymulator przeciwbólowy',
    short: 'Słaby prąd przez plastry na skórze. Przygłusza ból, dopóki działa.',
    verdict: 'opcja', why: 'Może doraźnie przygłuszyć ból, który nie pozwala się ruszyć. Na zwykłe zakwasy wyniki są sprzeczne, więc po treningu go nie potrzebujesz.',
    good: ['Doraźna ulga w przewlekłym bólu, na przykład krzyża, żeby łatwiej było wstać i się poruszać.'],
    steps: [
      'Przyklej elektrody na czystą, suchą, zdrową skórę po obu stronach bolącego miejsca, z odstępem.',
      'Zwiększaj powoli, aż poczujesz wyraźne, przyjemne mrowienie. Bez bólu i bez skurczu mięśnia.',
      'Gdy mrowienie słabnie, dodaj odrobinę.',
      'Wyłącz urządzenie, zanim odkleisz elektrody.',
    ],
    dose: 'Zwykle 20–45 minut. Źródła podają różne czasy, trzymaj się instrukcji swojego modelu.',
    done: 'Ból jest mniejszy w trakcie i krótko po. To przygłuszenie, nie naprawa.',
    stop: ['Rozrusznik serca, kardiowerter, padaczka, ciąża: nie używaj bez zgody lekarza.', 'Szyja, usta, okolica oczu, klatka piersiowa, skóra uszkodzona lub bez czucia.', 'W kąpieli, podczas jazdy, pracy z maszynami i snu.', 'Nowy, silny ból bez rozpoznania: najpierw lekarz.'],
    buy: ['Wystarczy proste urządzenie z trybem TENS i regulacją siły. Tryb EMS napina mięśnie i nie służy do ulgi.', 'Sprawdź cenę zapasowych elektrod, bo się zużywają.'],
    price: 'Około 50–270 zł (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'A', evNote: 'W 91 badaniach ból podczas TENS i zaraz po był wyraźnie mniejszy niż przy urządzeniu udawanym. W zakwasach wyniki są sprzeczne. Część zaleceń odradza TENS przy świeżym bólu krzyża, więc traktuj go jako dodatek.',
  },
  {
    id: 'zimno', name: 'Zimny okład', aka: 'kompres z lodówki, lód',
    short: 'Znieczula na chwilę świeżo obolałe miejsce. Nie przyspiesza gojenia.',
    verdict: 'opcja', why: 'Nie kupuj osobno, bo ten sam kompres żelowy działa na ciepło i na zimno. Po treningu wybierz to, co jest przyjemniejsze.',
    good: ['Ból zaraz po bardzo ciężkim wysiłku.', 'Świeże stłuczenie lub skręcenie, żeby mniej bolało.'],
    steps: ['Wyjmij kompres z lodówki lub zamrażarki i zawiń go w ręcznik.', 'Połóż na obolałe miejsce i sprawdzaj skórę co kilka minut.', 'Zdejmij, gdy skóra zdrętwieje.'],
    dose: 'W praktyce 10–15 minut, potem przerwa.',
    done: 'Miejsce boli mniej. Efekt mija szybko.',
    stop: ['Lód prosto na skórę: ryzyko odmrożenia.', 'Zaburzenia krążenia, choroba Raynauda, uczulenie na zimno, słabe czucie.', 'Tuż przed treningiem: znieczulony mięsień gorzej ostrzega.'],
    buy: ['Jeden kompres żelowy ciepło–zimno. Mrożony groszek w ręczniku też działa.'],
    ev: 'A', evNote: 'Zimno przyłożone do godziny po wysiłku zmniejszało zakwasy przez pierwszą dobę, później już nie. Różnicy między ciepłem a zimnem nie wykazano. Nie ma dobrych dowodów, że lód przyspiesza gojenie.',
  },
  {
    id: 'banki', name: 'Bańki bezogniowe', aka: 'bańki chińskie, próżniowe, silikonowe',
    short: 'Podciśnienie unosi skórę i ciągnie zamiast naciskać. Przyjemne, ale przewagi nad bańkami udawanymi nie potwierdzono.',
    verdict: 'opcja', why: 'Tani dodatek, jeśli lubicie to uczucie. Nie kupuj ich na regenerację: u 81 biegaczy amatorów bańki po biegu nic nie zmieniły.',
    good: ['Plecy, gdy ktoś nie lubi mocnego nacisku.', 'Kaptur, uda i pośladki dla krótkiego rozluźnienia.'],
    steps: [
      'Obejrzyj skórę: zdrowa, bez ran, znamion, żylaków i oparzenia słonecznego.',
      'Bańka stojąca: przyłóż do mięsistego miejsca i zassij lekko. Ma ciągnąć, nie boleć.',
      'Bańka ruchoma: najpierw olejek, bardzo słabe ssanie i wolne ruchy wzdłuż mięśnia. Jeśli bańka szarpie, wpuść trochę powietrza.',
      'Zostań przy osobie i pytaj co minutę.',
      'Zdejmuj, naciskając skórę przy brzegu lub otwierając zaworek. Nigdy nie odrywaj.',
      'Umyj bańki ciepłą wodą z mydłem, zdezynfekuj i wysusz. Bańkę, na której była krew, wyrzuć.',
    ],
    dose: 'Do 5 minut, najwyżej 10. Dłużej rośnie ryzyko pęcherzy. Ta sama skóra dopiero, gdy ślady znikną.',
    settings: 'Bańki z pompką: jedno, dwa lekkie pociągnięcia na początek. Silikonowe: ściśnij do połowy, nie do końca.',
    done: 'Skóra jest ciepła i różowa, a osoba mówi, że jest luźniej. Kolor śladu o niczym nie świadczy.',
    stop: [
      'Szyja z przodu i z boku, twarz, głowa, brzuch, kręgosłup, kości, pachwina, pacha, dół pod kolanem.',
      `${KREW} Żylaki, zakrzepica, choroby skóry, ciąża: bez baniek.`,
      'Ból, pęcherz, zawroty głowy, zimny pot: zdejmij wszystkie i niech osoba leży.',
      'Bańki z ogniem: nie w domu, bo oparzenia to jedno z najczęściej zgłaszanych powikłań. Bańki mokre, z nacinaniem skóry: nigdy. Opisano ciężkie zakażenia, w tym śmiertelne.',
    ],
    buy: ['Na próbę 4–5 silikonowych w różnych rozmiarach: nie mają części do zepsucia i dobrze się suwają.', 'Z pompką i zaworkiem wygodniej ustawić słabe ssanie i zostawić w miejscu.', 'Brzeg musi być gładki i gruby. Jeden zestaw na jedną osobę, chyba że porządnie dezynfekujesz.'],
    price: 'Silikonowe 4–5 sztuk około 26–50 zł, 12 sztuk z pompką około 30–50 zł (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'B', evNote: 'W badaniu 90 osób z bólem krzyża bańki nie były lepsze od udawanych, w mniejszym (37 osób) były. Gdy partner robił masaż bańką w domu dwa razy w tygodniu, ból szyi spadł po 12 tygodniach tyle samo, co po ćwiczeniach relaksacyjnych. Ślady znikają zwykle w ciągu kilku dni do 2 tygodni.',
  },
  {
    id: 'mata', name: 'Mata z kolcami', aka: 'mata do akupresury',
    short: 'Leżysz na plastikowych kolcach. Najpierw kłuje, potem robi się ciepło.',
    verdict: 'opcja', why: 'Na przewlekły ból pleców lub karku możesz spróbować. Po treningu nikt tego porządnie nie sprawdził, więc kup ją tylko, jeśli lubisz takie leżenie.',
    good: ['Wieczorne wyciszenie.', 'Przewlekły ból krzyża lub karku, jako dodatek do ruchu.'],
    steps: [
      'Połóż matę na łóżku lub kocu, nie na twardej podłodze.',
      'Pierwszy raz połóż się w cienkiej koszulce, powoli, z ugiętymi kolanami.',
      'Oddychaj spokojnie. Kłucie powinno zelżeć po kilku minutach.',
      'Wstawaj przez bok, nie szorując plecami po kolcach.',
    ],
    dose: 'Zacznij od 5–10 minut. W badaniach najczęściej 15–30 minut dziennie.',
    done: 'Kłucie przechodzi w ciepło, a oddech zwalnia.',
    stop: ['Uszkodzona skóra, choroby skóry, słabsze czucie, cukrzyca z powikłaniami.', KREW, 'Ciąża: producenci odradzają.', 'Nie stawaj na macie całym ciężarem i nie kładź na niej szyi z przodu.'],
    buy: ['Tańsza wystarczy. Gęstsze kolce są łagodniejsze.', 'Pokrowiec, który da się zdjąć i wyprać.'],
    price: 'Około 50–160 zł (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'B', evNote: 'W dwóch małych badaniach ból karku i krzyża spadł po 14 dniach o około 2 punkty na 10 więcej niż u osób czekających na leczenie. Nie było maty udawanej, więc część efektu to oczekiwanie. U zdrowych studentów mata nie była lepsza od innej formy relaksu.',
  },
  {
    id: 'noze', name: 'Noże do masażu i gua sha', aka: 'IASTM, płytki, skrobaki',
    short: 'Gładka stalowa krawędź sunie po natłuszczonej skórze. Robi to, co Twoje ręce, tylko łatwiej o siniaki.',
    verdict: 'odpusc', why: 'Nie znaleziono pewnej przewagi nad rękami, a porządna stal kosztuje kilkaset złotych. Jeśli bolą Cię kciuki, użyj przedramienia albo luźnej pięści, są za darmo.',
    good: ['Duże mięśnie nóg, jeśli narzędzie już leży w domu.', 'Osoby, które po prostu lubią takie uczucie.'],
    steps: [
      'Przejedź palcem po całej krawędzi. Ostre miejsce, zadzior lub rysa: nie używaj.',
      'Nałóż dużo oliwki. Połóż narzędzie prawie płasko, mocno pochylone w stronę ruchu, nigdy na sztorc.',
      'Zacznij bardzo lekko, długimi ruchami wzdłuż mięśnia, w stronę serca.',
      'Na tkliwym miejscu zrób kilka krótszych ruchów i jedź dalej. Nie skrob w jednym punkcie.',
      'Umyj narzędzie wodą z mydłem i zdezynfekuj przed następną osobą.',
    ],
    dose: 'Najwyżej 1–2 minuty na jeden mięsień, ból do 3–4/10. Następny raz, gdy skóra wygląda normalnie.',
    settings: 'Nie ma ustalonego kąta, siły ani liczby ruchów: eksperci przyznają, że nie ma w tej sprawie zgody.',
    done: 'Skóra jest różowa i ciepła, a miejsce mniej tkliwe. Różowy kolor to koniec pracy, kropki i pręgi to już za dużo.',
    stop: [
      'Szyja, twarz, brzuch, pacha, pachwina, zgięcie łokcia, dół pod kolanem i wszystkie miejsca, gdzie kość jest tuż pod skórą.',
      `Otwarte rany, otarcia, złamania, żylaki, zakrzepica. ${KREW}`,
      'Przedramię tuż poniżej łokcia: opisano niedowład nerwu po długim rozcieraniu tej okolicy.',
      'Ostry ból, pręgi, krew: przerwij.',
    ],
    buy: ['Najlepiej nic.', 'Jeśli chcesz spróbować, jedna gładka płytka z zaokrągloną krawędzią, bez zestawu.', 'Omijaj ostre krawędzie, malowane powierzchnie i tanie odlewy z zadziorami.'],
    price: 'Jedno lub dwa stalowe narzędzia około 190–430 zł, zestawy drożej (oferty z wyszukiwarki, grudzień 2026).',
    ev: 'D', evNote: 'Litera dotyczy pytania, czy narzędzie daje więcej niż ręce. Podsumowanie 46 badań nie znalazło odczuwalnego zysku, nowsze (11 badań) znalazło umiarkowany spadek bólu po dołożeniu narzędzia do innej terapii. Przy bólu szyi nie różniło się od zwykłej fizjoterapii.',
  },
];

const u = (gear: GearUse['gear'], sec: number, how: string): GearUse => ({ gear, how, sec });

/** id mięśnia -> sprzęt, który się do niego nadaje, w kolejności od najlepszego. */
export const GEAR_FOR: Record<string, GearUse[]> = {
  // Łydka i goleń
  gastrocnemius: [
    u('walek', 90, 'Usiądź na podłodze, łydka na wałku, ręce za sobą. Tocz się wolno od połowy łydki do szerokości dłoni pod kolanem. Obróć stopę do środka i na zewnątrz, żeby objąć obie głowy mięśnia. Dołu pod kolanem nie dotykaj.'),
    u('pistolet', 90, 'Osoba na brzuchu, wałek pod kostkami. Miękka kula, najniższy bieg. Prowadź ją wolno po wewnętrznej, potem po zewnętrznej wypukłości łydki, w górę i w dół. Skończ szerokość dłoni pod kolanem i nie wchodź na ścięgno Achillesa.'),
    u('olejek', 120, 'Trochę oliwki i długie ruchy całą dłonią od ścięgna w górę, do szerokości dłoni pod kolanem. Wracaj bez nacisku.'),
    u('cieplo', 900, 'Ciepły kompres w ręczniku na grubej części łydki przez 15 minut. Tylko gdy obie łydki są obolałe po treningu i żadna nie jest spuchnięta.'),
    u('noze', 60, 'Jeśli już masz narzędzie: dużo oliwki, krawędź prawie płasko, lekkie długie ruchy w górę po samym mięśniu. Omiń żylaki, kość i Achillesa.'),
  ],
  soleus: [
    u('walek', 90, 'Dolna połowa łydki na wałku, kolano lekko zgięte. Zostań na tkliwym miejscu i 10 razy powoli zadrzyj palce stopy. Skończ tam, gdzie zaczyna się ścięgno.'),
    u('pistolet', 60, 'Osoba na brzuchu, kolano lekko zgięte na wałku. Miękka kula, najniższy bieg, po bokach dolnej części łydki, po 30 sekund na stronę. Nie dotykaj ścięgna Achillesa ani kostek.'),
  ],
  'tibialis-anterior': [
    u('walek', 60, 'Kijem: usiądź, stopa luźno na podłodze, ruchy w dół po mięśniu na zewnątrz od kości goleni. Wałkiem: uklęknij i przechyl się lekko na zewnątrz, żeby kość nie dotykała. Pistolet odłóż, bo kość jest tuż obok.'),
  ],
  'extensores-digitorum-pedis': [
    u('walek', 45, 'Lekko kijem, trzy palce na zewnątrz od krawędzi piszczeli, od połowy goleni w dół. Nie zbliżaj się do guzka strzałki pod kolanem.'),
  ],
  fibulares: [
    u('walek', 45, 'Kijem po boku goleni, lekko, od czterech palców pod guzkiem strzałki do dłoni nad kostką. Tuż pod guzkiem biegnie nerw, więc tam nie wchodź. Bez pistoletu i baniek.'),
  ],
  // Stopa
  'abductor-hallucis': [
    u('pilka', 45, 'Na siedząco oprzyj wewnętrzny brzeg łuku na piłce tenisowej i tocz ją od pięty do nasady palucha. Nie wchodź za kostkę.'),
  ],
  'flexor-digitorum-brevis': [
    u('pilka', 60, 'Na siedząco tocz piłkę środkiem podeszwy, od przodu pięty do nasady palców. Bolesny punkt pod piętą omijaj. Dopiero gdy to wygodne, stań i dołóż trochę ciężaru.'),
    u('tasma', 60, 'Przy bólu pięty rano: sztywna taśma podpierająca łuk (Low-Dye). Naucz się jej od fizjoterapeuty. Sprawdź kilka kroków, a jeśli nie ma różnicy, zdejmij.'),
  ],
  'quadratus-plantae': [
    u('pilka', 45, 'Na siedząco oprzyj stopę na piłce tuż przed piętą i trzymaj. Dociskaj ręką na kolanie, nie całym ciężarem.'),
    u('tasma', 60, 'Sztywna taśma pod łukiem stopy na dzień chodzenia, gdy boli pięta przy pierwszych krokach.'),
  ],
  // Udo
  'rectus-femoris': [
    u('walek', 90, 'Połóż się przodem uda na wałku, oparcie na przedramionach. Tocz się od dłoni pod kolcem biodrowym do trzech palców nad rzepką. Na tkliwym miejscu kilka razy zegnij kolano.'),
    u('pistolet', 90, 'Osoba na plecach, wałek pod kolanem. Miękka kula, środkiem przodu uda, wolno w dół i w górę. Skończ trzy palce nad rzepką. Nie skręcaj do wewnętrznej strony uda ani w pachwinę.'),
    u('cieplo', 900, 'Kompres w ręczniku na środku uda przez 15 minut, w pierwszych dwóch dobach zakwasów. Nie po uderzeniu w udo.'),
    u('noze', 60, 'Jeśli już masz narzędzie: oliwka, krawędź prawie płasko, lekkie długie ruchy od kolana w górę. Skończ dwie dłonie przed pachwiną.'),
  ],
  'vastus-lateralis': [
    u('walek', 90, 'Połóż się na boku, trochę przechylony do przodu, tak żeby pracował mięsień, a nie twardy pas z boku uda. Druga stopa stoi z przodu i odciąża. Skończ dłoń nad kolanem.'),
    u('pistolet', 90, 'Osoba na plecach. Miękka kula z boku uda, od połowy w górę i w dół, 1–2 minuty na niskim biegu. Omijaj kość z boku biodra i kość z boku kolana.'),
    u('banki', 300, 'Jedna lub dwie bańki na grubej części uda, lekkie ssanie, do 5 minut. Dla uczucia luzu, bo na ból po biegu w badaniu nie pomogły.'),
    u('noze', 60, 'Jeśli już masz narzędzie: oliwka i lekkie ruchy od kolana w górę po mięśniu, z przodu od twardego pasa.'),
  ],
  'vastus-medialis': [
    u('walek', 60, 'Kijem po „łzie” nad kolanem, od trzech palców nad rzepką w górę, lekko. Nie schodź w głąb wewnętrznej strony uda.'),
    u('pistolet', 45, 'Miękka kula, najniższy bieg, tylko na wypukłości mięśnia nad kolanem. Trzy palce od rzepki, bez przesuwania w stronę wnętrza uda, gdzie biegną duże naczynia.'),
    u('tasma', 60, 'Ból z przodu kolana: sztywna taśma ustawiająca rzepkę, pokazana przez fizjoterapeutę. Zostaw ją tylko, jeśli przysiad od razu boli mniej.'),
  ],
  adductores: [
    u('walek', 60, 'Połóż się na brzuchu, zegnij kolano w bok i połóż środek wewnętrznej strony uda na wałku. Małe ruchy, nacisk najwyżej 3/10. Zostań dłoń od pachwiny. Pistolet odłóż: płytko biegną tu duże naczynia.'),
  ],
  'biceps-femoris': [
    u('walek', 90, 'Usiądź, tył uda na wałku, stopa lekko na zewnątrz. Tocz się od dłoni pod kością siedzeniową do dłoni nad kolanem.'),
    u('pistolet', 90, 'Osoba na brzuchu, wałek pod kostkami. Miękka kula po zewnętrznej połowie tyłu uda, wolno. Skończ dłoń nad kolanem i nie wchodź na kość siedzeniową.'),
    u('pilka', 60, 'Usiądź na twardym krześle, piłka pod tkliwym miejscem w połowie uda. Trzymaj i 5 razy powoli wyprostuj kolano.'),
  ],
  semitendinosus: [
    u('walek', 90, 'Usiądź, tył uda na wałku, stopa lekko do środka. Tocz się od dłoni pod kością siedzeniową do dłoni nad kolanem.'),
    u('pistolet', 90, 'Osoba na brzuchu, wałek pod kostkami. Miękka kula po wewnętrznej połowie tyłu uda, wolno. Nie zatrzymuj się pośrodku uda i skończ dłoń nad kolanem.'),
  ],
  // Biodro i pośladek
  'gluteus-maximus': [
    u('pilka', 45, 'Stań bokiem do ściany, piłka na górnej, zewnętrznej części pośladka. Oprzyj się na niej i trzymaj. Nie siadaj na niej całym ciężarem.'),
    u('pistolet', 90, 'Osoba na brzuchu. Miękka kula, niski bieg, od brzegu kości krzyżowej skośnie na zewnątrz, po górnej połowie pośladka. Omijaj środek i dół, bo głęboko biegnie nerw kulszowy.'),
    u('walek', 60, 'Usiądź na wałku i przechyl się na jeden pośladek, ręka z tyłu na podłodze. Krótkie, wolne ruchy po górnej części.'),
    u('banki', 300, 'Jedna większa bańka na górnej, zewnętrznej części pośladka, lekkie ssanie, do 5 minut.'),
  ],
  'gluteus-medius': [
    u('pilka', 45, 'Stań bokiem do ściany, piłka tuż pod grzebieniem biodrowym, trochę za kością biodra. Trzymaj i kilka razy lekko ugnij kolana. Na twardą kość z boku nie wchodź.'),
    u('pistolet', 60, 'Miękka kula, najniższy bieg, pas mięśnia tuż pod grzebieniem biodrowym. Co najmniej dwa palce nad kością z boku biodra.'),
    u('cieplo', 900, 'Kompres w ręczniku z boku miednicy przez 15 minut, osoba leży na zdrowym boku.'),
  ],
  'gluteus-minimus': [
    u('pilka', 45, 'Stań bokiem do ściany, piłka pod grzebieniem biodrowym. Obróć się trochę w stronę ściany, aby trafić w przednią część. Mrowienie w nodze: zejdź.'),
  ],
  piriformis: [
    u('pilka', 30, 'Miękka piłka tenisowa przy ścianie, na zewnętrznej części pośladka. Lekki nacisk, 3/10. Prąd albo drętwienie w nodze: od razu odejdź od ściany. Bez pistoletu i bez twardej piłki.'),
  ],
  tfl: [
    u('pilka', 45, 'Połóż się na brzuchu, lekko na boku, piłka tuż na zewnątrz od przedniego kolca biodrowego. Część ciężaru trzymaj na rękach.'),
    u('walek', 60, 'Ten sam kierunek na wałku: krótkie ruchy na wysokości kieszeni spodni, nie na kości z boku biodra.'),
    u('pistolet', 30, 'Miękka kula, najniższy bieg, na wysokości kieszeni spodni. Mięsień jest mały, więc trzymaj głowicę z dala od obu kości i od pachwiny.'),
  ],
  // Plecy
  longissimus: [
    u('pilka', 30, 'Stań tyłem do ściany, dwie sklejone miękkie piłki po obu stronach kręgosłupa, między łopatkami albo tuż nad miednicą. Ugnij kolana i przetocz się o kilka centymetrów. Na ostatnich żebrach i w talii nie pracuj. Pistolet zostaw na nogi.'),
    u('cieplo', 900, 'Kompres w ręczniku wzdłuż bolącej strony przez 15 minut, najlepiej przed pracą rękami.'),
    u('olejek', 180, 'Oliwka na całe plecy i długie ruchy dłońmi obok kręgosłupa, nigdy po nim.'),
    u('banki', 300, 'Dwie lub cztery bańki obok kręgosłupa, lekkie ssanie, do 5 minut. Albo jedna na oliwce, powoli wzdłuż mięśnia. Nie na kręgosłupie i nie na ostatnich żebrach.'),
    u('orbita', 120, 'Głowica płasko przez koszulkę, najsłabszy tryb, po wale mięśni obok kręgosłupa. Lędźwie i ostatnie żebra omiń.'),
    u('tens', 1800, 'Po jednej elektrodzie z każdej strony bolącego miejsca, nie na kręgosłupie. Mrowienie ma być przyjemne.'),
    u('mata', 900, 'Mata na łóżku, cienka koszulka, plecy powoli w dół. Pierwszy raz tylko 5–10 minut.'),
  ],
  iliocostalis: [
    u('cieplo', 900, 'Kompres w ręczniku z boku pleców przez 15 minut.'),
    u('pilka', 30, 'Miękka piłka przy ścianie, obok kręgosłupa, tuż nad miednicą. Nacisk 3/10. Za ostatnimi żebrami leży nerka, więc bez pistoletu i oklepywania.'),
  ],
  multifidus: [
    u('pilka', 30, 'Miękka piłka przy ścianie, tuż obok kręgosłupa i tuż nad miednicą. Lekko oprzyj się i trzymaj, potem powoli pochyl miednicę w przód i w tył.'),
    u('cieplo', 900, 'Kompres w ręczniku na lędźwie przez 15 minut. Przy świeżym bólu krzyża dawał w badaniach małą, krótką ulgę.'),
    u('tens', 1800, 'Elektrody po obu stronach lędźwi, z odstępem. Pomaga się ruszyć, nie leczy przyczyny.'),
  ],
  'quadratus-lumborum': [
    u('cieplo', 900, 'Kompres w ręczniku na bok lędźwi przez 15 minut, osoba leży na drugim boku z poduszką między kolanami.'),
    u('pilka', 30, 'Miękka piłka między ścianą a miejscem tuż nad biodrem, nacisk 3/10. Naciskaj w stronę kręgosłupa, nie w górę na żebra. Bez pistoletu, baniek i haka: obok leży nerka.'),
  ],
  latissimus: [
    u('walek', 60, 'Połóż się na boku, ręka wyciągnięta nad głowę, wałek dłoń poniżej pachy. Krótkie, wolne ruchy, tułów lekko odchylony do tyłu. W dół pachy nie wchodź.'),
    u('banki', 300, 'Jedna lub dwie bańki na boku pleców pod łopatką, lekkie ssanie, do 5 minut. Na oliwce możesz przesuwać powoli w stronę pachy, ale skończ dłoń przed nią.'),
  ],
  rhomboidei: [
    u('pilka', 60, 'Piłka między ścianą a miejscem między łopatką i kręgosłupem. Obejmij się ręką, żeby łopatka odjechała, i powoli się przetaczaj. Bez pistoletu: tuż pod mięśniem są żebra.'),
    u('hak', 45, 'Hak przez przeciwny bark, końcówka między łopatką a kręgosłupem. Ciągnij do bólu 3–4/10 i trzymaj. Nie na żebrze i nie na kręgosłupie.'),
    u('banki', 300, 'Dwie małe bańki między łopatką a kręgosłupem, lekkie ssanie, do 5 minut. Na kręgosłup i brzeg łopatki nie stawiaj.'),
  ],
  'trapezius-srodek': [
    u('pilka', 60, 'Piłka przy ścianie między łopatką a kręgosłupem. Przytrzymaj na tkliwym miejscu, potem kilka razy powoli unieś rękę.'),
    u('hak', 45, 'Końcówka obok kręgosłupa na wysokości łopatki, ciągnij do przodu i trzymaj. Nacisk 3–4/10.'),
    u('cieplo', 900, 'Kompres w ręczniku między łopatki przez 15 minut, osoba leży na brzuchu, a kompres na niej.'),
  ],
  'trapezius-dol': [
    u('pilka', 45, 'Miękka piłka przy ścianie, między kręgosłupem a dolnym końcem łopatki. Lekko, bo pod cienkim mięśniem są żebra.'),
  ],
  // Kark i bark
  'trapezius-gora': [
    u('hak', 45, 'Hak przez bark, końcówka na mięsistej części kaptura, w połowie drogi między szyją a barkiem. Ciągnij w dół i trzymaj. Nie w dołek nad obojczykiem i nie na szyi.'),
    u('cieplo', 900, 'Ciepły okład na barki i kark od tyłu przez 15 minut, potem dopiero ręce.'),
    u('banki', 300, 'Po jednej małej bańce na mięsistej części kaptura, trzy palce od szyi. Lekkie ssanie, do 5 minut.'),
    u('orbita', 60, 'Tylko masażer wibracyjny, przez koszulkę, najsłabszy tryb, szerokość dłoni od szyi. Pistoletu tu nie używaj: szyja jest za blisko.'),
  ],
  'levator-scapulae': [
    u('hak', 45, 'Końcówka tuż nad górnym, wewnętrznym rogiem łopatki. Ciągnij w dół i trzymaj, potem powoli skręć głowę w obie strony. Wyżej, na szyi, już nie.'),
    u('pilka', 45, 'Piłka przy ścianie tuż nad górnym rogiem łopatki, około 10 wolnych przetoczeń.'),
    u('cieplo', 900, 'Ciepły okład od karku do łopatki przez 15 minut. Pistolet, bańki i noże trzymaj z dala od szyi.'),
  ],
  supraspinatus: [
    u('pilka', 30, 'Piłka przy ścianie nad grzebieniem łopatki, od tyłu. Lekko się oprzyj i trzymaj. Nie na czubku barku.'),
    u('cieplo', 900, 'Ciepły okład na górę łopatki przez 15 minut.'),
  ],
  infraspinatus: [
    u('pilka', 45, 'Stań bokiem i lekko tyłem do ściany, piłka na środku łopatki. Znajdź tkliwe miejsce, trzymaj, potem powoli obracaj przedramię w górę i w dół. Mięsień leży na samej kości, więc bez pistoletu.'),
    u('cieplo', 900, 'Ciepły okład na łopatkę przez 15 minut przed pracą.'),
  ],
  'teres-minor': [
    u('pilka', 30, 'Piłka przy ścianie, zewnętrzny brzeg łopatki tuż za pachą. Lekko. Mrowienie w ręce lub pieczenie barku: od razu puść.'),
  ],
  deltoideus: [
    u('pilka', 45, 'Tył barku na piłce przy ścianie, trzymaj, potem powoli unieś łokieć. Na przodzie barku pracuj ręką.'),
    u('pistolet', 45, 'Miękka kula, najniższy bieg, tylko bok i tył mięśnia, w połowie między czubkiem barku a środkiem ramienia. Omijaj sam staw i przód pachy.'),
  ],
  'pectoralis-major': [
    u('pilka', 45, 'Miękka piłka między klatką a ścianą, trzy palce pod obojczykiem, ruch od mostka na zewnątrz. Skończ przed pachą. Omijaj pierś i miejsce rozrusznika. Pistoletu na klatce nie używaj.'),
    u('cieplo', 900, 'Ciepły okład na górę klatki przez 15 minut, tylko gdy ból na pewno pochodzi z mięśnia po treningu.'),
  ],
  'pectoralis-minor': [
    u('pilka', 30, 'Mała, miękka piłka przy ścianie tuż pod wyrostkiem kruczym. Nacisk 2–3/10. Pod spodem biegną naczynia i nerwy ręki: mrowienie lub tętno oznacza, że puszczasz.'),
  ],
  // Ręka
  'biceps-brachii': [
    u('cieplo', 900, 'Ciepły okład na przód ramienia przez 15 minut, potem ugniataj ręką. Narzędzia tu niepotrzebne, a w rowku od wewnątrz biegną tętnica i nerwy.'),
  ],
  triceps: [
    u('walek', 45, 'Połóż się na boku, ramię na wałku, i małymi ruchami tocz tył ramienia. Nie dociskaj środka do kości, bo leży na niej nerw promieniowy.'),
    u('pilka', 30, 'Tył ramienia oparty o piłkę na blacie, trzymaj i powoli zginaj łokieć. Omijaj łokieć i wewnętrzną stronę ramienia.'),
  ],
  brachioradialis: [
    u('pilka', 45, 'Przedramię bokiem na piłce, na blacie. Krótkie ruchy od trzech palców pod łokciem do połowy przedramienia. Zgięcie łokcia omijaj.'),
  ],
  'extensor-carpi-radialis': [
    u('pilka', 45, 'Przedramię na piłce na blacie albo przy ścianie, około 15 wolnych przetoczeń po mięśniu. Bez noży i bez długiego tarcia w poprzek tuż pod łokciem, bo biegnie tam nerw.'),
    u('cieplo', 900, 'Ciepły okład na przedramię przez 15 minut.'),
  ],
  'extensor-digitorum': [
    u('pilka', 45, 'Przedramię na piłce, środkiem grzbietu, od czterech palców pod łokciem do połowy. Powoli ruszaj palcami.'),
  ],
  'flexores-carpi': [
    u('pilka', 45, 'Wewnętrzna strona przedramienia na piłce na blacie, 10–15 krótkich ruchów, trzy palce poniżej łokcia. Rowek za wewnętrzną kością łokcia omijaj.'),
    u('cieplo', 900, 'Ciepły okład na wewnętrzną stronę przedramienia przez 15 minut.'),
  ],
  'flexores-digitorum': [
    u('olejek', 90, 'Trochę oliwki i wolne ruchy nasadą dłoni od nadgarstka do łokcia, lekko. Środkiem biegnie nerw, więc twardego sprzętu tu nie używaj.'),
    u('cieplo', 900, 'Ciepły okład na przedramię przez 15 minut.'),
  ],
  thenar: [
    u('pilka', 45, 'Poduszka kciuka na małej piłce na stole, wolne kółka. Zostań na mięsistej części, nie przy fałdzie nadgarstka.'),
  ],
};

/** id mięśnia -> dlaczego tu nie wolno używać sprzętu. */
export const GEAR_NEVER: Record<string, string> = {
  // Szyja i głowa
  scm: 'Pod mięśniem leżą tętnica i żyła szyjna. Po pistolecie na szyi i po masażu szyi opisano rozwarstwienie tętnicy i udar. Żadnego sprzętu i żadnego uciskania palcami.',
  scaleni: 'Między tymi mięśniami przechodzą nerwy do ręki i tętnica. Żadnego pistoletu, baniek, noży, piłki ani haka. Palcami też tu nie uciskamy.',
  suboccipitales: 'Tuż pod czaszką biegnie tętnica kręgowa. Opisano jej rozwarstwienie po pistolecie używanym na karku. Zamiast tego podłóż opuszki pod podstawę czaszki i pozwól głowie opaść. Na sobie najwyżej zwinięty ręcznik pod głową, bez piłki i bez toczenia.',
  splenius: 'To już szyja: blisko są tętnica kręgowa, a z przodu szyjna. Bez pistoletu, baniek, noży i haka. Pracuj opuszkami od tyłu, lekko, a przedtem połóż ciepły okład na kark.',
  'semispinalis-capitis': 'Przez mięsień przechodzi nerw potyliczny, a głębiej biegnie tętnica kręgowa. Bez pistoletu, baniek i noży. Zamiast tego powolny ucisk opuszkami tuż obok kręgosłupa i ciepły okład.',
  occipitalis: 'Pod cienkim mięśniem jest sama czaszka i nerw. Drgania i twarde narzędzia nic tu nie dadzą. Małe, wolne ruchy opuszkami.',
  temporalis: 'Cienka kość skroni, tętnica przed uchem i oko obok. Po masowaniu okolicy oczu pistoletem opisano uszkodzenia siatkówki. Tylko płaskie opuszki, wolne kółka.',
  frontalis: 'Mięsień leży na samej kości, tuż nad oczami. Żadnego pistoletu ani wibracji. Rób krótkie, wolne ruchy opuszkami.',
  masseter: 'W policzku są ślinianka i nerw twarzowy, a obok staw żuchwy i zęby. Pistolet, bańki i noże odpadają. Rozluźnij szczękę i naciskaj opuszkami, możesz wcześniej przyłożyć ciepły okład.',
  // Tułów
  'serratus-anterior': 'Mięsień leży na żebrach, a po jego powierzchni biegnie nerw, który trzyma łopatkę. Po użyciu pistoletu opisano krwawienie w klatce piersiowej. Pracuj płaskimi palcami wzdłuż żeber.',
  'rectus-abdominis': 'Pod spodem są jelita i duże naczynia. Po pistolecie na brzuchu opisano duży krwiak u osoby na lekach przeciwkrzepliwych. Tylko opuszki, lekko, na wydechu.',
  diaphragma: 'Pod brzegiem żeber leżą wątroba, śledziona i żołądek. Żaden sprzęt się tu nie nadaje. Ułóż dłonie na dolnych żebrach i podążaj za oddechem.',
  psoas: 'Nad mięśniem są jelita i duże tętnice. Piłka, hak, pistolet i bańka naciskają na nie, a nie na mięsień. Zamiast tego rozciągaj przód biodra w wykroku przez 60 sekund, a ucisk zostaw fizjoterapeucie.',
  iliacus: 'Leży po wewnętrznej stronie miednicy, tuż obok nerwu i naczyń udowych. Haków i piłek w brzuch nie wkładaj. Miękkie opuszki za krawędzią kości, na wydechu, albo rozciąganie w wykroku.',
  'teres-major': 'Tworzy tylny fałd pachy i twarde narzędzie łatwo zsuwa się z niego w dół pachy, na naczynia i nerwy ręki. Chwyć fałd między kciuk a palce i ściskaj powoli.',
  // Ręka
  supinator: 'Przez mięsień przechodzi gałąź nerwu promieniowego. Po długim rozcieraniu opisano niedowład dłoni, który minął po około dwóch miesiącach. Żadnego sprzętu i żadnego ucisku w tym miejscu.',
  'pronator-teres': 'Tuż obok zgięcia łokcia, między głowami mięśnia przechodzi nerw pośrodkowy, a obok tętnica. Przytrzymaj miejsce opuszkami przez kilkanaście sekund, bez sprzętu.',
  'adductor-pollicis': 'Mięsień jest cienki, a w głębi przechodzi tętnica. Pistolet trafiłby w kość. Chwyć płetwę między kciuk a palec i trzymaj.',
  // Noga
  sartorius: 'Ten wąski mięsień przykrywa duże naczynia uda i nerw. Wałek, pistolet i noże naciskają prosto na nie. Chwyć go lekko kciukiem i palcami w połowie uda, bez schodzenia do pachwiny.',
  popliteus: 'W dole pod kolanem płytko leżą nerw i duże naczynia, tu też może kryć się zakrzep. Żadnego sprzętu i żadnego ucisku palcami. Pracuj na przodzie i tyle uda.',
  'tibialis-posterior': 'Mięsień leży głęboko za kością goleni, razem z nerwem i naczyniami. Sprzęt go nie dosięgnie, a może ucisnąć je albo okostną. Kciuk tuż za brzegiem kości, lekko, 30 sekund.',
};
