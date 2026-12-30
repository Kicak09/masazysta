# Weryfikacja: gdzie i jak uciskać, techniki, sprzęt

Sprawdzone pliki: `src/data/muscles-gora.ts`, `src/data/muscles-dol.ts`, `src/data/techniques.ts` (bez `STOP_SIGNALS` i `PRESSURE_SCALE`), `src/data/gear.ts`, `src/data/routines.ts`. Razem 64 mięśnie i 96 punktów. W tabelach jest 65 twierdzeń: 36 poprawionych, 20 potwierdzonych, 6 usuniętych, 3 niepewne.

Jak sprawdzano:
- 13 prac otwarto w pełnym tekście (odpowiednie rozdziały i tabele), około 105 tylko w streszczeniu. Przy linku jest dopisek „pełny tekst” albo „streszczenie”.
- Drogę do każdego punktu porównano skryptem z modelem 3D: palec to około 1,8 cm, szerokość dłoni 8–9 cm.
- Drugie źródło dla drogi do punktu szukano osobno tam, gdzie obok biegnie nerw, naczynie lub narząd, i tam, gdzie tekst nie zgadzał się z modelem. Przy pozostałych mięśniach oparciem są notatki 01 i 02 oraz model.
- Opisy dróg do punktu (strony z podręczników i kursów) czytano głównie jako fragmenty z wyszukiwarki, nie w całości.

## Co mogło zaszkodzić

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| MOS można chwytać i ściskać | [rozwarstwienie tętnicy szyjnej po masażu szyi własnymi palcami, 39 lat](https://pmc.ncbi.nlm.nih.gov/articles/PMC10585418/), [udar po masażu własnej szyi](https://pmc.ncbi.nlm.nih.gov/articles/PMC7901106/) (pełny tekst), [udar po masażu szyi](https://pubmed.ncbi.nlm.nih.gov/40900215/) (streszczenie) | usunięte | Pole `look`: tylko do obejrzenia. |
| Mięśnie pochyłe: płaskie opuszki, 30 s | [niedowład barku po masażu, 58 lat](https://pubmed.ncbi.nlm.nih.gov/25212519/), [ucisk wobec igłowania, 30 osób, bez grupy nieleczonej](https://pubmed.ncbi.nlm.nih.gov/32228029/) (streszczenia) | usunięte | Pole `look`. Obok nerwy ręki i tętnice, a korzyści nie udowodniono. Opis przypadku sam podaje, że ostateczne rozpoznanie było inne, więc to słaby dowód szkody. |
| Lędźwiowy większy przez brzuch, 2/10 | [pęknięcie trzustki po masażu brzucha](https://pubmed.ncbi.nlm.nih.gov/35663070/), [krwotok z krezki](https://pubmed.ncbi.nlm.nih.gov/31898753/) (streszczenia), [40 osób, bez większej ulgi w bólu](https://pmc.ncbi.nlm.nih.gov/articles/PMC12804110/) (streszczenie) | usunięte | Pole `look`, w zamian rozciąganie w wykroku. |
| Podkolanowy: opuszki za brzeg piszczeli | [ABMP](https://www.abmp.com/massage-and-bodywork-magazine/issues/septemberoctober-2015/popliteus), wynik kontroli w `weryfikacja-nogi.md` | usunięte | Pole `look`. |
| Odwracacz: ucisk 20 s, nerw 4–6 cm pod łokciem | [niedowład po masażu, minął po 2 miesiącach](https://pubmed.ncbi.nlm.nih.gov/19966559/) (streszczenie), model | usunięte | Pole `look`. Punkt leży dokładnie nad nerwem, a badań korzyści nie ma. Zasięg nerwu poprawiony na 4–8 cm. |
| Strzałkowe: bezpieczna granica to dwa palce pod głową strzałki | [przebieg nerwu](https://learnmuscles.com/?p=21045), [pomiary na zwłokach](https://www.scielo.br/j/acb/a/zPFjrYpZvqQg5CFL46PWCbk/?lang=en) | poprawione | Nerw dzieli się około 4 cm pod głową strzałki. Punkt pierwszy leży teraz na szerokość dłoni niżej, bliżej się nie naciska. |
| Biodrowo-żebrowy: trzy palce powyżej końca ostatniego żebra | [zawał nerki po masażu lędźwi](https://pmc.ncbi.nlm.nih.gov/articles/PMC12920239/) (pełny tekst), model | poprawione | Najwyżej na wysokości końca żebra, 3/10. |
| Lędźwie: piłka tenisowa 60 s, czworoboczny do 5/10 | jak wyżej | poprawione | Przy ostatnich żebrach 3/10, piłka miękka, tuż nad miednicą, do 30 s. Dotyczy też działu sprzętu. |
| Piłki pod czaszką (podpotyliczne, półkolcowy) | [rozwarstwienie tętnicy po masażu karku](https://pubmed.ncbi.nlm.nih.gov/29653277/) (streszczenie), model | usunięte | Zwinięty ręcznik, 2–3 minuty. Kciuk na półkolcowym z 5/10 na 3/10. Nagły, nieznany dotąd ból karku: 112. |
| Pośladkowy wielki, dolny punkt do 5/10 | model: punkt leży nad nerwem kulszowym | poprawione | Najwyżej 3/10, szeroko i krótko. |
| Naramienny, punkt boczny: długi ucisk 5/10 | anatomia nerwu pachowego (5–7 cm poniżej czubka barku), notatka 01 | poprawione | Tylko przesuwanie, do 4/10, opis nerwu. |
| Bańki przy lekach przeciwkrzepliwych i bańki z ogniem w dziale technik | notatka 11, tekst w `gear.ts` | poprawione | Dopisane oba zakazy. |
| Mocny masaż brzucha | [pęknięcie trzustki](https://pubmed.ncbi.nlm.nih.gov/35663070/) (streszczenie) | poprawione | „Nigdy mocno” w `masaz-brzucha`. |

Zostały mimo sąsiedztwa naczyń: **biodrowy** (ucisk na kość miednicy, dwa niezależne opisy drogi: [Brookbush](https://brookbushinstitute.com/articles/iliacus), [ABMP](https://www.abmp.com/massage-and-bodywork-magazine/issues/januaryfebruary-2019/palpation-psoas-major-thorough-exploration-how-access-core-muscle), limit 3/10), **przepona** (badanie z zabiegiem udawanym, [20 osób](https://pubmed.ncbi.nlm.nih.gov/26386894/), limit 3/10), **krawiecki** (tylko płytka szczypta, 3/10), **piersiowy mniejszy** i **piszczelowy tylny** (płasko, lekko).

## Droga do punktu

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| Numeracja punktów w `find` | kod filtra kroków, lista `points` | poprawione | W 19 mięśniach kroki były bez numeru albo w odwrotnej kolejności i apka pokazywała krok innego punktu. Teraz każdy punkt ma swój krok. |
| Dźwigacz łopatki, podpotyliczne, triceps, pośladkowy średni i mały: krok nie pasował do punktu | model, [punkty pośladkowego średniego](https://www.massagetoday.com/mpacms/mt/article.php?id=14394), [małego](https://www.massagetoday.com/mpacms/mt/article.php?id=14414) | poprawione | Zgodne z nazwą i miejscem punktu. |
| Biceps „na szerokość dłoni” | model | poprawione | Trochę ponad szerokość dłoni. |
| Przepona „na szerokość dłoni” od mostka | model | poprawione | Około półtorej szerokości dłoni. |
| Gruszkowaty: dwa punkty na linii dzielonej na trzy | [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK448172/), [PMC9479178](https://pmc.ncbi.nlm.nih.gov/articles/PMC9479178/) | niepewne | Źródła dzielą linię różnie. Podział na trzy zostaje, każdy punkt ma osobny krok, nacisk do 4/10. |
| Piersiowy mniejszy: ręka znad krzyża jako próba | [learnmuscles](https://learnmuscles.com/?p=172726), [Physiopedia](https://www.physio-pedia.com/Pectoralis_Minor) | potwierdzone | Bez zmian. |
| Biodrowy a lędźwiowy: uniesienie głowy napina ten drugi | [Brookbush](https://brookbushinstitute.com/articles/iliacus), [ABMP](https://www.abmp.com/massage-and-bodywork-magazine/issues/januaryfebruary-2019/palpation-psoas-major-thorough-exploration-how-access-core-muscle) | potwierdzone | Bez zmian. |
| Podgrzebieniowy, obły mniejszy | [Bron 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3039607/) (pełny tekst), [PMC2565638](https://pmc.ncbi.nlm.nih.gov/articles/PMC2565638/) | potwierdzone | Bez zmian poza numeracją. |
| Ból z piszczelowego tylnego: „mapy nie ma” | [learnmuscles](https://learnmuscles.com/?p=21087), [triggerpoints.net](https://www.triggerpoints.net/muscle/tibialis-posterior) | poprawione | Mapa jest: głównie ścięgno Achillesa. |
| Ból z krawieckiego i prostowników palców stopy: „mapy nie ma” | learnmuscles i podobne serwisy, fragmenty z wyszukiwarki | poprawione | Mapy opisane, z dopiskiem, że to praktyka. |
| Ból z MOS: która część co wywołuje | [Physiopedia](https://www.physio-pedia.com/Sternocleidomastoid_Syndrome_and_Trigger_Points), [MedLink](https://www.medlink.com/media/Mpssi9) | niepewne | Źródła są sprzeczne, tekst to mówi. |

## Liczby i dowody: mięśnie

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| Podpotyliczne: masaż lepszy niż zabieg pozorowany (56 osób) | [Moraska 2015](https://pubmed.ncbi.nlm.nih.gov/25329141/), [25 osób](https://pubmed.ncbi.nlm.nih.gov/34583886/) (streszczenia) | poprawione | Bóle głowy były rzadsze tak samo po zabiegu udawanym. |
| Kaptur, ocena A | [Cagnie 2015](https://pubmed.ncbi.nlm.nih.gov/25768071/), [Cochrane 2024](https://pubmed.ncbi.nlm.nih.gov/38415786/) (streszczenia) | poprawione | A na B: krótka ulga, po 12 tygodniach mała różnica. |
| Dźwigacz: 80 osób, 3 razy 90 s | [badanie](https://pmc.ncbi.nlm.nih.gov/articles/PMC10573879/) (pełny tekst) | potwierdzone | Bez zmian. |
| MOS: dwa małe badania | [20](https://pubmed.ncbi.nlm.nih.gov/23845200/), [19](https://pubmed.ncbi.nlm.nih.gov/29037651/), [29 osób](https://pubmed.ncbi.nlm.nih.gov/31815684/) (streszczenia) | poprawione | Trzy badania, B na C. |
| Żwacz: 50 osób, 90 s | [badanie](https://pubmed.ncbi.nlm.nih.gov/33411952/), [wytyczne BMJ](https://pubmed.ncbi.nlm.nih.gov/38101929/) (streszczenia) | potwierdzone | Dopisane wytyczne dla bólu ponad 3 miesiące. |
| Nadgrzebieniowy: 62% wobec 18% | [Hains 2010](https://pubmed.ncbi.nlm.nih.gov/20605555/) (streszczenie) | potwierdzone | Bez zmian. |
| Piersiowy mniejszy cofa barki | [59 osób](https://pubmed.ncbi.nlm.nih.gov/38363078/), [28 osób](https://pubmed.ncbi.nlm.nih.gov/20850039/) (streszczenia) | poprawione | 5 mm po pracy, 2 mm bez niej. |
| „U 30 wspinaczy” bez zmiany siły chwytu | źródła nie znaleziono, zamiast niego [PMC4913123](https://pmc.ncbi.nlm.nih.gov/articles/PMC4913123/) i [doniesienie z konferencji](https://digitalcommons.wku.edu/ijesab/vol14/iss1/64) | poprawione | „Dwa małe badania”. |
| Lędźwie: 63 osoby, ocena A | [Takamoto](https://pubmed.ncbi.nlm.nih.gov/25808188/), [Cochrane 2015](https://pubmed.ncbi.nlm.nih.gov/26329399/) (streszczenia) | poprawione | A na B. |
| Biodrowo-żebrowy, ocena B | [48 osób](https://pubmed.ncbi.nlm.nih.gov/32023423/) (streszczenie) | poprawione | B na C, nikt nie badał go osobno. |
| Pośladkowy średni: ból z 8 do 4 | [80 osób](https://pmc.ncbi.nlm.nih.gov/articles/PMC9564974/) (pełny tekst) | poprawione | To tkliwość uciskanego punktu, bez grupy nieleczonej. |
| Pośladkowy mały: 42% i trzy czwarte | [32 osoby](https://pmc.ncbi.nlm.nih.gov/articles/PMC7853331/) (pełny tekst), [271 osób](https://pubmed.ncbi.nlm.nih.gov/25768072/) (streszczenie) | poprawione | Dopisane, kogo i czego dotyczą liczby. |
| Gruszkowaty: przegląd 11 badań i 63 osoby | nie znaleziono, zamiast nich [42 badania](https://pubmed.ncbi.nlm.nih.gov/43079113/) (streszczenie), [45 osób](https://doi.org/10.1186/s13102-023-00802-4) (streszczenie) | poprawione | Nowe liczby, niska pewność. |
| Tył uda: badanie 30 osób | [praca dyplomowa](https://www.osteopathicresearch.com/s/orw/item/2106) (streszczenie) | poprawione | Nazwane pracą dyplomową. |
| Łydka: 90 s ucisku poprawia gibkość, ocena A | [29 osób](https://pubmed.ncbi.nlm.nih.gov/33431281/), [pięta, 60 osób](https://pubmed.ncbi.nlm.nih.gov/21285525/) (streszczenia) | poprawione | Gibkość się nie zmieniła, spadła tkliwość. A na B, bo dobre dowody dotyczą pięty. |
| Czworoboczny podeszwy: 83%, brzuchaty 98% | [100 osób](https://pubmed.ncbi.nlm.nih.gov/33218537/), [70 osób](https://pubmed.ncbi.nlm.nih.gov/30986304/) (streszczenia) | potwierdzone | Bez zmian. |
| Przepona i biodrowo-lędźwiowy, 42 osoby | [badanie](https://pubmed.ncbi.nlm.nih.gov/36775506/) (streszczenie) | potwierdzone | Bez zmian. |
| Równoległoboczne, 45 osób | [badanie](https://pubmed.ncbi.nlm.nih.gov/33715788/) (streszczenie) | potwierdzone | Bez zmian. |
| Obły większy, 50 osób | [doi](https://doi.org/10.9734/IJMPCR/2016/29294) (opis z wyszukiwarki) | niepewne | Złagodzone: jedno niewielkie badanie. |

## Techniki i oceny metod

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| Podstawa czaszki: „brak przewagi po 4 tygodniach w jednym badaniu” | [Moraska](https://pubmed.ncbi.nlm.nih.gov/25329141/), [przegląd 10 badań](https://pubmed.ncbi.nlm.nih.gov/34537167/) (streszczenia) | poprawione | Podany wynik zabiegu udawanego. |
| We dwoje: ulga tylko po 3 miesiącach, ponad połowa par nie zaczęła | [203 osoby](https://pubmed.ncbi.nlm.nih.gov/38704120/) (streszczenie) | poprawione | Ból mniejszy po 3 i 6 miesiącach, nie zaczęło 45% par. |
| PNF: „najlepiej 60%” | [60 mężczyzn](https://pmc.ncbi.nlm.nih.gov/articles/PMC4540833/) (pełny tekst), [61 osób](https://pubmed.ncbi.nlm.nih.gov/30154610/) (streszczenie) | poprawione | 60% i 100% lepsze niż 20%. |
| Tylna linia: „najlepiej rozciąganie” | [15 badań](https://pmc.ncbi.nlm.nih.gov/articles/PMC13812737/) (pełny tekst) | poprawione | Działały praca rękami i rozciąganie, rolowanie niepewne. |
| INIT: brak wyników, ocena C | [60 osób](https://pubmed.ncbi.nlm.nih.gov/36951194/) (streszczenie) | poprawione | Lepsze niż samo rozciąganie, C na B. |
| Masaż brzucha: „dobrych badań mało” | [35 badań](https://pubmed.ncbi.nlm.nih.gov/41919979/) (streszczenie) | poprawione | Uwaga przypisana starszemu przeglądowi. |
| Ocena A: ucisk punktów, MFR, Stecco, akupresura, Feldenkrais, tuina | [Stecco, 15 badań](https://pubmed.ncbi.nlm.nih.gov/40159109/), [MFR](https://pubmed.ncbi.nlm.nih.gov/34395477/), [akupresura](https://pubmed.ncbi.nlm.nih.gov/33708260/), [Feldenkrais](https://pubmed.ncbi.nlm.nih.gov/25949266/), [tuina](https://pubmed.ncbi.nlm.nih.gov/42002161/) (streszczenia) | poprawione | A na B: wyniki sprzeczne albo bardzo niska pewność. |
| Masaż sportowy: 29 badań, 1012 osób, i 11 badań | [przegląd](https://pubmed.ncbi.nlm.nih.gov/32426160/), [przegląd](https://pubmed.ncbi.nlm.nih.gov/29021762/) (streszczenia) | potwierdzone | Bez zmian. |
| Cyriax: dwa badania, 57 osób | [Cochrane](https://pubmed.ncbi.nlm.nih.gov/25380079/) (streszczenie) | potwierdzone | Bez zmian. |
| Terapia czaszkowo-krzyżowa: sprzeczne podsumowania | [2020](https://pubmed.ncbi.nlm.nih.gov/31892357/), [2024](https://pubmed.ncbi.nlm.nih.gov/38540643/) (streszczenia) | potwierdzone | Bez zmian. |
| Pozycyjne rozluźnianie: pięć badań | [przegląd](https://pubmed.ncbi.nlm.nih.gov/24725782/) (streszczenie) | potwierdzone | Bez zmian. |
| Napnij i puść przy bólu lędźwi: 12 badań | [Cochrane](https://pubmed.ncbi.nlm.nih.gov/25723574/) (streszczenie) | potwierdzone | Bez zmian. |
| ART: dziewięć badań | [przegląd](https://pubmed.ncbi.nlm.nih.gov/34999574/) (streszczenie) | potwierdzone | Bez zmian. |
| Blizna, masaż tajski, Trager | [blizna](https://pubmed.ncbi.nlm.nih.gov/35758338/), [tajski](https://pubmed.ncbi.nlm.nih.gov/27670864/), [Trager](https://pubmed.ncbi.nlm.nih.gov/15478785/) (streszczenia) | potwierdzone | Bez zmian. |

## Sprzęt i gotowe zestawy

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| Skarpety uciskowe lepsze niż udawane skarpety | [24 maratończyków](https://pubmed.ncbi.nlm.nih.gov/24714530/), [9 badań, 158 osób](https://pubmed.ncbi.nlm.nih.gov/42602003/) (streszczenia) | poprawione | To były legginsy i udawany ultradźwięk, a przegląd nie potwierdza ulgi. A na B. |
| Ciepły okład, ocena A | [przegląd](https://pubmed.ncbi.nlm.nih.gov/33493991/) (streszczenie) | poprawione | A na B, badania słabej jakości. |
| Sztywna taśma: 12 mm lepiej niż „udawana taśma” | [Radford 2006](https://pubmed.ncbi.nlm.nih.gov/16895612/) (streszczenie) | poprawione | Porównano z udawanym zabiegiem. |
| Pistolet: gibkość tak, zakwasy nie | [13 badań](https://pubmed.ncbi.nlm.nih.gov/37020441/) (streszczenie), [60 osób](https://pmc.ncbi.nlm.nih.gov/articles/PMC12286022/) (pełny tekst) | potwierdzone | Bez zmian. |
| Bańki: 243 osoby, 81, 90, 37 i 61 osób | [przegląd](https://pubmed.ncbi.nlm.nih.gov/42686168/), [81](https://pubmed.ncbi.nlm.nih.gov/40325704/), [90](https://pubmed.ncbi.nlm.nih.gov/33757719/), [37](https://pubmed.ncbi.nlm.nih.gov/35770601/), [61](https://pubmed.ncbi.nlm.nih.gov/23762355/) (streszczenia) | potwierdzone | Bez zmian. |
| Noże: 46 i 11 badań | [46](https://pubmed.ncbi.nlm.nih.gov/35611579/), [11](https://pubmed.ncbi.nlm.nih.gov/41166736/) (streszczenia) | potwierdzone | Bez zmian, D zostaje. |
| Wałek, guma, buty, TENS | [wałek](https://pubmed.ncbi.nlm.nih.gov/31803517/), [guma](https://pubmed.ncbi.nlm.nih.gov/41416873/), [buty](https://pubmed.ncbi.nlm.nih.gov/39416507/), [TENS](https://pubmed.ncbi.nlm.nih.gov/35144946/) (streszczenia) | potwierdzone | Bez zmian. |
| Zestawy: opis kroku i punkt na modelu | model | poprawione | Trzy kroki wskazywały zły punkt. Wałek kończy się na szerokość dłoni pod kolanem. |

## Punkty modelu do poprawy (modelu nie ruszano)

| Punkt | Co jest nie tak | Propozycja (mm, prawa strona) |
|---|---|---|
| `strzalkowy-1` | 3,9 cm pod głową strzałki, czyli nad nerwem | 3,5–4 cm niżej, z około 300–305. Teraz tekst i model celowo się różnią. |
| `przywodziciel-1` | miejsce na skórze leży na drugim udzie (x = +37) | około (-35, -175, 730), nacisk od przodu |
| `gruszkowaty-2` | tylko 42% linii od kości krzyżowej, powinno być około 67% | x od -122 do -128, z od 836 do 840 |
| `posladkowy-wielki-2` | prosto nad nerwem kulszowym | x około -105, z około 850 |
| `czworoboczny-2` | poniżej grzebienia biodrowego (960 wobec 967) | z od 975 do 980 |
| `czworoboczny-1` | 0,9 cm od końca ostatniego żebra | 1,5–2 cm niżej |
| `ledzwiowy-1` | promień idzie przez mięsień prosty brzucha | x od -70 do -75, lekko do środka (teraz tylko podgląd) |
| kość `potylica` | przesunięta o 15,8 mm w bok | x = 0 |
| etykieta `guz-pietowy` w `kosci.ts` | „Tył pięty”, a miejsce jest na podeszwie | „Spód pięty” |

## Czego nie dało się sprawdzić

- Drugiego niezależnego opisu drogi nie otwarto w całości dla każdego z 96 punktów. Tam, gdzie obok nie ma nic groźnego, oparciem są notatki 01 i 02 oraz model.
- Czasu i siły ucisku dla większości mięśni. Badań dla pojedynczych mięśni zwykle nie ma, więc liczby są praktyką, zawężoną w dół przy nerwach i naczyniach.
- Jak często masaż szyi lub brzucha szkodzi. Są tylko opisy pojedynczych osób.
- Pełnego tekstu badania lędźwiowego większego (40 osób) i badania obłego większego (50 osób).
- Przeglądów australijskich (Bowen, shiatsu, rolfing) i badań maty z kolcami. Sprawdzono tylko notatki 11 i 14.
- Cen sprzętu.

## Płatne prace, które mogłyby coś zmienić

1. Effectiveness of Myofascial Trigger Point Manual Therapy Combined With a Self-Stretching Protocol for the Management of Plantar Heel Pain, J Orthop Sports Phys Ther, 2011, https://doi.org/10.2519/jospt.2011.3504. Zależy: czas i siła ucisku w `gastrocnemius` i `soleus`.
2. Effects of compression at myofascial trigger points in patients with acute low back pain, Eur J Pain, 2015, https://doi.org/10.1002/ejp.694. Zależy: „ucisk bolesnych punktów pomógł bardziej niż ucisk innych miejsc” w `longissimus`.
3. Chronic shoulder pain of myofascial origin, J Manipulative Physiol Ther, 2010, https://doi.org/10.1016/j.jmpt.2010.05.003. Zależy: 62% wobec 18% i dawka w `supraspinatus`.
4. Effects on Neuromuscular Function After Ischemic Compression in Latent Trigger Points in the Gastrocnemius Muscles, J Manipulative Physiol Ther, 2021, https://doi.org/10.1016/j.jmpt.2020.07.015. Zależy: „nie zmieniło gibkości ani sztywności” w `gastrocnemius`.
5. Massage-Induced Brachial Plexus Injury, Phys Ther, 2014, https://doi.org/10.2522/ptj.20130487. Zależy: uzasadnienie, dlaczego nie uciskamy mięśni pochyłych.
