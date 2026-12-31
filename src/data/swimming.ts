import type { RunFault } from '../types';

/** Kraul: błędy, które w badaniach pojawiały się obok bólu barku lub szyi. Żadne z tych badań nie pokazało, że błąd ten ból powoduje. */
const YANAI = 'W pomiarach 3D z 2000 roku pod szczytem barku robiło się ciasno średnio przez jedną czwartą cyklu. Sprzyjały temu: ręka mocno obrócona do środka, późny obrót na zewnątrz nad wodą i małe przechylenie barków.', NOPAIN = 'U 31 zawodników żaden błąd techniki nie przewidywał jednak bólu barku (2012).';
export const SWIM_FAULTS: RunFault[] = [
  {
    id: 'reka-za-srodek', name: 'Dłoń wchodzi za środek',
    see: 'Poproś o film z brzegu, z góry albo z przodu, w zwolnionym tempie. Dłoń wchodzi do wody przed głową albo po drugiej stronie, często kciukiem w dół.',
    why: 'Ręka sięga wtedy w poprzek, nad głową i obrócona do środka. Takie ustawienie zostawia najmniej miejsca pod szczytem barku.',
    loads: ['bark-przod', 'bark-bok'], conditions: ['g-stozek', 'g-biceps'],
    fix: ['Celuj dłonią na szerokość barku, jakby przed Tobą biegły dwa tory.', 'Najpierw wchodzą palce, dłoń płasko, a nie kciuk.', 'Płyń 4 razy po 25 metrów i myśl tylko o tym.', 'Potem obejrzyj film jeszcze raz.'],
    cue: 'Dwa tory, nie jeden.', trade: 'Na początku ręce wydają się za szeroko. Sprawdź na filmie, bo czucie w wodzie myli.',
    ev: 'C', evNote: `${YANAI} ${NOPAIN} Zmieniaj technikę wtedy, gdy bark boli, a nie na zapas.`,
  },
  {
    id: 'lokiec-opada', name: 'Łokieć opada w wodzie',
    see: 'Film spod wody, z boku. Na początku pociągnięcia łokieć jest tak nisko jak dłoń albo niżej, a przedramię leży płasko.',
    why: 'Płaskie przedramię naciska wodę w dół, zamiast pchać ją do stóp. Na ten sam dystans trzeba więcej ruchów ręką.',
    loads: ['bark-przod', 'bark-bok'], conditions: ['g-stozek', 'g-najszerszy'],
    fix: ['Najpierw sięgnij daleko, dopiero potem skieruj palce w dół.', 'Wyobraź sobie, że przekładasz rękę przez beczkę.', 'Nadgarstek trzymaj prosto.', 'Płyń 25 metrów na zaciśniętych pięściach, potem 25 normalnie. Powtórz 4 razy.'],
    cue: 'Palce w dół, łokieć wysoko.', trade: 'Bark boli przy samym sięganiu? Nie wymuszaj wysokiego łokcia, najpierw go uspokój.',
    ev: 'C', evNote: 'To najczęstszy błąd: miało go 61% z 31 zawodników drużyny uniwersyteckiej (2014). Wśród 61 pływaków masters kłopoty z barkiem mieli ci, którzy mocno zginali nadgarstek i długo trzymali rękę obróconą do środka (2023). To związek, a nie dowód przyczyny.',
  },
  {
    id: 'plaskie-cialo', name: 'Ciało płynie płasko',
    see: 'Film z przodu. Barki przez cały czas leżą prawie równo z wodą, a ręka wraca szerokim łukiem na boki.',
    why: 'Bez obrotu tułowia całą drogę nad wodą i pod wodą robi sam bark.',
    loads: ['bark-gora', 'bark-bok'], conditions: ['g-stozek', 'g-piersiowy-maly'],
    fix: ['Gdy prawa ręka sięga do przodu, prawy bark i biodro schodzą w dół.', 'Obracaj cały tułów, a głowa zostaje.', 'Ćwicz: 6 kopnięć na boku, jedno pociągnięcie, 6 kopnięć na drugim boku.', 'Na części długości oddychaj na drugą stronę.'],
    cue: 'Bark i biodro razem.', trade: 'Przy samym wdechu nie obracaj się za bardzo. W badaniu z 2023 roku właśnie tacy pływacy zgłaszali ból szyi.',
    ev: 'C', evNote: `${YANAI} W małym porównaniu 24 pływaków osoby z bólem barku obracały biodra o 8 stopni mniej po stronie bez wdechu (2018). Nie wiadomo, co było pierwsze: ból czy mały obrót.`,
  },
  {
    id: 'glowa-w-gorze', name: 'Głowa zadarta do góry',
    see: 'Film z boku. Twarz patrzy przed siebie, czoło wystaje z wody, a przy wdechu cała głowa się unosi.',
    why: 'Kark przez cały czas trzyma głowę w odchyleniu, a nogi opadają.',
    loads: ['kark', 'podstawa-czaszki'], conditions: ['g-szyja-plywaka', 'g-sztywny-kark'],
    fix: ['Patrz w dno, najwyżej trochę przed siebie.', 'Do wdechu obróć tułów i głowę razem. Jedno oko zostaje w wodzie.', 'Wypuszczaj powietrze przez cały czas pod wodą, wtedy wdech jest krótki.', 'Kark boli? Kilka treningów płyń z rurką czołową albo na plecach.'],
    cue: 'Patrz w dno.', trade: 'W wodach otwartych musisz czasem spojrzeć przed siebie. Rób to co kilka cykli, a nie cały czas.',
    ev: 'C', evNote: 'Z 61 pływaków masters 55 miało w ciągu pięciu lat ból szyi, a 45 ból barku. Oba częściej u tych, którzy pływali więcej w tygodniu. Ból szyi zgłaszali ci, którzy trzymali głowę w odchyleniu (2023).',
  },
];
export const SWIM_FIRST = 'Boli bark lub kark? Najpierw skróć trening o jedną trzecią, dopiero potem poprawiaj technikę. W badaniu ból szedł w parze z liczbą metrów w tygodniu.';
export const SWIM_SOURCES: { t: string; url: string }[] = [
  { t: 'Bark w kraulu: pomiary ruchu 3D (2000)', url: 'https://pubmed.ncbi.nlm.nih.gov/10647526/' },
  { t: 'Jak częste są błędy u zawodników (2014)', url: 'https://pubmed.ncbi.nlm.nih.gov/24790691/' },
  { t: 'Czy błędy przewidują ból barku (2012)', url: 'https://doi.org/10.17615/h7xe-sg28' },
  { t: 'Bark i szyja u 61 pływaków masters (2023)', url: 'https://pubmed.ncbi.nlm.nih.gov/37830674/' },
  { t: 'Obrót tułowia i ból barku (2018)', url: 'https://doi.org/10.82465/7380' },
];
