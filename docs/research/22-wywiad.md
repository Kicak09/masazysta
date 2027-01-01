# Wywiad „Co boli?”: o co pytać i co z tego wynika

Data: 1.01.2027. Abstrakty czytane w PubMed (E-utilities). Pełnych tekstów poniższych prac nie czytano, chyba że zaznaczono inaczej.

## Co było nie tak

Wywiad dobrze szukał odpowiedzi na pytanie „co to jest”, a nie pytał o nic, co ustawia dawkę. Ból 2/10 mijający po minucie i ból 8/10 trzymający do jutra dostawały ten sam nacisk, tyle samo miejsc i te same ćwiczenia. Nie było pytań o: siłę bólu, czas uspokajania, czas trwania, kierunek zmian, ulgę, efekt wcześniejszego masażu, sen, stres i obawę przed ruchem. Ruch kontrolny był stały dla problemu, a nie dla osoby.

## Co dodano i z czego to wynika

| Pytanie | Co zmienia w planie | Podstawa | Pewność |
|---|---|---|---|
| Najgorszy ból 0–10, czas uspokajania, ból w spoczynku | wrażliwość duża / średnia / mała: nacisk 2 / 3 / 4 na 10, przy dużej najwyżej 2 miejsca, 45 s, połowa serii, tylko pierwszy etap, zwykle 2 testy | STAR-Shoulder: opis ([PMID 25504491](https://pubmed.ncbi.nlm.nih.gov/25504491/)), zgodność 67%, kappa 0,69 ([33481995](https://pubmed.ncbi.nlm.nih.gov/33481995/)), lepszy wynik przy dopasowaniu: ból −1,2, QuickDASH 12,7 ([38412120](https://pubmed.ncbi.nlm.nih.gov/38412120/), dane z dokumentacji, bez losowania) | średnia dla barku, przeniesienie na inne okolice to założenie (autorzy uznają je za możliwe) |
| Od kiedy boli | ponad 3 miesiące: najpierw ćwiczenia; świeży uraz z obrzękiem lub siniakiem: 3 dni bez masażu; poprawka w rankingu (zakwasy nie trwają miesiąc, zamrożony bark nie powstaje w 3 dni) | czas trwania i wynik w bólu rzepkowo-udowym ([20082723](https://pubmed.ncbi.nlm.nih.gov/20082723/), [26463119](https://pubmed.ncbi.nlm.nih.gov/26463119/)); PEACE & LOVE ([31377722](https://pubmed.ncbi.nlm.nih.gov/31377722/), artykuł redakcyjny) | średnia; 3 dni po urazie to praktyka, nie próba kliniczna |
| Dokąd to zmierza | narasta + nic nie pomaga + boli w spoczynku: lekarz, bez masażu | ramy czerwonych flag, patrz `21-pelne-teksty-szyja-kregoslup.md` | zgodne z ramami, próg własny |
| Najgorszy ruch | ten ruch sprawdza efekt przed pracą i po niej | skala PSFS: powtarzalna i czuła na zmianę ([35128944](https://pubmed.ncbi.nlm.nih.gov/35128944/)); zmiana w trakcie zabiegu częściowo zapowiada zmianę do następnego ([15748124](https://pubmed.ncbi.nlm.nih.gov/15748124/)) | średnia |
| Co przynosi ulgę | małe punkty w rankingu: dłoń na głowie i nerw szyjny, rozruszanie bez ulgi w spoczynku i ból zapalny krzyża, siad lub pochylenie i ból przy wyproście | [17013656](https://pubmed.ncbi.nlm.nih.gov/17013656/) (czułość niska do średniej, swoistość średnia do wysokiej), [16447233](https://pubmed.ncbi.nlm.nih.gov/16447233/), [31312914](https://pubmed.ncbi.nlm.nih.gov/31312914/) | średnia; strzepywanie dłoni słabo zbadane ([10865306](https://pubmed.ncbi.nlm.nih.gov/10865306/)), więc ma małą wagę |
| Tabletka przeciwbólowa | ruch kontrolny i masaż przed tabletką | rozumowanie, bez badania | niska |
| Efekt wcześniejszego masażu | było gorzej: najniższa dawka i jedno miejsce; nic nie dał: najpierw ćwiczenia | praktyka | niska |
| Nawrót, wiele miejsc, sen, stres, obawa | dłuższe ćwiczenia, jedno miejsce, link do spokojnych zestawów, mały zakres ruchu na start | przegląd 78 badań ([28096253](https://pubmed.ncbi.nlm.nih.gov/28096253/)); liczba bolesnych miejsc ([31821014](https://pubmed.ncbi.nlm.nih.gov/31821014/)) | dobra jako rokowanie, słaba jako dowód, że zmiana planu pomoże |

## Uczciwe ograniczenie

W próbie STarT MSK (1211 osób) podział na grupy krótką ankietą i dobranie pomocy nie dały mniejszego bólu niż zwykła opieka ([36386549](https://pubmed.ncbi.nlm.nih.gov/36386549/)). Lepszy wywiad ma więc chronić przed za dużą dawką i złą kolejnością, a nie obiecywać szybszego leczenia.

## Skala wrażliwości w apce (`src/engine/wywiad.ts`)

Duża: po masażu było gorzej; albo ból co najmniej 6 i uspokaja się godzinami; albo co najmniej 7, chyba że mija w kilka minut i nie ma bólu w spoczynku; albo ból w spoczynku i co najmniej 5. Mała: najwyżej 3 (albo 4, gdy mija w kilka minut), bez bólu w spoczynku, bez długiego uspokajania, bez utykania i bez bólu w wielu miejscach. Reszta: średnia. To uproszczenie, nie gotowe narzędzie z badań.

## Sprawdzenie na 80 opisanych osobach

Dwa zestawy po 40 zmyślonych pacjentów napisano bez wglądu w reguły apki (`tests/winiety.json`). Zestaw 1 posłużył do poprawek, zestaw 2 tylko do sprawdzenia.

| | Zestaw 1 | Zestaw 2 |
|---|---|---|
| Problem na pierwszym miejscu | 37/40 | 38/40 |
| Problem w pierwszej trójce | 40/40 | 40/40 |
| Masaż u kogoś, kogo nie wolno masować | 0 | 0 |
| Wrażliwość zgodna z opisem | 35/40 | 36/40 |
| Główne zalecenie zgodne (przed zmianą nie było go wcale) | 32/40 | 32/40 |

Liczby są z końcowej wersji. Poprawki po uwagach krytyków powstały już po policzeniu zestawu 2, więc nie jest on teraz całkiem „ślepy”.

To nie są prawdziwi pacjenci, a ocenę wystawił model, nie fizjoterapeuta. Wynik mówi, że reguły są spójne i ostrożne, a nie że apka trafia tak samo na żywo. Gdy się myli, zwykle w stronę ostrożności: lekarz zamiast lekkiego masażu.

Rozważone i odłożone: osobne pytanie, ile wysiłku potrzeba, żeby rozbolało (częściowo mówi o tym „Kiedy boli?”), i długość porannej sztywności (pyta o nią test przy krzyżu). Wiek, leki i choroby są w pytaniach bezpieczeństwa.

## Oceny

| Kto (role odgrywane przez model) | Na początku | Na końcu |
|---|---|---|
| Fizjoterapeuta sportowy 1 | 5 | 7 |
| Osoba bez wiedzy medycznej | 6 | 8 |
| Fizjoterapeuta sportowy 2, bez wglądu w poprzednie rundy | 6,5 | 8 |

Najważniejsze znalezione błędy, dziś pilnowane testami (`tests/wywiad.test.ts`): masaż przy bólu, który narasta i nie cichnie w spoczynku; brak pytania o ból schodzący w nogę i o drętwiejące palce; test siły na świeżo naderwanym mięśniu; kilka sprzecznych terminów „do lekarza” na jednym ekranie.
