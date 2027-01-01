# Trzy dokumenty przeczytane w pełnym tekście: szyja i kręgosłup

Data: 1.01.2027. Dwa pierwsze dokumenty przeczytano w całości (bez spisów literatury). W trzecim przeczytano zalecenia, rozdziały o przebiegu i rokowaniu, o wykluczaniu poważnych chorób oraz tabelę badań dla bólu szyi z bólem głowy; w pozostałych tabelach sprawdzono tylko wzmianki o masażu. Plików PDF nie ma w repozytorium.

| Skrót | Dokument | Rodzaj |
|---|---|---|
| R | Rushton i in. 2023, ramy IFOMPT dla szyi, [10.2519/jospt.2022.11147](https://doi.org/10.2519/jospt.2022.11147) | stanowisko ekspertów, 22 organizacje krajowe |
| F | Finucane i in. 2020, objawy alarmowe kręgosłupa, [10.2519/jospt.2020.9971](https://doi.org/10.2519/jospt.2020.9971) | stanowisko ekspertów, 100 osób z 19 krajów |
| B | Blanpied i in. 2017, wytyczne bólu szyi, [10.2519/jospt.2017.0302](https://doi.org/10.2519/jospt.2017.0302) | wytyczne, badania do sierpnia 2016 |

## Co się potwierdziło

- Najwięcej mówi wywiad. Testów pozycyjnych tętnicy kręgowej nie zaleca się (R). W aplikacji ich nie ma.
- Brak czynników ryzyka nie wyklucza choroby tętnic (R).
- Nowy ból szyi lub głowy „inny niż wszystkie” wymaga dużej czujności (R). Jest w `g-uraz-glowa`.
- Krańcowy obrót i odgięcie szyi to ustawienia do unikania u osób z ryzykiem (R). Aplikacja unika ich u wszystkich.
- Pojedynczy objaw alarmowy rzadko coś przesądza (F), a dowody dla większości objawów są słabe.
- Ćwiczenia szyi i łopatek przy bólu głowy od szyi (B).

## Czego brakowało i co zmieniono

| Ustalenie | Źródło | Zmiana |
|---|---|---|
| Objawy rozwarstwienia mogą dochodzić przez kilka dni (przypadek B: 7 dni po wypadku), a pytanie mówiło tylko „nagle” | R | `g-udar`: także „w ciągu kilku dni razem z bólem szyi” |
| Trudność w połykaniu u 26% osób z rozwarstwieniem tętnicy kręgowej, nudności lub wymioty u 26–30% | R, tab. 6 i 7 | dopisane do `g-udar` i listy 112 |
| Zawroty i wymioty w trakcie pracy przy szyi: należało wezwać pogotowie, a terapeuta wrócił do masażu (przypadek F) | R | `NECK_STOP` w każdym kroku zestawu przy szyi i głowie; lista „Przerwij od razu” |
| Drobny uraz też się liczy: „strzyknięcie” w szyi przy zderzeniu (przypadek F) | R | mocne szarpnięcie szyją w `g-uraz-glowa` |
| Uraz szyi od 65. roku życia wymaga zdjęcia według reguły kanadyjskiej | B, zał. H (schemat na str. A81) | dopisane do `g-uraz-glowa` |
| Po wykluczeniu złamania: szybki powrót do zwykłych zajęć, mało kołnierza | B, zalecenie B | dopisane do `g-uraz-glowa` |
| Ból przechodzący z jednej nogi na obie zwiększa ryzyko zespołu ogona końskiego; zaburzenia wzwodu na liście objawów | F, tab. 3 i 4 | `g-ogon-konski`, lista 112 |
| Złamanie kręgu po potknięciu lub podniesieniu czegoś; ryzyko: wiek, sterydy ponad 3 miesiące, dawne złamanie kręgu, wczesna menopauza, palenie, alkohol | F, tab. 8 | `g-uraz-tulow`, lista „dziś” |
| Ból opasujący tułów, brak możliwości leżenia płasko | F, tab. 9 i 14 | `g-powazna-choroba`, lista „ten tydzień” |
| Zakażenie kręgosłupa: gorączki nie ma około połowa osób; ryzyko po zakażeniu i operacji | F, tab. 18 i 19 | `g-powazna-choroba` |
| Chudnięcie istotne od 5% w pół roku; ból nocny mniej niepokoi, gdy po zmianie pozycji da się zasnąć | F, tab. 14 | podpowiedź pod `g-powazna-choroba` |
| Ból szyi poprawia się najszybciej w pierwszych tygodniach (bez urazu: 6,5 tygodnia), potem często nawraca | B | czas w `g-sztywny-kark` i `g-trapez` |
| Przy świeżym sztywnym karku ruch i ćwiczenia łopatek od początku | B, zalecenie B | `g-sztywny-kark` |
| Ból głowy od szyi z objawami szczęki: praca także nad szczęką dała więcej (poziom IV) | B, tab. 9 | dodatek „Szczęka może się dokładać” |

## Świadome różnice

- F dopuszcza próbę terapii u osoby po nowotworze, gdy ból jest znany i nie narasta. Aplikacja każe najpierw zadzwonić do lekarza, bo nie ma tu badania przez specjalistę.
- F przy bólu schodzącym do obu nóg bez innych objawów zaleca obserwację i plan na wypadek pogorszenia. Aplikacja wysyła na SOR, bo amator nie oceni siły, odruchów i czucia.
- B nie wymienia samego masażu wśród zaleceń. Aplikacja mówi to wprost w „Skąd to wiem”.

## Liczby warte zapamiętania (R)

- Rozwarstwienie tętnicy kręgowej w całej populacji: 0,75–2,9 na 100 000 osób. W związku z zabiegami przy szyi: około 0,4–5 na 100 000 pacjentów.
- Niedawny uraz u 40–64% osób z rozwarstwieniem, migrena u 23%, niedawna infekcja u 22%. To częstości wśród chorych, a nie ryzyko.
