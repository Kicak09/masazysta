# Weryfikacja: głowa, szyja, bark, ręka, plecy, brzuch i inne sporty

Zakres: `src/data/conditions-gora.ts` i `src/data/conditions-sport.ts`. Data: 30.12.2026.
„Pełny tekst” oznacza, że sprawdzone zostały właściwe fragmenty pełnego tekstu (wyniki, tabele), „streszczenie” samo streszczenie.

## Co mogło zaszkodzić

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| Ucisk mięśnia z boku szyi (MOS) 30–60 s na drugiej osobie | [udar po masażu własnej szyi, 58 lat, nierozpoznane zwężenie tętnicy](https://pmc.ncbi.nlm.nih.gov/articles/PMC7901106/) (pełny tekst), [udar po masażerze szyi](https://pubmed.ncbi.nlm.nih.gov/39396658/) (streszczenie) | usunięte | `mos-1` i `mos-2` zniknęły z pracy rękami w `g-glowa-mos` i `g-szyjnopochodny`. Praca na tym mięśniu: fizjoterapeuta. Krótki test własną ręką został, z ostrzejszą listą wykluczeń. |
| Zgięcie i obrót głowy wykonywane przez drugą osobę (test) | [przegląd testów bólu głowy](https://pmc.ncbi.nlm.nih.gov/articles/PMC6710620/) (pełny tekst) | poprawione | Osoba obraca głowę sama, dłonie tylko podtrzymują. Opis trafności: 7–9 na 10, bardzo niska pewność. Waga 4/−3 na 3/−2. |
| Świeży kręcz szyi można od razu masować | [rozwarstwienie tętnicy kręgowej po masażu „strzykniętego” karku, 30 lat](https://pubmed.ncbi.nlm.nih.gov/29653277/) (streszczenie) | poprawione | `tellApart`: silny, nieznany dotąd ból jednej strony szyi to 112, nie masaż. Tak samo mówi `g-naczynia`. |
| Leżenie na piłce pod czaszką 2–3 minuty | brak źródeł bezpieczeństwa, model: punkt 7 mm od strefy tętnicy kręgowej | poprawione | Zamiast piłki zwinięty ręcznik. |
| Praca przy lędźwiach blisko nerki | [zawał nerki po głębokim masażu lędźwi, 50 lat](https://pmc.ncbi.nlm.nih.gov/articles/PMC12920239/) (pełny tekst), [krwiak wokół nerki po fotelu masującym](https://pubmed.ncbi.nlm.nih.gov/43121393/) (streszczenie; osoba dializowana, więc bardziej narażona) | poprawione | Limit 3/10 przy ostatnich żebrach, piłka tylko miękka i tuż nad miednicą, 30 s. |
| Po przeproście łokcia można masować biceps i przedramię po 72 h | [kostnienie po masażu urazu łokcia 1](https://pubmed.ncbi.nlm.nih.gov/25436075/), [2](https://pubmed.ncbi.nlm.nih.gov/39381278/) (streszczenia) | usunięte | Brak masażu także w kolejnych tygodniach, decyduje lekarz lub fizjoterapeuta. |
| Ostra ciasnota: „ułóż kończynę wygodnie” | [przegląd 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4110398/) (pełny tekst) | poprawione | Na wysokości serca, nie wyżej. Granica około 6 godzin potwierdzona. |

## Liczby i dowody: głowa i szyja

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| 56 osób: masaż lepszy niż zabieg pozorowany | [Moraska 2015](https://pubmed.ncbi.nlm.nih.gov/25329141/) (streszczenie) | poprawione | Liczba bólów głowy spadła tak samo jak po zabiegu pozorowanym. Lepsza była tylko własna ocena. A na B. |
| Zbiorcza analiza: rzadsze bóle głowy i migreny | [Falsiroli Maistrello 2018](https://pubmed.ncbi.nlm.nih.gov/29740386/) (streszczenie) | potwierdzone | Dodana wielkość efektu i bardzo niska pewność. |
| Leki przeciwbólowe 10 i więcej dni | [NICE CG150](https://www.nice.org.uk/guidance/cg150/chapter/Recommendations) (pełny tekst) | poprawione | 10 dni dla tryptanów, opioidów i leków złożonych, 15 dla zwykłych. Dodane czerwone flagi: ból zależny od pozycji, nowotwór, słaba odporność. |
| „Dwa bardzo małe badania” ucisku MOS | [19 osób](https://pubmed.ncbi.nlm.nih.gov/29037651/), [20](https://pubmed.ncbi.nlm.nih.gov/23845200/), [29](https://pubmed.ncbi.nlm.nih.gov/31815684/) (streszczenia) | poprawione | Trzy badania, 19–29 osób, specjaliści, tylko ból szyjnopochodny. `g-glowa-mos` i `g-szyjnopochodny` B na C, bo tego mięśnia już tu nie uciskamy. |
| Masaż karku i mięśni pod czaszką w bólu szyjnopochodnym | [84 osoby](https://pmc.ncbi.nlm.nih.gov/articles/PMC9819355/) (pełny tekst), [41 badań, 2026](https://pubmed.ncbi.nlm.nih.gov/41569783/) (streszczenie) | poprawione | Masaż słabszy niż mobilizacja u fizjoterapeuty, sam masaż mało skuteczny. Dopisane w `evNote`. |
| Ćwiczenia szyi w bólu napięciowym i szyjnopochodnym | [OPTIMa](https://pubmed.ncbi.nlm.nih.gov/30707486/), [trening siłowy, 60 osób](https://pubmed.ncbi.nlm.nih.gov/28750588/) (streszczenia) | potwierdzone, z zastrzeżeniem | Sam trening siłowy nie był lepszy niż ergonomia, dlatego w `fix` zostają oba. |
| Migrena: 4 z 5 odpowiedzi „tak” | [JAMA 2006](https://pubmed.ncbi.nlm.nih.gov/16968852/) (streszczenie) | potwierdzone | Bez zmian (iloraz 24, ale szeroki przedział 1,5–388). |
| Ból szczęki przy żuciu ważniejszy niż tkliwa skóra głowy | [przegląd 68 badań](https://pmc.ncbi.nlm.nih.gov/articles/PMC7432275/) (pełny tekst) | potwierdzone | Bez zmian (4,9 wobec 1,85). |
| Szyna na ból szczęki | [wytyczne BMJ](https://pubmed.ncbi.nlm.nih.gov/38101929/), [Riley 2020](https://pubmed.ncbi.nlm.nih.gov/32060462/) (streszczenia) | poprawione | Szyna chroni zęby, bólu nie zmniejszała. |
| Ucisk żwacza: ocena B | [wytyczne BMJ](https://pubmed.ncbi.nlm.nih.gov/38101929/), [analiza sieciowa](https://pubmed.ncbi.nlm.nih.gov/38101924/), [50 osób](https://pubmed.ncbi.nlm.nih.gov/33411952/) (streszczenia) | poprawione | B na A: silne zalecenie ucisku punktów przy bólu przewlekłym. Dopisane, że to praca terapeuty i że dodatek do ćwiczeń nic nie dał. |
| 40–64% rozwarstwień po urazie | [Thomas 2011](https://pubmed.ncbi.nlm.nih.gov/21256072/) (streszczenie) | poprawione | 64% z 47 osób, uraz drobny, w tym zabiegi ręczne. Dolnej liczby nie udało się potwierdzić. |
| Dźwigacz łopatki: dwa badania, szybka poprawa, ocena A | [60 studentów](https://pubmed.ncbi.nlm.nih.gov/31060367/) (streszczenie), [80 osób](https://pmc.ncbi.nlm.nih.gov/articles/PMC10573879/) (pełny tekst) | poprawione | Żadne nie miało grupy bez leczenia i żadne nie dotyczyło kręczu. `g-sztywny-kark` A na C, `g-lopatka-z-szyi` B na C. |
| Trapez: 15 badań, umiarkowane dowody | [Cagnie 2015](https://pubmed.ncbi.nlm.nih.gov/25768071/), [Cochrane 2024](https://pubmed.ncbi.nlm.nih.gov/38415786/), [228 osób](https://pubmed.ncbi.nlm.nih.gov/24615306/) (streszczenia) | poprawione | Dopisane: zabiegi 30-minutowe nie lepsze niż czekanie. A na B. |
| Brak objawów przy napięciu nerwu mocno wyklucza korzeń | [metaanaliza 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13088722/) (pełny tekst) | poprawione | Pojedynczy test: czułość 0,70, swoistość 0,71. Mocno wyklucza dopiero zestaw czterech testów. |
| Korzeń szyjny: `fix` puste | [przebieg choroby](https://pubmed.ncbi.nlm.nih.gov/24614255/) (streszczenie) | poprawione | Dodany ruch w zakresie bez objawów i czas 4–6 miesięcy. |
| Zakrzep żyły ręki: zator u 7–20% | [przegląd](https://pmc.ncbi.nlm.nih.gov/articles/PMC3899898/) (pełny tekst) | poprawione | 6–15% leczonych samymi lekami przeciwkrzepliwymi. |
| Szyja pływaka: ocena B bez badań w tej grupie | brak badań | poprawione | B na C. |

## Bark, łokieć, dłoń

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| Stożek: ćwiczenia „leczą ścięgno”, ocena A | [van den Dolder](https://pubmed.ncbi.nlm.nih.gov/22844035/), [Cochrane 2016](https://pubmed.ncbi.nlm.nih.gov/27283590/), [JOSPT 2025](https://pubmed.ncbi.nlm.nih.gov/40165544/) (streszczenia) | poprawione | Ćwiczenia to pierwszy wybór, ale efekt jest niewielki. A na B. |
| Bolesny łuk, opór na zewnątrz | [JAMA 2013](https://pubmed.ncbi.nlm.nih.gov/23982370/), [Michener 2009](https://pubmed.ncbi.nlm.nih.gov/19887215/) (streszczenia) | potwierdzone | Dopisane, że drugi wynik pochodzi z 55 osób. |
| Test bicepsa omija dwie trzecie | [152 osoby](https://pubmed.ncbi.nlm.nih.gov/15007311/) (streszczenie) | potwierdzone | Czułość 32%. |
| 77% z punktami w podgrzebieniowym, poprawa poniżej ważnej różnicy | [Bron 2011a](https://pubmed.ncbi.nlm.nih.gov/21711512/) (streszczenie), [Bron 2011b](https://pmc.ncbi.nlm.nih.gov/articles/PMC3039607/) (pełny tekst) | potwierdzone | Bez zmian. |
| Zamrożony bark: `fix` puste | [65 badań](https://pubmed.ncbi.nlm.nih.gov/33326025/), [UK FROST](https://pubmed.ncbi.nlm.nih.gov/33010843/) (streszczenia) | poprawione | Dodany wczesny zastrzyk sterydu i ćwiczenia w domu. |
| Piersiowy mniejszy cofa barki | [59 osób](https://pubmed.ncbi.nlm.nih.gov/38363078/) (streszczenie) | poprawione | 5 mm wobec 2 mm po samym dotyku. |
| Łokieć tenisisty: ćwiczenia leczą, test 9 na 10 | [Cochrane 2024](https://pubmed.ncbi.nlm.nih.gov/38802121/), [Coombes 2013](https://pubmed.ncbi.nlm.nih.gov/23385272/), [przegląd testów](https://pubmed.ncbi.nlm.nih.gov/33814224/) (streszczenia) | poprawione | Mała ulga, która się nie utrzymuje. Dodane ostrzeżenie przed zastrzykiem sterydu (nawrót 54% wobec 12%). Waga testu 4/−4 na 4/−3. |
| Cieśń: „odczuwana poprawa u 67% osób” | [Hains 2010](https://pubmed.ncbi.nlm.nih.gov/20808615/) (streszczenie) | poprawione | 67% to średnia ocena poprawy, nie odsetek osób. Ten sam zapis w innym pliku jest poprawny. |
| Cieśń: orteza jako całe leczenie | [Cochrane 2023](https://pubmed.ncbi.nlm.nih.gov/36848651/), [INSTINCTS](https://pubmed.ncbi.nlm.nih.gov/30343858/), [AAOS 2024, omówienie](https://pubmed.ncbi.nlm.nih.gov/42970225/) (streszczenia) | poprawione | Efekt ortezy mały. Dodany zastrzyk i rozmowa o zabiegu. |
| Test zgiętych nadgarstków 7 na 10 i 2 na 10 | [67 publikacji](https://pmc.ncbi.nlm.nih.gov/articles/PMC10446104/) (pełny tekst) | potwierdzone | Bez zmian. |
| De Quervain: test i leczenie | [test, 100 osób](https://pubmed.ncbi.nlm.nih.gov/23340762/), [30 badań](https://pubmed.ncbi.nlm.nih.gov/37889490/) (streszczenia) | poprawione | Dodany zastrzyk z ortezą na 3–4 tygodnie. Test opisany jako jedno badanie. |
| Dołek przy kciuku wychwytuje 9 na 10 złamań | [metaanaliza](https://pubmed.ncbi.nlm.nih.gov/33620933/) (streszczenie) | potwierdzone | Czułość 0,93. |
| Kaletka łokcia: gorączka u 20–38% | [przegląd](https://pubmed.ncbi.nlm.nih.gov/26577126/) (streszczenie) | poprawione | 38%. |

## Plecy i brzuch

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| Masaż w bólu krzyża, ocena A | [Cochrane 2015](https://pubmed.ncbi.nlm.nih.gov/26329399/), [63 osoby](https://pubmed.ncbi.nlm.nih.gov/25808188/) (streszczenia), [NICE NG59](https://www.nice.org.uk/guidance/ng59/chapter/Recommendations) (pełny tekst) | poprawione | A na B. Autorzy przeglądu mają „bardzo małe zaufanie”, NICE dopuszcza masaż tylko z ćwiczeniami. |
| Najlepsza ochrona przed nawrotem | [WalkBack 2024, 701 osób](https://pubmed.ncbi.nlm.nih.gov/38908392/) (streszczenie) | poprawione | Dodany marsz: 208 wobec 112 dni do nawrotu. |
| Co pomaga od razu | [Cochrane, ciepło](https://pubmed.ncbi.nlm.nih.gov/16641776/) (streszczenie) | poprawione | Ciepło zamiast leżenia z łydkami na krześle. |
| Rwa: `fix` puste | [NICE NG59](https://www.nice.org.uk/guidance/ng59/chapter/Recommendations) (pełny tekst), [ATLAS, 609 osób](https://pubmed.ncbi.nlm.nih.gov/29174459/) (streszczenie) | poprawione | Dodany ruch, dalszy plan u lekarza i rokowanie (55% po roku). |
| Unoszenie nogi rzadko omija korzeń | [Cochrane 2010](https://pubmed.ncbi.nlm.nih.gov/20166095/) (streszczenie) | poprawione | To prawda w szpitalach, w przychodni omija częściej. |
| Cofanie się bólu przemawia za krążkiem | [przegląd testów](https://pubmed.ncbi.nlm.nih.gov/17566796/) (streszczenie) | potwierdzone | Iloraz 2,8. |
| 8% zawałów z tkliwą klatką | [metaanaliza](https://pubmed.ncbi.nlm.nih.gov/18307844/) (streszczenie) | potwierdzone | Bez zmian. |
| Między łopatkami: 45 osób | [badanie](https://pubmed.ncbi.nlm.nih.gov/33715788/) (streszczenie) | potwierdzone | Bez zmian. |
| Napięcie brzucha wskazuje ścianę | [przegląd 2002](https://pubmed.ncbi.nlm.nih.gov/12003414/) (streszczenie) | potwierdzone | Bez zmian. |

## Inne sporty

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| Ciemny mocz u połowy chorych | [przegląd](https://pubmed.ncbi.nlm.nih.gov/37318587/) (streszczenie) | poprawione | Pełny zestaw trzech objawów ma około 10%. |
| Rabdomioliza po masażu i pistolecie | [opis przypadku](https://pubmed.ncbi.nlm.nih.gov/33156927/) (streszczenie) | potwierdzone | Bez zmian. |
| Stłuczone udo, 47 osób | [Aronen](https://pubmed.ncbi.nlm.nih.gov/17016112/) (streszczenie) | potwierdzone | Bez zmian. |
| Ciężkie wyciskanie, 19 razy | [262 i 227 mężczyzn](https://pubmed.ncbi.nlm.nih.gov/27550324/) (streszczenie) | potwierdzone | Bez zmian. |
| Ręka w poprzek klatki | [Chronopoulos](https://pubmed.ncbi.nlm.nih.gov/15090381/) (streszczenie) | potwierdzone | Bez zmian. |
| Kręgoszczelina u 7–21% | [przegląd](https://pubmed.ncbi.nlm.nih.gov/36045696/) (streszczenie) | poprawione | Liczba usunięta, bo pochodziła z przekazu z drugiej ręki. |
| 30% siatkarzy plażowych; 11° i 5° | [84 zawodników](https://pubmed.ncbi.nlm.nih.gov/19359418/), [35 zawodników](https://pubmed.ncbi.nlm.nih.gov/24567849/) (streszczenia) | potwierdzone | Bez zmian. |
| Mięsień glistowaty, 60 osób | [opis serii](https://pubmed.ncbi.nlm.nih.gov/29591320/) (streszczenie) | potwierdzone | Bez zmian. |
| Ciasnota przedramienia: przegląd o masażu | [przegląd](https://pubmed.ncbi.nlm.nih.gov/27172084/) (streszczenie) | poprawione | Przegląd dotyczył podudzia, nie przedramienia. |
| Żebro wioślarza 48 i 60 dni | [kadra Australii](https://pubmed.ncbi.nlm.nih.gov/31959675/) (streszczenie) | poprawione | 57 i 69 dni, liczby sprawdzone. |
| Wyprost łokcia, 1740 osób | [Appelboam](https://pubmed.ncbi.nlm.nih.gov/19066257/) (streszczenie) | potwierdzone | Bez zmian. |
| Duszenia: 10 przypadków | [seria](https://pubmed.ncbi.nlm.nih.gov/35934648/) (streszczenie) | potwierdzone | Usunięte „80% z bólem”, źródło z drugiej ręki. |
| Kciuk 8% urazów narciarzy | [1593 osoby](https://pubmed.ncbi.nlm.nih.gov/24138836/) (streszczenie) | poprawione | Dopisane, że to jedna przychodnia. |
| Kije na Snowdon | [37 osób](https://pubmed.ncbi.nlm.nih.gov/20473229/) (streszczenie) | potwierdzone | Bez zmian. |
| Porażenie plecakowe: 80% w 9 miesięcy | [38 rekrutów](https://pubmed.ncbi.nlm.nih.gov/21429232/) (streszczenie) | potwierdzone | Bez zmian. |
| Trzaskające biodro 7,5% z 653 | [badanie](https://pmc.ncbi.nlm.nih.gov/articles/PMC4555490/) (pełny tekst) | poprawione | To tancerze z dolegliwościami, w jednej poradni. „Prawie połowa” bez źródła, usunięte. |
| Zakwasy: masaż i ciepło | [11 badań](https://pubmed.ncbi.nlm.nih.gov/29021762/), [29 badań](https://pubmed.ncbi.nlm.nih.gov/32426160/), [ciepło, 32 badania](https://pubmed.ncbi.nlm.nih.gov/33493991/) (streszczenia) | potwierdzone | Ocena A zostaje. |

## Czego nie dało się sprawdzić

- Masaż przedramienia u 30 wspinaczy: tylko streszczenie konferencyjne, nie ma go w PubMed. Zdanie zostało, bo mówi o braku efektu.
- Obły większy, 50 osób: plik uczelni w Saragossie i czasopismo spoza PubMed, niedostępne stąd.
- Zakaz masażu stłuczenia według AAOS: strona zablokowana w tej sesji. Rada jest ostrożna, więc została.
- Termin badania przy zapaleniu tętnicy skroniowej (ten sam dzień, najpóźniej 3 dni robocze): wytyczne BSR nie mają streszczenia, zgadza się tylko z notatką 05.
- Trafność testów: opór zginaczy nadgarstka, kartka między palcami, sztywny bark w rękach amatora, wszystkie testy z pliku sportowego opisane jako „dokładności nie znamy”.
- Granica 50 lat w teście mięśnia z boku szyi to ostrożność, nie próg z badań.

## Prace za opłatą, których pełny tekst coś by rozstrzygnął

1. Management of chronic pain associated with temporomandibular disorders: a clinical practice guideline, BMJ, 2023, https://doi.org/10.1136/bmj-2023-076227. Zależy od niej ocena A i pierwsze zdanie `evNote` w `g-zuchwa`.
2. Rotator Cuff Tendinopathy Diagnosis, Nonsurgical Medical Care, and Rehabilitation, J Orthop Sports Phys Ther, 2025, https://doi.org/10.2519/jospt.2025.13182. Zależy: „Wytyczne stawiają ćwiczenia na pierwszym miejscu” i dawka ćwiczeń w `g-stozek`.
3. Neck Pain: Revision 2017, J Orthop Sports Phys Ther, 2017, https://doi.org/10.2519/jospt.2017.0302. Zależą: `fix` w `g-sztywny-kark` i `g-korzen-szyjny`.
4. Lateral Elbow Pain and Muscle Function Impairments, J Orthop Sports Phys Ther, 2022, https://doi.org/10.2519/jospt.2022.0302. Zależą: ćwiczenia i dawka w `g-lokiec-tenisisty`.
5. Effects of compression at myofascial trigger points in patients with acute low back pain, Eur J Pain, 2016, https://doi.org/10.1002/ejp.694. Zależy: zdanie o 63 osobach w `g-krzyz`. Streszczenie nie podaje wielkości efektu.
