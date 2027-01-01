# Weryfikacja: bezpieczeństwo

Zakres: `src/data/gates.ts`, `src/data/zones.ts`, `STOP_SIGNALS` i `PRESSURE_SCALE`, `CRISIS` i `GROUNDING`, a także pilność i zakaz masażu we wszystkich czterech plikach `conditions-*.ts`. Data: 30.12.2026.

„Pełny tekst” oznacza, że przeczytane zostały właściwe fragmenty całego dokumentu. „Streszczenie” oznacza samo streszczenie. „Wyszukiwarka” oznacza wyciąg z wyników, bo strony nie dało się otworzyć. Pełny tekst: 18 wytycznych NICE i 10 artykułów. Reszta badań to streszczenia.

## Najważniejszy wynik

- 83 groźne sytuacje, opowiedziane słowami amatora, przeszły przez silnik apki (`tests/bezpieczenstwo.test.ts`). Właściwe pytanie bezpieczeństwa pada w 83 na 83, a „tak” zawsze zamyka pracę rękami.
- Gdy ktoś na wszystkie pytania odpowie „Nic z tego”, praca rękami zostaje otwarta w 6 na 83. W 3 z nich nie ma nawet ostrzeżenia: czad, Achilles po antybiotyku i pęknięta szyjka kości udowej opisana jako „naciągnięta pachwina”.
- W takiej sytuacji 34 na 83 dostaje pilność łagodniejszą, niż trzeba. Pilność opiera się więc głównie na szczerej odpowiedzi na pytania.
- Zmiany do wprowadzenia (E1–E5 i C1–C8) są niżej. Kopia silnika z E1–E5, C2 i C5 przechodzi wszystkie winiety i 32 testy z `tests/triage.test.ts`. Zostają tylko dwa sprawdzenia tekstu, które naprawią C1 i C3.

## Pytania bezpieczeństwa

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| Zawał: ucisk, duszność, poty | [NICE CG95](https://www.nice.org.uk/guidance/cg95/chapter/Recommendations) (pełny tekst), [objawy zawału](https://pubmed.ncbi.nlm.nih.gov/15336583/) (streszczenie) | poprawione | Dodany ból przy wysiłku, który puszcza w spoczynku, próg 15 minut i kaszel z krwią. Pytanie pada też przy brzuchu, boku barku, tyle ramienia i przodzie szyi. |
| Udar: twarz, mowa, ręka | [NICE NG128](https://www.nice.org.uk/guidance/ng128/chapter/Recommendations), [NICE NG240](https://www.nice.org.uk/guidance/ng240/chapter/Recommendations) (pełne teksty) | poprawione | Pełna lista objawów w samym pytaniu. Dzwoń także wtedy, gdy objawy minęły. Zapamiętaj godzinę. |
| Czad jako przyczyna bólu głowy | [badanie 1987](https://pubmed.ncbi.nlm.nih.gov/3580051/), [domownicy z objawami](https://pubmed.ncbi.nlm.nih.gov/3407653/) (streszczenia) | brakowało | Nowe pytanie `g-czad`. |
| Rozwarstwienie i tętniak aorty | [NICE NG156](https://www.nice.org.uk/guidance/ng156/chapter/Recommendations) (pełny tekst), [osoby dźwigające ciężary](https://pubmed.ncbi.nlm.nih.gov/33353985/) (streszczenie) | poprawione | Wystarcza jeden objaw, nie wszystkie naraz. Pytanie pada też przy klatce, między łopatkami i w podbrzuszu. |
| Ostry brzuch, ciąża poza macicą | [NICE NG126](https://www.nice.org.uk/guidance/ng126/chapter/Symptoms-and-signs-of-ectopic-pregnancy-and-initial-assessment) (pełny tekst) | brakowało | Nowe pytanie `g-brzuch`, także przy czubku barku. |
| Zespół ogona końskiego | [NICE NG127](https://www.nice.org.uk/guidance/ng127/chapter/Recommendations-for-adults-aged-over-16) (pełny tekst), [trafność objawów](https://pubmed.ncbi.nlm.nih.gov/31132655/) (streszczenie) | poprawione | Dodane czucie przy seksie i drętwienie obu nóg. Pojedyncze objawy łapią tylko 19–43% przypadków, dlatego pytanie wymienia ich kilka. |
| Skręt jądra: „do 6 godzin” | [przegląd](https://pubmed.ncbi.nlm.nih.gov/28953100/) (streszczenie) | poprawione | Do 6 godzin udaje się uratować około 97%, po 7–12 godzinach 79%. Tekst nie sugeruje już, że później nie warto jechać. |
| Ostra ciasnota mięśni | [trafność objawów](https://pubmed.ncbi.nlm.nih.gov/12352566/), [przegląd](https://pubmed.ncbi.nlm.nih.gov/37053115/) (streszczenia), [NICE NG37](https://www.nice.org.uk/guidance/ng37/chapter/Recommendations) (pełny tekst) | poprawione | Nie trzeba czekać na bladość i drętwienie. |
| Zakrzep w nodze | [NICE NG158](https://www.nice.org.uk/guidance/ng158/chapter/Recommendations) (pełny tekst), [sportowcy](https://pubmed.ncbi.nlm.nih.gov/31241786/) (streszczenie), [zatory po masażu](https://pmc.ncbi.nlm.nih.gov/articles/PMC7178622/) (pełny tekst) | poprawione | Dodane czynniki ryzyka i ból bez obrzęku. U sportowców 53% zakrzepów wzięto najpierw za coś innego. |
| Zakrzep w ręce | [przegląd sportowców](https://pubmed.ncbi.nlm.nih.gov/32868012/) (streszczenie) | potwierdzone | Dodane niezdarne dłonie i chwiejny chód (ucisk rdzenia). |
| Uraz głowy i szyi | [NICE NG232](https://www.nice.org.uk/guidance/ng232/chapter/Recommendations), [NICE NG41](https://www.nice.org.uk/guidance/ng41/chapter/Recommendations) (pełne teksty), [duszenia](https://pubmed.ncbi.nlm.nih.gov/35934648/) (streszczenie) | poprawione | Kryteria 112 według wytycznych. Nagły nowy ból jednej strony szyi i głowy także bez urazu. |
| Uraz kolana | [reguła z Pittsburgha](https://pubmed.ncbi.nlm.nih.gov/8060409/), [porównanie reguł](https://pubmed.ncbi.nlm.nih.gov/23399332/) (streszczenia), [NICE NG38](https://www.nice.org.uk/guidance/ng38/chapter/Recommendations) (pełny tekst) | poprawione | Wiek ponad 50 lat, brak uniesienia prostej nogi i kolano, które samo wróciło na miejsce. |
| Uraz kostki: 4 kroki i kość | [reguły z Ottawy](https://pubmed.ncbi.nlm.nih.gov/27884861/) (streszczenie) | potwierdzone | Poprawione zdanie o opadającej stopie. |
| Wyprost łokcia po urazie | [1740 osób](https://pmc.ncbi.nlm.nih.gov/articles/PMC2600962/) (streszczenie) | potwierdzone | Dodane do pytania o rękę. Test wykrywa około 97% złamań. |
| Kość łódeczkowata | [przegląd testów](https://pubmed.ncbi.nlm.nih.gov/25091335/) (streszczenie), [NICE NG38](https://www.nice.org.uk/guidance/ng38/chapter/Recommendations) (pełny tekst) | brakowało | Nowe pytanie `g-lodeczkowata`. |
| Zapalenie tętnicy skroniowej | [przegląd 68 badań](https://pmc.ncbi.nlm.nih.gov/articles/PMC7432275/) (streszczenie), [NICE CG150](https://www.nice.org.uk/guidance/cg150/chapter/Recommendations) (pełny tekst) | poprawione | Dodane widzenie i sztywne barki. |
| Oko | [NICE CG150](https://www.nice.org.uk/guidance/cg150/chapter/Recommendations) (pełny tekst), [oderwanie siatkówki](https://pubmed.ncbi.nlm.nih.gov/19934426/) (streszczenie) | poprawione | Dodane podwójne widzenie, błyski, męty i zasłona. |
| Szyjka kości udowej | [przegląd](https://pubmed.ncbi.nlm.nih.gov/35077440/) (streszczenie) | poprawione | Więcej miejsc bólu. Zwykłe zdjęcie często nic nie pokazuje, dlatego tekst każe zapytać o rezonans. |
| Nastolatek, który utyka | [złuszczenie i ból kolana](https://pubmed.ncbi.nlm.nih.gov/15060261/) (streszczenie), [NICE NG12](https://www.nice.org.uk/guidance/ng12/chapter/Recommendations-organised-by-symptom-and-findings-of-primary-care-investigations) (pełny tekst) | poprawione | Pytanie pada przy biodrze, udzie i kolanie. Dodany ból kości co noc i rosnący guz, zdjęcie w 48 godzin. |
| Rozpad mięśni | [przegląd](https://pubmed.ncbi.nlm.nih.gov/36877581/) (streszczenie) | poprawione | Jasny mocz niczego nie wyklucza. Dodany pośladek, klatka, bark i przedramię. |
| Zakażony staw | [JAMA 2007](https://pubmed.ncbi.nlm.nih.gov/17405973/), [późniejsza seria](https://pubmed.ncbi.nlm.nih.gov/27286047/) (streszczenia), [NICE NG65](https://www.nice.org.uk/guidance/ng65/chapter/Recommendations) (pełny tekst) | poprawione | Gorączki często nie ma, więc gorący staw to SOR także bez niej. |
| Półpasiec: lek w 3 dni | [przegląd](https://pubmed.ncbi.nlm.nih.gov/29431387/) (streszczenie) | potwierdzone | Dodane do pytania o zakażenie. |
| Stopa przy cukrzycy | [NICE NG19](https://www.nice.org.uk/guidance/ng19/chapter/Recommendations) (pełny tekst), [stopa Charcota](https://pubmed.ncbi.nlm.nih.gov/23529463/) (streszczenie) | brakowało | Nowe pytanie `g-cukrzyca-stopa`. |
| Pęknięcia zmęczeniowe | [przegląd](https://pubmed.ncbi.nlm.nih.gov/26972260/), [testy stopy i goleni](https://pmc.ncbi.nlm.nih.gov/articles/PMC8404772/) (streszczenia) | poprawione | Nazwane miejsca, które goją się najtrudniej. Bez sprawdzania podskokami. |
| Antybiotyk i ścięgno | [ostrzeżenie EMA](https://www.ema.europa.eu/en/news/disabling-potentially-permanent-side-effects-lead-suspension-or-restrictions-quinolone-fluoroquinolone-antibiotics) (wyszukiwarka), [czas do uszkodzenia](https://pubmed.ncbi.nlm.nih.gov/11409663/) (streszczenie) | poprawione | „W ostatnich miesiącach” zamiast tygodni. Trwające leczenie: telefon do lekarza przed kolejną dawką. |
| Nowotwór i ból kręgosłupa | [NICE NG234](https://www.nice.org.uk/guidance/ng234/chapter/Recommendations) (pełny tekst) | poprawione | Telefon do lekarza tego samego dnia, a nie w ciągu tygodnia. |
| Ciąża i połóg | [zatory po masażu](https://pmc.ncbi.nlm.nih.gov/articles/PMC7178622/) (pełny tekst), [bóle głowy w ciąży](https://pubmed.ncbi.nlm.nih.gov/30074551/) (streszczenie) | poprawione | Nogi i brzuch bez masażu. Nowe objawy alarmowe do 6 tygodni po porodzie. |

## Strefy zakazane, sygnały stop, numery

| Twierdzenie | Sprawdzone źródła | Werdykt | Co się zmieniło |
|---|---|---|---|
| Mięsień z boku szyi można chwytać „z dala od tętna” | [udar po masażu własnej szyi](https://pmc.ncbi.nlm.nih.gov/articles/PMC7901106/), [zakrzep żyły szyjnej](https://pmc.ncbi.nlm.nih.gov/articles/PMC12456288/) (pełne teksty) | usunięte | Przód szyi całkiem bez pracy rękami, także na sobie. |
| Nerw dodatkowy z boku szyi | [opis przypadku](https://pmc.ncbi.nlm.nih.gov/articles/PMC6246859/) (pełny tekst) | potwierdzone | Bez zmian. |
| Pistolet do masażu na szyi | [rozwarstwienie tętnicy kręgowej](https://pmc.ncbi.nlm.nih.gov/articles/PMC9197740/) (pełny tekst) | potwierdzone | Bez zmian. |
| Okolica łokcia | [porażenie nerwu po rozcieraniu](https://pubmed.ncbi.nlm.nih.gov/19966559/) (streszczenie) | poprawione | Ostrzeżenie o nerwie 4–6 cm poniżej bocznego guzka. |
| Brzuch | [pęknięcie trzustki](https://pmc.ncbi.nlm.nih.gov/articles/PMC9125259/), [krwotok z krezki](https://pmc.ncbi.nlm.nih.gov/articles/PMC6940404/) (pełne teksty) | poprawione | Dopisane skutki mocnego masażu brzucha. |
| Nerka | [zawał nerki po masażu lędźwi](https://pmc.ncbi.nlm.nih.gov/articles/PMC12920239/) (pełny tekst) | poprawione | Bez stawania na plecach. Nowy ból brzucha lub boku po masażu: SOR. |
| Nerw kulszowy i piłka | [opis przypadku](https://pmc.ncbi.nlm.nih.gov/articles/PMC6531083/) (pełny tekst) | potwierdzone | Bez zmian. |
| Dół pod kolanem: „płaska dłoń” | brak źródła, które by to popierało | usunięte | Żadnej pracy w tym dołku. |
| Oko i pistolet | [uszkodzenia oczu](https://pmc.ncbi.nlm.nih.gov/articles/PMC13483567/) (pełny tekst) | poprawione | Dopisane skutki. |
| Kręgosłup przy osteoporozie | [złamanie po masażu](https://pubmed.ncbi.nlm.nih.gov/31016352/), [fotel masujący](https://pubmed.ncbi.nlm.nih.gov/23412164/) (streszczenia) | poprawione | Dopisane oba przypadki. |
| Nerw strzałkowy, koniec mostka | nie znaleziono przypadku po masażu | niepewne | Teksty mówią to wprost. |
| Sygnały stop na pierwszym ekranie | kolejność w `src/App.tsx` pokazuje tylko 5 pierwszych | poprawione | Udar i ból w klatce nie były widoczne. Teraz są drugie i trzecie. Dodany sygnał „gorzej po masażu”. |
| Skala ucisku 0–10 | zgodna z `docs/research/03` | potwierdzone | Bez zmian. |
| 116 123 całą dobę, bezpłatnie | gov.pl, zakładka Cyfryzacja (wyszukiwarka) | poprawione | Były stare godziny. |
| 116 111 całą dobę, bezpłatnie | gov.pl, fdds.pl (wyszukiwarka) | potwierdzone | Jedna niedatowana wiadomość mówi o możliwej zmianie operatora. |
| 800 70 2222 całą dobę, bezpłatnie | pacjent.gov.pl, gov.pl/zdrowie (wyszukiwarka) | potwierdzone | Bez zmian. |
| 800 12 12 12 | [Biuletyn RPO, 10.09.2026](https://bip.brpo.gov.pl/pl/content/10-wrzesnia-swiatowy-dzien-zapobiegania-samobojstwom-2026) (wyszukiwarka) | brakowało | Dodany numer, może dzwonić także dorosły. |
| Centra Zdrowia Psychicznego | nfz.gov.pl, aktualności 8951 i 9055 (wyszukiwarka) | poprawione | Pilotaż kończy się 31.12.2026. Tekst każe sprawdzić aktualny adres. |

## Pilność i zakaz masażu w opisach problemów

Przejrzane zostały wszystkie opisy z pilnością inną niż „sam” albo z masażem „nie” oraz ostrzeżenia we wszystkich opisach „sam”. Żaden opis z pilnością „teraz” albo „dziś” nie dopuszcza masażu. Błędy są w regułach silnika i w kilku zdaniach `doctorIf`, lista poniżej.

Groźnych stanów bez osobnego opisu jest kilka: złuszczenie głowy kości udowej, zakażony staw, stopa Charcota, ciąża poza macicą, czad, odma. Wszystkie łapie pytanie bezpieczeństwa. Nowych opisów lepiej nie dodawać, bo wywiad nie pyta o wiek, cukrzycę ani ciepło skóry i taki opis wyskakiwałby u zbyt wielu osób.

## Zmiany do wprowadzenia: silnik

**E1. `decide`, ostrzeżenie przy skąpych odpowiedziach.** Liczy się też zgodny sport i początek bólu. Zamiast stałej `rule`:

```ts
const za = (x: Match) => x.why.length + (k.sport && x.c.sports?.includes(k.sport) ? 1 : 0) + (k.onset && x.c.onset === k.onset ? 1 : 0);
const rule = r.filter((x) => x !== top && grave(x.c) && x.score > top.score - 3 && (x.why.length >= 2 || (x.place >= 2 && x.c.urgency !== 'tydzien' && za(x) >= 2))).slice(0, 3);
```

Warunek `block` zostaje bez zmian. W 240 typowych opisach „sam” dochodzi tylko kilka ostrzeżeń, a żadna praca rękami się przez to nie zamyka.

**E2. `decide`, osłabienie albo objawy w obu nogach.** Opisy każą wtedy jechać dziś lub dzwonić pod 112, a apka daje plan masażu i pasek „w tym tygodniu”. Przed linią `if (top.c.urgency === 'teraz' …`:

```ts
const NERW = new Set(['g-rwa', 'k-rwa-kulszowa', 'k-rwa-udowa', 'g-korzen-szyjny', 'k-gruszkowaty']); // poza funkcją
const nogi = k.signs.includes('obie-strony') && k.signs.some((x) => ['mrowienie', 'slabosc', 'promieniuje'].includes(x)) && groupsOf(k.places).some((x) => ['plecy', 'biodro', 'udo', 'podudzie'].includes(x));
if (NERW.has(top.c.id) && (k.signs.includes('slabosc') || nogi)) return { kind: 'pilne', gate, top, also, rule, fit, hands: false, reason: top.c.name, pilnosc: nogi ? 'teraz' : 'dzis' };
```

**E3. Klatka dopiero po wykluczeniu serca.** Dziś ból po wyciskaniu daje pracę rękami, choć test `tg-serce` w ogóle nie padł. W `nextTest`, zaraz po sprawdzeniu `cs.length`:

```ts
if (cs[0]!.c.id === 'g-sciana-klatki' && !('tg-serce' in k.tests)) return TEST['tg-serce']!;
```

W `decide`, za E2:

```ts
if (top.c.id === 'g-sciana-klatki' && k.tests['tg-serce'] !== 'nie') return { kind: 'lekarz', gate, top, also, rule, fit, hands: false, reason: top.c.name };
```

**E4. Samo miejsce i sport to za mało na pracę rękami.** Dziś daje ją 230 z 1144 takich par. Zamiast `if (fit === 'slabo' && top.score < 5.2)`:

```ts
if (fit === 'slabo' && (top.score < 5.2 || !top.why.length))
```

**E5. Pasek pilności.** Gdy pracę zamyka groźniejszy problem z listy „Tego nie da się tu wykluczyć”, pasek pokazuje łagodniejszą pilność problemu z góry. Dodać do `Verdict` pole `pilnosc?: 'teraz' | 'dzis' | 'tydzien'`, ustawić je na najpilniejszą wartość z `top` i `block`, a w `src/views/Pain.tsx:92` zacząć od `v.gate?.urgency ?? v.pilnosc ?? (…)`.

**E6. Do rozważenia.** Trzy miejsca z różnych okolic naraz dają do 17 pytań bezpieczeństwa. Przy jednym miejscu jest ich najwyżej 7. Pomaga podział na dwa ekrany: najpierw 112, potem reszta. Nie wolno ich obcinać.

## Zmiany do wprowadzenia: opisy problemów

| Nr | Id i pole | Nowy tekst albo wartość | Dlaczego |
|---|---|---|---|
| C1 | stała `GLOWA_LEKARZ`, dopisać na końcu | „Gdy głowa boli też innych domowników albo ból mija na dworze, to może być czad: wyjdźcie na zewnątrz i stamtąd dzwońcie pod 112.” | Czad wygląda jak napięciowy ból głowy. |
| C2 | `g-bark-uraz.moves` | `['reka-w-bok', 'wyciskanie', 'reka-w-gore', 'reka-za-plecy', 'rzut']` | Świeże zwichnięcie, które samo wróciło, daje dziś plan masażu. |
| C3 | `s-achilles-srodek.doctorIf` | „Trzask lub nagła słabość: dziś. Antybiotyk z grupy fluorochinolonów, na przykład cyprofloksacyna, w ostatnich miesiącach: przestań biegać, nie masuj ścięgna i idź do lekarza w tym tygodniu. Jeśli bierzesz go nadal, zadzwoń dziś. Po 2 tygodniach bez zmiany pokaż to fizjoterapeucie.” | Uszkodzenie bywa po kilku miesiącach. |
| C4 | `s-achilles-przyczep.doctorIf`, dopisać na początku | „Trzask lub nagła słabość: dziś. Antybiotyk z grupy fluorochinolonów w ostatnich miesiącach: przestań biegać, nie masuj ścięgna i idź do lekarza w tym tygodniu.” | Tego ostrzeżenia brakuje. |
| C5 | `g-ogon.places` | `{ ledzwie: 2, 'kosc-krzyzowa': 2, posladek: 1, 'udo-tyl': 2, 'udo-wewn': 1, 'dolek-krzyzowy': 1, 'posladek-gora': 1, 'bok-ledzwi': 1, 'plecy-srodek': 1, 'guz-kulszowy': 1 }` | Ból tyłu obu ud z mrowieniem zamyka wtedy pracę. |
| C6 | `k-pachwina-przepuklina.doctorIf` | „W tym tygodniu. Ból brzucha, który narasta, przesuwa się w prawy dół albo łączy z gorączką lub wymiotami: SOR dziś. Twarda, bolesna wypukłość, która nie chce się schować, albo nagły ból jądra: 112.” | Zapalenie wyrostka trafia dziś tutaj z pilnością „w tym tygodniu”. |
| C7 | `g-brzuch-narzady.doctorIf` | „Dziś: ból silny, narastający, z gorączką, wymiotami lub żółtą skórą. Od razu 112 lub SOR: nowy ból przy możliwej ciąży, brzuch twardy jak deska, omdlenie, krew, nagły ból jądra albo ból barku po urazie brzucha.” | Ciąża poza macicą to stan nagły. |
| C8 | `g-kreg.doctorIf` | „W tym tygodniu, jak najszybciej. Dziś SOR: po upadku lub wypadku, a przy osteoporozie lub sterydach także po zwykłym schyleniu. Od razu 112: nagły rozdzierający ból, omdlenie, osłabienie lub drętwienie nóg, kłopot z oddaniem moczu.” | Tu trafia rozwarstwienie aorty i złamanie przy osteoporozie. |

Po wprowadzeniu zmian trzeba w `tests/bezpieczenstwo.test.ts` zamienić `it.fails` na `it`.

Notatka `docs/research/05` podaje operację z ostatnich 4 tygodni jako punkt w skali Wellsa. NICE NG158 mówi o 12 tygodniach. W apce tej liczby nie ma.

## Czego nie dało się sprawdzić

- Stron z polskimi numerami kryzysowymi nie dało się otworzyć. Godziny pochodzą z wyników wyszukiwania stron rządowych. Przed wydaniem warto zadzwonić pod 116 123 i 116 111 i to potwierdzić.
- Zasad opieki kryzysowej od 1.01.2027. Zarządzenia NFZ jeszcze nie widziano.
- Czy ktoś w bólu zrozumie pytania. Winiety udają odpowiedzi, a nie badają prawdziwych ludzi. Przydałaby się próba na kilku osobach bez wiedzy medycznej.
- Trafności samych pytań w tej postaci. Wytyczne podają objawy, nikt nie zmierzył tej listy.
- Odmy: tekst opiera się na ogólnych objawach alarmowych z NICE CG95, bez osobnego źródła.

## Prace za opłatą, których pełny tekst coś by rozstrzygnął

Pozycje 1 i 2 przeczytano w całości 1.01.2027. Wnioski i zmiany: [21-pelne-teksty-szyja-kregoslup.md](21-pelne-teksty-szyja-kregoslup.md).

1. International IFOMPT Cervical Framework, J Orthop Sports Phys Ther, 2023, https://doi.org/10.2519/jospt.2022.11147. Zależy od niej pytanie `g-uraz-glowa` i lista zakazów przy szyi.
2. International Framework for Red Flags for Potential Serious Spinal Pathologies, J Orthop Sports Phys Ther, 2020, https://doi.org/10.2519/jospt.2020.9971. Zależą: `g-ogon-konski`, `g-uraz-tulow` i `g-powazna-choroba`.
3. Femoral Neck Stress Fractures, J Am Acad Orthop Surg, 2022, https://doi.org/10.5435/JAAOS-D-21-00398. Zależy pilność „dziś” w `g-kosc-biodro` i w `k-zmeczeniowe-szyjka`.
4. Paget-Schroetter syndrome in athletes, J Shoulder Elbow Surg, 2021, https://doi.org/10.1016/j.jse.2020.05.015. Zależy pytanie `g-reka-obrzek`: czy ból bez obrzęku też powinien je uruchamiać.
5. Seria urazów tętnic po duszeniach w sporcie, J Emerg Med, 2022, https://doi.org/10.1016/j.jemermed.2022.04.015. Zależy, jak długo po treningu pytanie o duszenie ma znaczenie.
