import type { Budzi, Cecha, Czas, Dokladka, Razy, Rodzaj, Zdrowie } from '../engine/glowa';
import type { Ev } from '../types';

/** Pytania wywiadu o ból głowy. Kolejność: docs/research/16-glowa-wywiad.md, sekcja 5. */
export const RAZY: { id: Razy; n: string }[] = [{ id: 'pierwszy', n: 'Pierwszy raz' }, { id: 'kilka', n: '2–4 razy' }, { id: '5-9', n: '5–9 razy' }, { id: '10', n: '10 i więcej' }];
export const CZAS: { id: Czas; n: string }[] = [{ id: 'sekundy', n: 'Od sekund do 2 minut' }, { id: 'do3h', n: 'Od kilku minut do 4 godzin' }, { id: '4-72h', n: 'Od 4 godzin do 3 dni' }, { id: 'dluzej', n: 'Ponad 3 dni' }, { id: 'bez-przerwy', n: 'Nie mija wcale' }, { id: 'nie-wiem', n: 'Nie wiem, zawsze biorę lek' }];
export const CECHY: { id: Cecha; q: string; hint?: string }[] = [
  { id: 'mdlosci', q: 'Masz przy tym mdłości lub wymioty?' },
  { id: 'swiatlo', q: 'Przeszkadza Ci zwykłe światło?' },
  { id: 'dzwiek', q: 'Przeszkadzają Ci zwykłe dźwięki?' },
  { id: 'jedna', q: 'Boli tylko jedna strona głowy?', hint: 'Może być raz prawa, raz lewa.' },
  { id: 'schody', q: 'Wejście po schodach nasila ból?', hint: 'Albo wolisz się wtedy nie ruszać.' },
  { id: 'dzien', q: 'Ból przerywa Ci dzień?', hint: 'Musisz się położyć albo odwołać plany.' },
  { id: 'aura', q: 'Przed bólem masz błyski, zygzaki albo mrowienie?', hint: 'Takie, które rozchodzą się powoli i mijają do godziny.' },
];
export const KRESY: { id: Cecha; q: string; hint?: string }[] = [
  { id: 'lzawi', q: 'Łzawi lub czerwienieje oko albo cieknie nos po stronie bólu?' },
  { id: 'chodzi', q: 'W czasie bólu nie możesz usiedzieć i chodzisz po pokoju?' },
];
export const BUDZI: { id: Budzi; n: string }[] = [{ id: 'szyja', n: 'Ruch albo długie ustawienie szyi' }, { id: 'zucie', n: 'Żucie lub zaciskanie zębów' }, { id: 'okulary', n: 'Okularki, kask, opaska' }, { id: 'wysilek', n: 'Bardzo mocny wysiłek' }, { id: 'infekcja', n: 'Infekcja z gęstym katarem' }, { id: 'nic', n: 'Nic z tego' }];

export const ZDROWIE: { id: Zdrowie; n: string }[] = [{ id: 'krew', n: 'Leki na krzepliwość krwi' }, { id: 'ciaza', n: 'Ciąża albo do 6 tygodni po porodzie' }, { id: 'kosci', n: 'Osteoporoza ze złamaniami' }, { id: 'stawy', n: 'Reumatoidalne zapalenie stawów' }, { id: 'wiotkie', n: 'Wiotkie stawy (Ehlers-Danlos, Marfan)' }, { id: 'tetnice', n: 'Przebyty udar, rozwarstwienie tętnicy albo operacja szyi' }, { id: 'nic', n: 'Nic z tego' }];

/** Rodzaj bólu głowy. Progi i zdania: docs/research/16–18. */
export interface Typ { n: string; med: string; krotko: string; co: string; odroznij: string; teraz: string[]; poza: string[]; nie: string[]; lekarz: string; cwicz?: string[]; para?: string; sam?: string; napad?: true; ev: Ev | null; dowod: string; zrodla: { t: string; url: string }[] }
const Z = (t: string, doi: string) => ({ t, url: `https://doi.org/${doi}` });
export const TYPY: Record<Rodzaj, Typ> = {
  migrena: { n: 'Migrena', med: 'Migrena', krotko: 'Trwa godziny lub dni, z mdłościami albo niechęcią do światła i dźwięku', napad: true, para: 'glowa-migrena-para', sam: 'glowa-migrena-sam', cwicz: ['oddech', 'rece-bokiem'],
    co: 'To choroba układu nerwowego, a nie skutek spiętego karku. U wielu osób w czasie napadu boli też kark i bywa to objaw samej migreny.',
    odroznij: 'Ból może być po obu stronach i nie musi pulsować. Jeśli ściska jak opaska, bez mdłości i chodzenie go nie nasila, to raczej ból napięciowy.',
    teraz: ['Weź swój lek na początku napadu, tak jak ustalił lekarz.', 'Połóż się w ciemnym i cichym miejscu, miska i woda obok.', 'Chłodny okład przez materiał na czoło i kark, do 10–15 minut, jeśli jest przyjemny.', 'Zapisz ten dzień w dzienniczku.'],
    poza: ['Relaksacja 10–15 minut dziennie: napinanie i puszczanie po kolei.', 'Spokojny bieg, rower lub szybki marsz 2–3 razy w tygodniu po 30–50 minut, z długą rozgrzewką. Oceń po 8–12 tygodniach.', 'Stałe pory snu i posiłków.', 'Ustal z lekarzem lek na napad, a przy częstych napadach leczenie, które im zapobiega.'],
    nie: ['W napadzie nie uciskaj mocno głowy ani karku i nie rozciągaj szyi.', 'Bez zapachów i olejków.', 'Nie odstawiaj leków od lekarza bez rozmowy z nim.'], lekarz: 'Migrena przez 4 dni w miesiącu lub więcej, lek nie pomaga albo napad trwa ponad 3 dni. Nowe zaburzenia widzenia, mowy lub czucia: od razu.', ev: 'C',
    dowod: 'Ruch zmniejsza migrenę od pół dnia do paru dni w miesiącu, zależnie od badania. Masaż i praca na mięśniach mogą zmniejszać częstość napadów, ale pewność jest bardzo niska. Relaksacja poprawiała codzienne funkcjonowanie, a liczba dni z bólem zostawała taka sama. Są trzy słabe badania dotyku w napadzie i nie dowodzą, że masaż go przerywa.',
    zrodla: [{ t: 'Relaksacja z aplikacją, 94 osoby (69 w analizie), 2025', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12531881/' }, Z('Ruch, relaksacja i lek, 91 osób, 2011', '10.1177/0333102411419681')] },
  napieciowy: { n: 'Napięciowy ból głowy', med: 'Ból głowy typu napięciowego', krotko: 'Ściska jak opaska, z obu stron, bez mdłości', para: 'glowa-napieciowy-para', sam: 'glowa-napieciowy-sam', cwicz: ['broda', 'lopatki-lezac', 'rece-bokiem'],
    co: 'Najczęstszy ból głowy. Dokładna przyczyna nie jest znana. Mięśnie głowy i karku bywają przy nim tkliwe, ale nie wiadomo, czy to one go wywołują.',
    odroznij: 'Mdłości, niechęć do światła i ból, który każe się położyć, pasują raczej do migreny.',
    teraz: ['Odejdź od ekranu, przejdź się kilka minut, opuść barki i rozluźnij szczękę.', 'Zwykły lek przeciwbólowy wzięty rzadko i zgodnie z ulotką jest w porządku. W ciąży i przy lekach na krzepliwość: tylko po rozmowie z lekarzem.', 'Zestaw we dwoje albo w pojedynkę: najwyżej 4 na 10.'],
    poza: ['Ćwiczenia szyi i łopatek 3 razy w tygodniu przez co najmniej 6 tygodni.', 'Regularny ruch i 10–20 minut relaksacji kilka razy w tygodniu.', 'Zmieniaj pozycję co 30–60 minut.', 'Licz dni z lekiem: dzienniczek zrobi to za Ciebie.'],
    nie: ['Nie odchylaj głowy mocno w tył i nie nastawiaj szyi.', 'Bez pistoletu do masażu na szyi.'], lekarz: 'Boli 15 dni w miesiącu lub więcej albo ćwiczenia przez 6–8 tygodni nic nie zmieniły.', ev: 'B',
    dowod: 'Najlepiej zbadane są ćwiczenia: skinienie i praca łopatek. Masaż dawał podobny spadek liczby dni z bólem jak zabieg udawany, za to częściej poczucie poprawy.',
    zrodla: [Z('Ćwiczenia szyi, 81 osób, 2006', '10.1111/j.1468-2982.2006.01163.x'), Z('Masaż i zabieg udawany, 56 osób, 2015', '10.1097/AJP.0000000000000091')] },
  szyjny: { n: 'Ból głowy, do którego dokłada się szyja', med: 'Szyjnopochodny ból głowy', krotko: 'Zawsze ta sama strona, od karku do przodu, budzi go ruch szyi', para: 'glowa-szyjny-para', sam: 'glowa-szyjny-sam', cwicz: ['broda', 'lopatki-lezac', 'izometria-karku'],
    co: 'Ból z górnej części szyi może promieniować do głowy. Pewne rozpoznanie wymaga badania u specjalisty, bo kark boli też przy migrenie i bólu napięciowym.',
    odroznij: 'Mdłości i niechęć do światła pasują raczej do migreny, nawet gdy boli kark.',
    teraz: ['Obracaj głowę powoli w obie strony, 10 razy, tylko do granicy bólu.', 'Zmień pozycję: długie trzymanie głowy w jednym ustawieniu podtrzymuje ból.', 'Zestaw we dwoje albo w pojedynkę.'],
    poza: ['Ćwiczenia szyi i łopatek przez 6 tygodni: to jest właściwe leczenie, masaż tylko je ułatwia.', 'Zapytaj fizjoterapeutę o „SNAG”: ruch szyi z lekkim przesunięciem kręgu. Samodzielnie dopiero po nauce.'],
    nie: ['Żadnego nastawiania, szarpania ani ciągnięcia za głowę.', 'Nie uciskaj boku ani przodu szyi.'], lekarz: 'Nowy, nieznany ból jednej strony szyi lub głowy: jeszcze dziś. Bez poprawy po 4–6 tygodniach ćwiczeń: fizjoterapeuta.', ev: 'B',
    dowod: 'Ćwiczenia zmniejszyły częstość i siłę bólu u 200 badanych osób, a efekt trwał rok. „SNAG” od fizjoterapeuty dodany do ćwiczeń dał w innym badaniu (99 osób) około 2 dni bólu mniej w miesiącu po 4 tygodniach.', zrodla: [Z('Ćwiczenia i terapia, 200 osób, 2002', '10.1097/00007632-200209010-00004'), Z('SNAG i ćwiczenia, 99 osób, 2024', '10.1016/j.jphys.2024.06.002')] },
  zuchwa: { n: 'Ból głowy od mięśni żucia', med: 'Ból głowy związany ze stawem i mięśniami żuchwy', krotko: 'Skroń i szczęka, gorzej po żuciu lub zaciskaniu zębów', para: 'glowa-zuchwa-para', sam: 'glowa-zuchwa-sam',
    co: 'Mięśnie, którymi żujesz, mogą boleć aż po skroń. Zwykle dokłada się do tego zaciskanie zębów w dzień lub w nocy.',
    odroznij: 'Ból zęba od zimna lub słodkiego to sprawa dentysty. Nowy ból skroni po 50. roku życia z bólem przy żuciu: lekarz jeszcze dziś.',
    teraz: ['Wargi razem, zęby osobno, język luźno na podniebieniu.', 'Lekkie koła na skroniach i policzkach, 1–2 minuty, zęby rozłączone.', 'Ciepło na policzek, jeśli jest przyjemne.'],
    poza: ['Kilka razy dziennie sprawdź, czy zęby się nie stykają.', 'Otwieraj usta powoli z językiem na podniebieniu, 6 razy, 2–3 razy dziennie.', 'Przez kilka dni miękkie jedzenie, bez gumy.'],
    nie: ['Nie rozciągaj szczęki na siłę.', 'Nie uciskaj miejsca tuż przed uchem ani pod kątem żuchwy.'], lekarz: 'Szczęka się blokuje, puchnie albo zgryz nagle się zmienił: dentysta lub lekarz.', ev: 'B',
    dowod: 'Ćwiczenia i nauka rozluźniania szczęki pomagają przy bólu mięśni żucia. Badań na sam ból głowy jest mało.', zrodla: [Z('Terapia szyi i żuchwy przy migrenie, 45 osób, 2018', '10.11607/ofph.1912')] },
  klaster: { n: 'Możliwy ból klasterowy', med: 'Klasterowy ból głowy', krotko: 'Bardzo silny, jedna strona przy oku, krócej niż 4 godziny, łzawi oko',
    co: 'Rzadki i bardzo silny ból jednej strony głowy. Wraca seriami, często o tej samej porze. Lekarz ma na niego skuteczne leki i tlen.',
    odroznij: 'W migrenie człowiek chce leżeć nieruchomo, a tu nie może usiedzieć.', teraz: ['Umów lekarza szybko, a przy pierwszym takim bólu jeszcze dziś.', 'Zapisz godziny napadów i to, po której stronie łzawi oko.'], poza: ['Pytaj lekarza o lek na napad i o leczenie na czas serii.'], nie: ['Nie masuj: to nie jest ból od mięśni, a masaż opóźnia leczenie.'], lekarz: 'Zawsze. Czerwone, bolesne oko z gorszym widzeniem: natychmiast.', ev: null, dowod: 'Nie ma badań, że masaż pomaga przy tym bólu.', zrodla: [] },
  neuralgia: { n: 'Możliwe podrażnienie nerwu', med: 'Neuralgia, najczęściej potyliczna', krotko: 'Krótkie strzały jak prąd, od sekund do 2 minut',
    co: 'Strzały z tyłu głowy ku czubkowi zwykle idą wzdłuż nerwu, który przechodzi pod czaszką. Skóra bywa tam nadwrażliwa. Strzały w policzku i szczęce to inny nerw.',
    odroznij: 'Ból ciągły, tępy albo opaska to nie jest podrażniony nerw.', teraz: ['Zdejmij to, co uciska: ciasną czapkę, gumkę, okulary.', 'Ciepło na kark, jeśli jest przyjemne.'], poza: ['Lekarz może potwierdzić rozpoznanie i dobrać lek albo zastrzyk.'], nie: ['Nie uciskaj miejsca, z którego idzie prąd.', 'Przy strzałach w twarzy nie masuj policzka ani szczęki.'], lekarz: 'W tym tygodniu, a przy opadłej powiece, podwójnym widzeniu lub drętwieniu: 112.', ev: null, dowod: 'Dobrych badań masażu przy tym bólu nie znaleźliśmy.', zrodla: [] },
  ucisk: { n: 'Ból od okularków, opaski lub kasku', med: 'Ból głowy od ucisku z zewnątrz', krotko: 'Zaczyna się pod paskiem i mija po zdjęciu',
    co: 'Pasek lub krawędź długo uciska skórę i nerwy pod nią. Ból zwykle mija do godziny po zdjęciu.', odroznij: 'Jeśli ból zostaje na dłużej albo dochodzą mdłości, ucisk mógł obudzić migrenę.',
    teraz: ['Zdejmij to, co uciska, i odczekaj godzinę.', 'Delikatne koła na skórze głowy, jeśli jest przyjemnie.'], poza: ['Poluzuj pasek albo zmień model okularków.', 'Ustaw pasek trochę wyżej lub niżej niż zwykle.'], nie: ['Nie zaciskaj mocniej, żeby okularki nie ciekły: lepszy inny kształt.'], lekarz: 'Ból nie mija po zdjęciu albo wraca bez okularków i kasku.', ev: null, dowod: 'To rada z opisu tego bólu, bez badań porównawczych.', zrodla: [Z('Bóle głowy w sporcie, przegląd 2025', '10.1186/s10194-025-02248-0')] },
  wysilkowy: { n: 'Ból głowy od wysiłku', med: 'Wysiłkowy ból głowy', krotko: 'Przychodzi w trakcie lub zaraz po mocnym treningu',
    co: 'Pulsujący ból po ciężkim wysiłku, częściej w upale i na wysokości. Zwykle jest niegroźny, ale pierwszy raz trzeba sprawdzić, czy nie stoi za nim coś poważnego.',
    odroznij: 'Doszedł do szczytu w kilka minut albo szybciej, nawet jeśli już słabnie: 112.', teraz: ['Splątanie, chwiejny chód, wymioty albo bardzo gorące ciało: 112 i chłodź wodą. Nie pij na siłę.', 'Bez tych objawów: przerwij trening, usiądź w chłodzie i pij małymi łykami.', 'Nie wracaj dziś do mocnego wysiłku.'], poza: ['Po zgodzie lekarza wracaj stopniowo, z długą rozgrzewką.', 'Unikaj mocnych treningów w upale.'], nie: ['Nie „przebiegaj” tego bólu.'], lekarz: 'Zawsze przy pierwszym takim bólu, zanim wrócisz do mocnych treningów.', ev: null, dowod: 'Nie ma badań masażu przy tym bólu.', zrodla: [Z('Bóle głowy w sporcie, przegląd 2025', '10.1186/s10194-025-02248-0')] },
};
export const DODATKI: Record<Dokladka, { n: string; t: string }> = {
  leki: { n: 'Leki mogą podtrzymywać ból', t: 'Zwykły lek przeciwbólowy przez 15 dni w miesiącu, a tryptan, lek złożony albo kilka różnych leków razem przez 10 dni, może sam wywoływać ból głowy. Zapytaj lekarza, jak bezpiecznie to zmniejszyć. Nie odstawiaj nagle samodzielnie.' },
  przewlekly: { n: 'Ból jest przewlekły', t: '15 dni w miesiącu lub więcej przez ponad 3 miesiące to powód, żeby lekarz dobrał leczenie. Sam masaż tu nie wystarczy.' },
  szyja: { n: 'Szyja może się dokładać', t: 'Kark często boli razem z głową, także przy migrenie. Szyję można ćwiczyć w spokojniejsze dni, ale samej migreny to zwykle nie zatrzymuje.' },
  zuchwa: { n: 'Szczęka może się dokładać', t: 'Rozłącz zęby kilka razy dziennie i rozluźnij szczękę. Lekkie koła na skroni i policzku są w porządku między napadami. Gdy boli i szyja, i szczęka, zajmij się też szczęką: w małych badaniach dawało to więcej niż praca przy samej szyi.' },
  aura: { n: 'Masz aurę: powiedz o tym lekarzowi', t: 'Przy aurze tabletki, plaster lub krążek z estrogenem wyraźnie zwiększają ryzyko udaru, choć nadal jest on rzadki. Lekarz dobierze inną metodę. Objaw, który pojawia się nagle, dotyczy mowy lub siły ręki albo trwa ponad godzinę: 112.' },
  zatoki: { n: '„Zatokowy” ból to często migrena', t: 'Zatoki bolą zwykle przy gorączce i gęstym, żółtym katarze. Gdy tego nie ma, a ból wraca, częściej jest to migrena.' },
};
/** Gdzie zwykle boli: miejsca na modelu, prawa strona albo obie. */
export const MIEJSCA_BOLU: Record<Rodzaj, { p: string[]; obie: boolean }> = { migrena: { p: ['skron', 'oko'], obie: false }, napieciowy: { p: ['czolo', 'skron'], obie: true }, szyjny: { p: ['podstawa-czaszki', 'potylica', 'skron'], obie: false }, zuchwa: { p: ['skron', 'zuchwa'], obie: false }, klaster: { p: ['oko'], obie: false }, neuralgia: { p: ['potylica'], obie: false }, ucisk: { p: ['czolo', 'skron'], obie: true }, wysilkowy: { p: ['skron', 'czolo'], obie: true } };

export const BEZ_NLPZ = 'Ibuprofenu ani aspiryny nie bierz bez zgody lekarza. Zapytaj go, jaki lek na ból głowy jest dla Ciebie bezpieczny.';
const LEK = /\blek(u|iem)?\b/i, RUCH = /^(Zestaw|Obracaj|Lekkie koła|Delikatne koła)|Ćwiczenia szyi|„SNAG”|^Otwieraj usta/, WYSILEK = /^Spokojny bieg|^Regularny ruch/;
/** Rady dopasowane do osoby: bez pracy przy szyi, gdy nie wolno, i bez zachęty do leku, który może zaszkodzić. */
export function rady(l: string[], o: { bezRak?: boolean; leki?: boolean; ostroznie?: boolean; tetnice?: boolean }): string[] {
  const w = l.filter((x) => !o.bezRak || !RUCH.test(x)).map((x) => (o.tetnice && WYSILEK.test(x) ? `Po zgodzie lekarza: ${x[0]!.toLowerCase()}${x.slice(1)}` : LEK.test(x) && !x.startsWith('Licz') && !x.startsWith('Ustal') && !x.startsWith('Pytaj') && !x.startsWith('Lekarz') ? (o.leki ? 'Nie zwiększaj liczby dni z lekiem. Ustal plan z lekarzem.' : o.ostroznie ? BEZ_NLPZ : x) : x));
  return o.leki && o.ostroznie && !w.includes(BEZ_NLPZ) ? [...w, BEZ_NLPZ] : w;
}
/** To samo zdanie dodatkowe, gdy szyi i głowy na razie nie wolno dotykać. */
export const BEZ_RAK: Partial<Record<Dokladka, string>> = {
  szyja: 'Kark często boli razem z głową, także przy migrenie. Ćwiczenia i masaż szyi dopiero po zgodzie lekarza.',
  zuchwa: 'Rozłącz zęby kilka razy dziennie i rozluźnij szczękę. Masaż skroni i policzków dopiero po zgodzie lekarza.',
};
