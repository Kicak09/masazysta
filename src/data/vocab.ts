import type { Group, Onset, Sport, Spread } from '../types';
/** Wspólny słownik wywiadu. Identyfikatorów używają reguły w conditions-*.ts. */
export interface Opt { id: string; name: string; groups: Group[] | 'all'; sports?: Sport[] }
const LEG: Group[] = ['biodro', 'udo', 'kolano', 'podudzie', 'stopa'], ARM: Group[] = ['bark', 'reka', 'szyja'], NECK: Group[] = ['glowa', 'szyja', 'bark'], TRUNK: Group[] = ['plecy', 'przod', 'biodro'];
const o = (id: string, name: string, groups: Opt['groups'], sports?: Sport[]): Opt => ({ id, name, groups, ...(sports ? { sports } : {}) });

export const SPREADS: { id: Spread; name: string }[] = [{ id: 'palec', name: 'Jeden punkt, trafiam palcem' }, { id: 'linia', name: 'Linia albo pas' }, { id: 'dlon', name: 'Plama wielkości dłoni' }, { id: 'miesien', name: 'Cały mięsień' }];
export const ONSETS: { id: Onset; name: string }[] = [{ id: 'nagle', name: 'Nagle, pamiętam moment' }, { id: 'stopniowo', name: 'Stopniowo, samo przyszło' }];

export const MOVES: Opt[] = [
  o('przysiad', 'Przysiad', ['biodro', 'udo', 'kolano', 'podudzie', 'stopa']), o('gleboki-przysiad', 'Najgłębsze zgięcie kolana', ['biodro', 'udo', 'kolano']), o('schody-gora', 'Wchodzenie po schodach', LEG), o('schody-dol', 'Schodzenie po schodach', LEG),
  o('z-gorki', 'Bieg lub marsz z górki', LEG), o('pod-gorke', 'Bieg lub marsz pod górkę', LEG), o('wybicie', 'Mocne wybicie, sprint', LEG), o('ladowanie', 'Lądowanie, uderzenie stopy o ziemię', LEG.concat('plecy')), o('skok', 'Skoki, nagłe hamowanie', LEG),
  o('skret-kolana', 'Skręt na obciążonej nodze', ['biodro', 'kolano', 'stopa']), o('wyprost-kolana', 'Ostatnie stopnie prostowania kolana', ['kolano']), o('siedzenie', 'Długie siedzenie', ['biodro', 'udo', 'kolano', 'plecy', 'szyja', 'bark']), o('wstawanie', 'Wstawanie z krzesła', ['biodro', 'udo', 'kolano', 'plecy']),
  o('lezenie-bok', 'Leżenie na tym boku', ['biodro', 'bark']), o('stanie-jedna', 'Stanie na tej jednej nodze', ['biodro', 'kolano', 'plecy', 'stopa']), o('unoszenie-kolana', 'Unoszenie kolana', ['biodro', 'udo', 'przod']), o('sciskanie-nog', 'Ściskanie nóg razem', ['biodro', 'udo', 'kolano']), o('na-boki', 'Krok w bok, zmiana kierunku', ['biodro', 'udo', 'kolano', 'stopa']),
  o('buty', 'Zakładanie butów i skarpet', ['biodro', 'plecy']), o('na-palce', 'Wspięcie na palce', ['podudzie', 'stopa']), o('palce-gora', 'Zadzieranie stopy do góry', ['podudzie', 'stopa']), o('palce-dol', 'Obciąganie palców stopy', ['podudzie', 'stopa']), o('stanie', 'Długie stanie', ['biodro', 'plecy', 'kolano', 'podudzie', 'stopa']), o('kazdy-krok', 'Każdy krok', LEG), o('ciasne-buty', 'Ciasne buty', ['stopa']),
  o('zabka', 'Kopnięcie do żabki', ['biodro', 'udo', 'kolano'], ['plywanie']), o('pedal-nacisk', 'Mocne deptanie w pedał', LEG, ['rower']), o('pedal-dol', 'Dolne położenie pedału', LEG, ['rower']), o('pedal-gora', 'Górne położenie pedału', LEG, ['rower']),
  o('reka-w-gore', 'Unoszenie ręki nad głowę', ARM.concat('plecy', 'przod')), o('reka-w-bok', 'Unoszenie ręki bokiem', ['bark', 'reka', 'szyja']), o('reka-za-plecy', 'Sięganie za plecy', ['bark', 'reka', 'przod']), o('dzwiganie', 'Dźwiganie', ['szyja', 'bark', 'reka', 'plecy', 'przod', 'biodro']), o('wyciskanie', 'Pchanie, wyciskanie', ['bark', 'reka', 'przod']), o('podciaganie', 'Ciągnięcie, podciąganie', ['bark', 'reka', 'plecy']),
  o('chwyt', 'Mocny chwyt, odkręcanie słoika', ['reka']), o('nadgarstek-gora', 'Prostowanie nadgarstka z oporem', ['reka']), o('nadgarstek-dol', 'Zginanie nadgarstka z oporem', ['reka']), o('rzut', 'Rzut, serwis, smecz', ['bark', 'reka', 'plecy']),
  o('kraul', 'Pociągnięcie w kraulu', ['bark', 'reka', 'szyja', 'plecy'], ['plywanie']), o('kraul-wejscie', 'Wejście ręki do wody', ['bark'], ['plywanie']), o('oddech-kraul', 'Obrót głowy na wdech', ['szyja', 'bark', 'glowa'], ['plywanie']), o('motylek', 'Delfin, praca tułowiem', ['plecy', 'bark'], ['plywanie']),
  o('obrot-glowy', 'Obrót głowy', NECK), o('sklon-glowy', 'Pochylanie głowy do przodu', NECK), o('odchylenie-glowy', 'Odchylanie głowy do tyłu', NECK), o('zucie', 'Żucie, szerokie otwarcie ust', ['glowa']), o('ekran', 'Praca przy ekranie', ['glowa', 'szyja', 'bark', 'reka', 'plecy']),
  o('sklon', 'Skłon do przodu', TRUNK.concat('udo')), o('odgiecie', 'Odginanie się do tyłu', TRUNK), o('skret-tulowia', 'Skręt tułowia', TRUNK), o('obracanie-lozko', 'Przewracanie się w łóżku', TRUNK), o('kaszel', 'Kaszel, kichnięcie', TRUNK), o('wdech', 'Głęboki wdech', ['plecy', 'przod', 'szyja']), o('posilek', 'Po jedzeniu', ['przod', 'plecy']),
  o('kierownica', 'Trzymanie kierownicy', ['szyja', 'bark', 'reka', 'plecy'], ['rower']),
];
export const WHENS: Opt[] = [
  o('rozgrzewa', 'Na początku boli, potem puszcza, wraca po treningu', 'all'), o('staly-dystans', 'Pojawia się zawsze po podobnym dystansie', LEG.concat('plecy')), o('coraz-wczesniej', 'Z treningu na trening boli coraz wcześniej', 'all'), o('pod-koniec', 'Narasta pod koniec wysiłku', 'all'), o('po', 'Odzywa się dopiero po treningu lub następnego dnia', 'all'),
  o('rano', 'Pierwsze kroki albo sztywność rano', 'all'), o('noc', 'Budzi w nocy albo boli w spoczynku', 'all'), o('ciagle', 'Boli cały czas', 'all'), o('maks', 'Tylko przy maksymalnym wysiłku, potem szybko mija', LEG), o('ruch', 'Tylko przy konkretnym ruchu', 'all'),
];
export const SIGNS: Opt[] = [
  o('obrzek', 'Obrzęk', 'all'), o('siniak', 'Siniak', 'all'), o('trzask', 'Coś trzasnęło lub strzeliło', 'all'), o('blokuje', 'Blokuje się, przeskakuje', ['kolano', 'biodro', 'bark', 'reka', 'stopa', 'glowa']), o('ucieka', 'Ucieka, jest niestabilne', ['kolano', 'biodro', 'bark', 'stopa']),
  o('mrowienie', 'Mrowienie albo drętwienie', 'all'), o('slabosc', 'Osłabienie, coś nie chce się ruszyć', 'all'), o('promieniuje', 'Ból idzie w dół ręki lub nogi', 'all'), o('obie-strony', 'Tak samo po obu stronach', 'all'), o('kosc', 'Boli sama kość pod palcem', 'all'),
  o('palce-1-3', 'Drętwieje kciuk i dwa kolejne palce', ['reka', 'szyja', 'bark']), o('palce-4-5', 'Drętwieje mały i serdeczny palec', ['reka', 'szyja', 'bark']), o('pulsuje', 'Pulsuje, jednostronnie, z mdłościami', ['glowa']), o('opaska', 'Uciska jak opaska z obu stron', ['glowa']), o('zmiana-treningu', 'Ostatnio więcej kilometrów, nowe buty albo sprzęt', LEG.concat('bark', 'reka', 'plecy')),
];
export const SPORTS: { id: Sport; name: string; loc: string }[] = [
  { id: 'bieganie', name: 'Bieganie', loc: 'po bieganiu' }, { id: 'plywanie', name: 'Pływanie', loc: 'po pływaniu' }, { id: 'rower', name: 'Rower', loc: 'po rowerze' }, { id: 'silownia', name: 'Siłownia', loc: 'po siłowni' }, { id: 'pilka', name: 'Piłka nożna', loc: 'po meczu' }, { id: 'rakieta', name: 'Tenis, padel, squash', loc: 'po tenisie' }, { id: 'wspinaczka', name: 'Wspinaczka', loc: 'po wspinaniu' },
  { id: 'skoki', name: 'Siatkówka, kosz, ręczna', loc: 'po grze' }, { id: 'narty', name: 'Narty, snowboard', loc: 'po nartach' }, { id: 'walka', name: 'Sztuki walki', loc: 'po treningu walki' }, { id: 'gory', name: 'Góry, długi marsz', loc: 'po górach' }, { id: 'wiosla', name: 'Wiosła, kajak', loc: 'po wiosłowaniu' }, { id: 'taniec', name: 'Taniec, joga', loc: 'po tańcu' },
];
