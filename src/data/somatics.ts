import type { Somatic } from '../types';

/** Metody pracy z emocjami przez ciało. Najpierw to, co da się robić w domu, potem metody terapeutów, na końcu te, których obietnic badania nie potwierdzają. */
export const SOMATICS: Somatic[] = [
  {
    id: 'masaz', name: 'Masaż i spokojny dotyk', origin: 'Masaż klasyczny, Europa. Najlepiej zbadana praca rękami z całej tej listy.',
    idea: 'Przyjemny, powtarzany nacisk obniża pobudzenie. Nie szuka emocji, tylko daje ciału warunki, żeby się uspokoiło.',
    take: [
      'Około 20 minut co dwa, trzy dni zamiast jednej długiej sesji w miesiącu.',
      'Średni nacisk, 3–5/10, pod którym skóra przesuwa się z dłonią. Lekkie muskanie raczej pobudza.',
      'Skończ na głowie: opuszki pod brzegiem czaszki, potem skóra głowy.',
      'Zamieniajcie się rolami. Na kursie masażu dla par dobrze robiło i dawanie, i branie.',
    ],
    leave: 'Depresję, napady paniki i każdy stan, który od tygodni utrudnia życie. Masaż może iść obok leczenia, nie zamiast.',
    who: 'dom', ev: 'A', evNote: 'W podsumowaniu z 2024 roku (85 badań dorosłych i dzieci) dotyk umiarkowanie obniżał lęk i poprawiał nastrój. Partner sprawdzał się tak samo dobrze jak obca osoba. Wiele badań było małych, więc efekt może być zawyżony. Co do spadku kortyzolu, którym reklamuje się masaż, przeglądy się nie zgadzają: jeden prawie go nie widzi, drugi widzi umiarkowany.',
  },
  {
    id: 'wolny-dotyk', name: 'Wolny, czuły dotyk', origin: 'Badania włókien C-dotykowych w skórze, Szwecja i Wielka Brytania, od lat 90.',
    idea: 'Owłosiona skóra ma włókna, które najlepiej reagują na wolne głaskanie ciepłą dłonią. Taki ruch ludzie zwykle oceniają jako najmilszy.',
    take: [
      'Głaszcz przedramię albo plecy całą dłonią, około 3 cm na sekundę: od nadgarstka do łokcia mniej więcej 8 sekund.',
      'Zmieniaj miejsce co półtorej, dwie minuty, bo przyjemność z tego samego ruchu słabnie.',
      'Zapytaj: „Wolniej, szybciej, mocniej?”. Ulubione tempo różni się między ludźmi.',
    ],
    leave: 'Głaskanie osoby po przemocy, której dotyk skóry kojarzy się źle. Tam o dotyku decyduje ona, najlepiej razem ze swoim terapeutą.',
    who: 'dom', ev: 'B', evNote: 'Dobrze potwierdzone jest to, że wolne tempo jest milsze od szybkiego i zwalnia serce. Łagodziło też poczucie odrzucenia, ale tylko na chwilę. Badania, które pokazałoby trwały wpływ na samotność, nie znaleziono.',
  },
  {
    id: 'przytulenie', name: 'Przytulenie, dłoń w dłoni, własne ręce', origin: 'Zwykły gest, badany w laboratoriach stresu od początku XXI wieku.',
    idea: 'Bliska osoba obok zmniejsza poczucie zagrożenia. Własny dotyk też trochę pomaga, gdy nikogo nie ma.',
    take: [
      'Przed trudnym telefonem albo startem: przytulenie przez około 20 sekund, bez poklepywania.',
      'Gdy ktoś się boi, weź go za rękę i trzymaj pewnie. Nie musisz nic mówić.',
      'Bez drugiej osoby: jedna dłoń na mostku, druga na brzuchu, 20 sekund, codziennie.',
      'Kto pierwszy chce puścić, ten puszcza.',
    ],
    leave: 'Sytuację, w której przytulenie wymusza zgodę albo kończy kłótnię za jedną ze stron. To rozmowa, ewentualnie terapia par.',
    who: 'dom', ev: 'B', evNote: 'Dłoń partnera łagodziła reakcję na zagrożenie, dłoń obcej osoby nie. Po przytuleniu partnera wzrost kortyzolu był mniejszy u kobiet, u mężczyzn nie, a samo odczucie stresu się nie zmieniało.',
  },
  {
    id: 'oddech-glos', name: 'Wydech, westchnienie, pomruk', origin: 'Dawne techniki jogi (pranajama), dziś badane w psychologii i fizjologii.',
    idea: 'Wolniejszy oddech z dłuższym wydechem obniża pobudzenie. Pomruk wydłuża wydech sam, bez liczenia.',
    take: [
      'Westchnienie: wdech nosem, drugi krótki wdech na szczycie, długi wydech ustami. 5 minut dziennie, osobno, nie w trakcie masażu.',
      'Pomruk: na wydechu ciche „mmm”, wargi luźne, zęby osobno. Twoja dłoń leży pod obojczykiem i czuje drżenie.',
      'Ziewnij i przeciągnij się razem z osobą na koniec sesji.',
    ],
    leave: 'Szybkie, głębokie oddychanie „do przełomu”. Może wywołać mrowienie, zawroty głowy i panikę, więc nie rób tego w domu.',
    who: 'dom', ev: 'A', evNote: 'Ćwiczenia oddechowe lekko obniżały stres w podsumowaniu 12 badań, a codzienne westchnienia po miesiącu poprawiały nastrój bardziej niż medytacja (jedno badanie). Pomruk ma tylko małe, wstępne badania. U części osób pilnowanie oddechu nasila lęk.',
  },
  {
    id: 'napnij-pusc', name: 'Napnij i puść (metoda Jacobsona)', origin: 'Edmund Jacobson, USA, pierwsza połowa XX wieku.',
    idea: 'Najpierw lekko napinasz mięsień, potem go puszczasz i zauważasz różnicę. Łatwiej poczuć luz, gdy przed chwilą było napięcie.',
    take: [
      'Obejmij pięść osoby. Niech zaciśnie ją na pół siły na wdechu i puści na wydechu. Trzy razy.',
      'To samo z barkami: unosi je do uszu, Twoje dłonie leżą na wierzchu, potem opadają.',
      'Na końcu stopy: palce do siebie, luz. Między powtórzeniami dwa spokojne oddechy.',
    ],
    leave: 'Bezsenność, lęk uogólniony i napady paniki, które wracają. Tam ta technika jest częścią terapii, a nie całością.',
    who: 'dom', ev: 'A', evNote: 'Przegląd 46 prac z ponad 3400 dorosłymi: mniej stresu, lęku i obniżonego nastroju, najlepiej w połączeniu z czymś jeszcze. Należy też do sposobów, które zmniejszają złość. Samo „skanowanie ciała” bez napinania wypadło słabo.',
  },
  {
    id: 'ciezar', name: 'Ciężar: kołdra obciążeniowa, dłonie bez ruchu', origin: 'Terapia zajęciowa, głównie USA i Skandynawia.',
    idea: 'Równy, stały nacisk na dużej powierzchni wiele osób odbiera jako otulenie.',
    take: [
      'Cięższy koc od stóp po barki, twarz odkryta, ręce wolne, żeby dało się go zrzucić.',
      'Zamiast koca: ciężkie, nieruchome dłonie na barkach albo na wierzchu stóp przez dwie minuty.',
      'Zapytaj po minucie: „Za dużo, dobrze, więcej?”.',
    ],
    leave: 'Kołdrę dla dziecka, osoby z bezdechem, chorobą płuc lub serca albo małą sprawnością: najpierw lekarz lub terapeuta zajęciowy.',
    who: 'dom', ev: 'B', evNote: 'U osób leczonych psychiatrycznie kołdry obciążeniowe umiarkowanie zmniejszały lęk, ale jakość badań była nierówna. Wpływ na bezsenność po połączeniu wyników nie był pewny.',
  },
  {
    id: 'lagodny-ruch', name: 'Feldenkrais, Alexander, Trager', origin: 'Moshe Feldenkrais, F. M. Alexander i Milton Trager, XX wiek.',
    idea: 'Mały, wolny ruch i kołysanie uczą ciało, że może się ruszać z mniejszym wysiłkiem. To nauka ruchu, nie terapia emocji.',
    take: [
      'Podeprzyj rękę pod łokciem i nadgarstkiem i kołysz ją lekko, tam i z powrotem w około cztery sekundy.',
      'Poproś o ruch na jedną trzecią możliwości: wolny obrót głowy albo uniesienie barku. Dziesięć razy, coraz lżej.',
      'Na koniec przeciąganie i ziewanie, tak jak rano w łóżku.',
    ],
    leave: 'Ruchy w pełnym zakresie szyi oraz naukę postawy przy bólu: tu przydaje się certyfikowany nauczyciel albo fizjoterapeuta.',
    who: 'dom', ev: 'B', evNote: 'Technika Alexandra zmniejszała tremę muzyków w czterech małych badaniach. Dla Feldenkraisa brakuje solidnych prób dotyczących lęku i nastroju, a Trager ma jedną małą próbę przy bólach głowy. Kołyszące się łóżka przyspieszały zasypianie, ale badań kołysania rękami nie znaleziono.',
  },
  {
    id: 'mabt', name: 'MABT: uważność prowadzona dotykiem', origin: 'Cynthia Price, USA, początek XXI wieku.',
    idea: 'Dotyk pomaga skierować uwagę na jedno miejsce i nazwać, co tam czuć. Chodzi o lepszy kontakt z sygnałami ciała, nie o rozluźnianie mięśnia.',
    take: [
      'Połóż dłoń w jednym miejscu i zapytaj: „Co tu czujesz? Ciepło, ucisk, nic?”. Każda odpowiedź jest dobra.',
      'Zostańcie przy samym wrażeniu przez minutę. Bez „dlaczego” i bez historii.',
      'Na koniec jedno zdanie: „Co się zmieniło pod dłonią?”.',
    ],
    leave: 'Cały ośmiotygodniowy program, szczególnie przy uzależnieniu i objawach pourazowych.',
    who: 'terapeuta', ev: 'B', evNote: 'W badaniu 187 kobiet leczonych z uzależnienia ta metoda, dodana do zwykłego leczenia, po pół roku i po roku dała mniej dni z używką niż samo leczenie. Łatwiejsze radzenie sobie z emocjami widać było głównie u tych, które przeszły większość sesji. Nie wiadomo, ile w tym zasługi dotyku. Badania prowadzi głównie zespół autorki.',
  },
  {
    id: 'reich-lowen', name: 'Reich i Lowen: „pancerz” i bioenergetyka', origin: 'Wilhelm Reich, Wiedeń, lata 30. XX wieku; Alexander Lowen, USA, od lat 50.',
    idea: 'Tłumione uczucia mają utrwalać się jako napięcie w siedmiu pierścieniach: oczy, usta, szyja, klatka, przepona, brzuch, miednica. Lowen dodał ćwiczenia w staniu i kontakt stóp z ziemią.',
    take: [
      'Uziemienie: osoba stoi, stopy na szerokość bioder, kolana miękkie. Połóż dłonie na wierzchu jej stóp i poproś, żeby poczuła ciężar w piętach. Minuta.',
      'Kolejność od góry jako porządek sesji: czoło, szczęka, kark, barki, żebra, stopy. To wygodna trasa, nie mapa emocji.',
      'Miękkie kolana i luźna szczęka na każdym wydechu.',
    ],
    leave: 'Pozycje „stresowe” trzymane aż do drżenia, mocny ucisk klatki, krzyk i bicie w materac. W niewprawnych rękach takie ćwiczenia bywają używane źle, a wyładowywanie nie zmniejsza złości.',
    who: 'terapeuta', ev: 'B', evNote: 'Psychoterapia ciała jako cała rodzina metod ma średni efekt w 18 badaniach z losowym podziałem. Ćwiczenia bioenergetyczne w jednym badaniu 128 osób wypadły lepiej niż gimnastyka, ale nikt nie był zaślepiony. Nie znaleziono badania, które potwierdzałoby samą mapę pierścieni, a autorzy przypisują im różne emocje.',
  },
  {
    id: 'hakomi', name: 'Hakomi, Bodynamic, Biosynteza', origin: 'Ron Kurtz, USA, lata 70.; Lisbeth Marcher, Dania; David Boadella, Wielka Brytania i Szwajcaria.',
    idea: 'Ciało pokazuje nawyki, których nie widać w słowach. W Hakomi terapeuta robi drobne próby i razem z osobą patrzy, co się wtedy dzieje.',
    take: [
      'Przejmij napięcie: unieś bark osoby i potrzymaj go za nią przez kilka oddechów, potem opuszczaj bardzo wolno.',
      'Mała próba: połóż dłoń na plecach, potem ją zabierz. Zapytaj: „Co się zmienia z dłonią, a co bez niej?”.',
      'Nie wyciągaj wniosków za osobę. Ona opisuje, Ty słuchasz.',
    ],
    leave: 'Szukanie przekonań z dzieciństwa i odczytywanie charakteru z napięcia mięśni.',
    who: 'terapeuta', ev: 'C', evNote: 'Nie znaleziono badań z grupą kontrolną dla żadnej z tych szkół osobno. Bodynamic przypisuje znaczenie psychologiczne 154 mięśniom, ale nie znaleziono niezależnego sprawdzenia tej mapy.',
  },
  {
    id: 'hapto-rosen', name: 'Haptoterapia i metoda Rosen', origin: 'Frans Veldman, Holandia, po II wojnie światowej; Marion Rosen, fizjoterapeutka, Niemcy i USA.',
    idea: 'Dłoń nie naprawia, tylko słucha: miękko spotyka napięcie i czeka, aż osoba sama je zauważy.',
    take: [
      'Połóż miękką dłoń na napiętym miejscu i dopasuj się do niego, zamiast je zgniatać. Dwie, trzy minuty.',
      'Patrz na oddech. Gdy robi się swobodniejszy, zostań dłużej w tym samym miejscu.',
      'Powiedz najwyżej to, co czujesz pod dłonią, na przykład „tu robi się cieplej”. Bez tłumaczenia.',
    ],
    leave: 'Rozmowę o wspomnieniach, które pojawiają się pod dłonią, oraz silny lęk przed porodem, w którym haptoterapię sprawdzano.',
    who: 'terapeuta', ev: 'B', evNote: 'Haptoterapia zmniejszyła silny lęk przed porodem w jednym badaniu 134 kobiet, wynik był na granicy pewności. Metoda Rosen ma tylko ankiety i opisy kilku osób, a w ankiecie nadreprezentowani byli zadowoleni.',
  },
  {
    id: 'somatic-experiencing', name: 'Somatic Experiencing i psychoterapia sensomotoryczna', origin: 'Peter Levine i Pat Ogden, USA, lata 70. i 80. XX wieku.',
    idea: 'Praca z traumą małymi porcjami, przez odczucia z ciała zamiast opowiadania wszystkiego od początku. Uwaga wędruje między tym, co trudne, a tym, co w porządku.',
    take: [
      'Zacznijcie od miejsca w ciele, które jest teraz w porządku. Wracajcie do niego co chwilę.',
      'Małe porcje: minuta lub dwie dotyku, potem przerwa.',
      'Pozwól odepchnąć swoją dłoń, powoli i na tyle, ile osoba chce. Jej ruch ma coś zmieniać.',
    ],
    leave: 'Samą traumę: wspomnienia, koszmary, zamieranie, napady paniki. To praca dla wyszkolonego terapeuty.',
    who: 'terapeuta', ev: 'B', evNote: 'W jednym badaniu 63 osób objawy PTSD spadły dużo bardziej niż na liście oczekujących, w innym efekt był mniejszy, niż liczono. Psychoterapia sensomotoryczna ma małe badanie pilotażowe (32 kobiety). Teoria o „dokończeniu” reakcji obronnej to hipoteza jej twórców. Lepiej zbadane na PTSD są EMDR i terapia poznawczo-behawioralna skupiona na traumie.',
  },
  {
    id: 'joga-trauma', name: 'Joga wrażliwa na traumę', origin: 'Trauma Center pod Bostonem, USA, początek XXI wieku.',
    idea: 'Proste ruchy z ciągłym wyborem. Nie liczy się poprawna pozycja, tylko to, że osoba sama decyduje o swoim ciele.',
    take: [
      'Zapraszaj zamiast polecać: „Jeśli chcesz, unieś ręce. Możesz też zostać tak, jak jesteś”.',
      'Zawsze daj dwie możliwości do wyboru.',
      'Nie poprawiaj pozycji rękami.',
    ],
    leave: 'Zajęcia przy objawach pourazowych: tylko z instruktorem po szkoleniu w tej metodzie i w porozumieniu z terapeutą.',
    who: 'terapeuta', ev: 'B', evNote: 'U 131 weteranek po przemocy seksualnej 10 zajęć zmniejszyło objawy PTSD podobnie jak uznana terapia poznawcza, a mniej osób odeszło w trakcie (32% wobec 46%). To jedno duże badanie jednej grupy.',
  },
  {
    id: 'rolfing', name: 'Rolfing, integracja strukturalna', origin: 'Ida Rolf, USA, połowa XX wieku. Zwykle seria 10 sesji.',
    idea: 'Wolny, głęboki nacisk na powięź i nauka ustawienia ciała mają dać lżejszą postawę, a przy okazji lepsze samopoczucie.',
    take: [
      'Bardzo wolne przesuwanie przedramieniem po plecach, obok kręgosłupa, najwyżej 4/10, jeden pas na trzy, cztery oddechy. Nie przy osteoporozie.',
      'Poproś o mały ruch pod dłonią, na przykład powolne zgięcie kolana, gdy trzymasz tył uda.',
      'Przed i po: niech osoba stanie boso i powie, jak rozkłada się ciężar na stopach.',
    ],
    leave: 'Głęboką pracę na brzuchu, w pachwinie, pod żebrami i w ustach oraz obietnicę „przestawienia” postawy.',
    who: 'terapeuta', ev: 'C', evNote: 'Są tylko wstępne dane, że obniża chwilowy lęk. Australijski przegląd rządowy z 2024 roku znalazł małe badania, od 8 do 60 osób. Nie znaleziono badania, które pokazałoby uwalnianie emocji z powięzi.',
  },
  {
    id: 'mapy-tradycji', name: 'Mapy emocji w tradycjach Wschodu', origin: 'Chiny (Huangdi Neijing, około 2000 lat), Indie (107 punktów marma), Tajlandia (linie sen i żywioł wiatru).',
    idea: 'Medycyna chińska łączy złość z wątrobą, radość z sercem, zamartwianie się ze śledzioną, smutek z płucami, a strach z nerkami. To język symboli, nie anatomia.',
    take: [
      'Punkt między brwiami (Yintang): lekki ucisk opuszkiem, 2–3/10, przez pięć oddechów.',
      'Punkt na zgięciu nadgarstka od strony małego palca (Shenmen): tak samo, potem druga ręka.',
      'Z masażu tajskiego: wolne, kołyszące uciski całą dłonią przez ubranie, od stóp ku biodrom, z pominięciem kolan, pachwin i żylaków. Nigdy przy spuchniętej, bolącej łydce.',
    ],
    leave: 'Rozpoznawanie chorób z emocji i odwrotnie. Nie używaj też list w stylu Louise Hay, gdzie każda choroba ma „przyczynę” w uczuciach: nikt ich nie sprawdził, a chorym dokładają winy.',
    who: 'dom', ev: 'C', evNote: 'Nie znaleziono badania, które potwierdzałoby te mapy, a różne kultury rysują je inaczej: dawni Asyryjczycy umieszczali złość w stopach. Osobno zbadano techniki: akupresura w kilku małych badaniach obniżała lęk przed zabiegami bardziej niż udawany ucisk, a masaż tajski w małych badaniach też go zmniejszał.',
  },
  {
    id: 'tre', name: 'TRE: ćwiczenia z drżeniem', origin: 'David Berceli, USA, początek XXI wieku.',
    idea: 'Zmęczenie nóg wywołuje drżenie, które ma „wytrząsnąć” z ciała napięcie i traumę.',
    take: [
      'Jeśli nogi zadrżą same, zapytaj, czy jest zimno i czy to w porządku. Nie zatrzymuj i nie wzmacniaj.',
      'Zwykłe strząśnięcie rąk i nóg po treningu albo po masażu jest bezpieczne i przyjemne.',
    ],
    leave: 'Celowe wywoływanie drżenia u osoby po trudnych przeżyciach, w ciąży, z padaczką albo świeżym urazem.',
    who: 'terapeuta', ev: 'D', evNote: 'Badania są bardzo małe. Przy zespole niespokojnych nóg (18 osób) rozmowa w grupie działała tak samo. Przy stwardnieniu rozsianym (28 osób) zmęczenie w prostym porównaniu się nie różniło, a korzyść wyszła dopiero po poprawkach w obliczeniach. Próba z PTSD według omówień nie pokazała przewagi drżenia, ale jej pełnych wyników nie udało się sprawdzić. Nie znaleziono badania, które pokazałoby „wytrząsanie” traumy.',
  },
  {
    id: 'ser-unwinding', name: 'Uwalnianie somatoemocjonalne, „rozwijanie powięzi”, terapia czaszkowo-krzyżowa', origin: 'John Upledger, USA, lata 70. i 80.',
    idea: 'Tkanki mają przechowywać „cysty energii” po dawnych urazach, a lekki dotyk ma pozwolić ciału je uwolnić.',
    take: [
      'Samo spokojne trzymanie głowy albo kości krzyżowej, bo jest przyjemne, bez dorabiania teorii.',
      'Gdy ręka osoby zaczyna się poruszać, podążaj lekko za nią. To najpewniej drobne, nieświadome ruchy mięśni. Głowy nie prowadź i nie obracaj, tylko ją podpieraj.',
    ],
    leave: 'Nic: za obietnicę uwolnienia traumy z tkanek nie warto płacić. Przy objawach po trudnych przeżyciach wybierz psychoterapeutę.',
    who: 'terapeuta', ev: 'D', evNote: 'Na ból terapia czaszkowo-krzyżowa może mieć mały, niepewny efekt i podsumowania badań się o niego spierają. Na emocje i traumę dowodów nie ma. Nie znaleziono też badań, które pokazałyby, że powięź potrafi się „rozwijać” albo przechowuje wspomnienia. Teksty o uwalnianiu emocji pochodzą głównie od twórców metody.',
  },
];
