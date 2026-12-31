/** Kiedy nie masować, tylko szukać pomocy. Te same progi, których pilnują pytania w „Co boli?”. */
export const URGENT: { when: string; tone: 'stop' | 'warn' | 'main'; act: string; list: { t: string; d?: string }[] }[] = [
  { when: 'Dzwoń pod 112', tone: 'stop', act: 'Teraz, nie czekaj, aż przejdzie.', list: [
    { t: 'Ból lub ucisk w klatce', d: 'zwłaszcza z dusznością, zimnym potem, bólem ręki, żuchwy albo pleców' },
    { t: 'Nagła duszność albo omdlenie', d: 'szczególnie gdy wcześniej spuchła jedna łydka' },
    { t: 'Opadający kącik ust, bełkotliwa mowa, nagle słaba ręka lub noga' },
    { t: 'Nagle podwójne widzenie, utrata wzroku albo zataczanie się', d: 'także gdy to pierwszy raz i nic nie boli' },
    { t: 'Ból głowy, który doszedł do szczytu w kilka minut', d: 'nawet jeśli nie jest najgorszy w życiu i już słabnie' },
    { t: 'W ciąży i do 6 tygodni po porodzie: silny ból głowy albo gorsze widzenie', d: 'także ból pod żebrami i nagły obrzęk. Możesz też od razu jechać na SOR położniczy' },
    { t: 'Drgawki, splątanie albo senność razem z bólem głowy' },
    { t: 'Gorączka i sztywny kark', d: 'broda nie sięga klatki, razi światło, trudno zebrać myśli albo są plamki, które nie bledną' },
    { t: 'Drętwieje krocze, trudno oddać mocz albo słabną obie nogi', d: 'przy bólu krzyża. Możesz też od razu jechać na SOR' },
    { t: 'Głowa boli kilka osób w domu z piecykiem lub kominkiem', d: 'możliwy czad: najpierw wyjdźcie na zewnątrz' },
    { t: 'Po uderzeniu w głowę', d: 'utrata przytomności, wymioty, drgawki, coraz większa senność' },
    { t: 'Uraz szyi lub pleców i drętwienie albo brak siły', d: 'nie ruszaj tej osoby' },
    { t: 'Przegrzanie na treningu', d: 'bardzo gorące ciało i splątanie: chłodź wodą i dzwoń' } ] },
  { when: 'Jedź na SOR jeszcze dziś', tone: 'warn', act: 'Nie masuj tego miejsca.', list: [
    { t: 'Jedna łydka spuchnięta albo cieplejsza niż druga', d: 'wystarczy jedno z dwóch, gdy nie było urazu: możliwy zakrzep, także u osoby wysportowanej. To samo, gdy łydka boli bez powodu po operacji, gipsie, długiej podróży lub porodzie' },
    { t: 'Nowy ból po jednej stronie szyi lub głowy, inny niż wszystkie dotąd', d: 'zwłaszcza po urazie, szarpnięciu albo infekcji: możliwe pęknięcie ściany tętnicy szyjnej. Nie masuj i nie rozciągaj karku. Z zawrotami, opadłą powieką, kłopotem z mową lub widzeniem: 112' },
    { t: 'Pierwszy silny ból głowy w trakcie wysiłku lub seksu' },
    { t: 'Czerwone, bolące oko', d: 'z gorszym widzeniem, tęczowymi obwódkami lub wymiotami: 112' },
    { t: 'Głęboki ból pachwiny lub biodra przy każdym kroku', d: 'zwłaszcza po dołożeniu kilometrów: możliwe pęknięcie szyjki kości udowej. Nie biegaj i nie sprawdzaj podskokami' },
    { t: 'Po urazie nie da się zrobić czterech kroków', d: 'albo kość jest krzywa, zimna, blada' },
    { t: 'Gorący, spuchnięty staw i gorączka' },
    { t: 'Od kilku dni słabnie stopa lub dłoń, zaczęła opadać', d: 'przy bólu krzyża albo karku. Osłabła w kilka minut? Dzwoń pod 112' },
    { t: 'Po pięćdziesiątce: ból skroni i szczęki przy żuciu albo gorsze widzenie', d: 'możliwe zapalenie tętnicy, zagraża wzrokowi' },
    { t: 'Trzask lub uczucie kopnięcia z tyłu kostki', d: 'nawet jeśli chodzisz i stajesz na palcach: możliwe zerwane ścięgno Achillesa' },
    { t: 'Po wysiłku mocz jak cola, a mięśnie bardzo bolą i puchną' } ] },
  { when: 'Umów lekarza w tym tygodniu', tone: 'main', act: 'Do tego czasu nie masuj tego miejsca i nie biegaj, jeśli to noga.', list: [
    { t: 'Nowy ból głowy po 50. roku życia', d: 'taki, jakiego wcześniej nie było' },
    { t: 'Ból głowy z tygodnia na tydzień silniejszy albo inny niż dawniej', d: 'także od kaszlu, tylko na stojąco lub na leżąco, po nowotworze albo do 3 miesięcy po urazie głowy' },
    { t: 'Głowa boli 15 dni w miesiącu lub więcej', d: 'albo lek przeciwbólowy bierzesz przez 10 dni w miesiącu lub więcej' },
    { t: 'Boli jeden punkt na kości, coraz mocniej przy bieganiu', d: 'albo w nocy i w spoczynku: możliwe złamanie z przeciążenia' },
    { t: 'Ból w nocy, który nie zależy od pozycji', d: 'z chudnięciem, gorączką albo po przebytym nowotworze' },
    { t: 'Mrowienie lub osłabienie, które nie mija od kilku dni' } ] },
  { when: 'Umów fizjoterapeutę', tone: 'main', act: 'Możesz dalej robić to, co nie nasila bólu.', list: [
    { t: 'Po 2–4 tygodniach lżejszego treningu i ćwiczeń nie jest lepiej' },
    { t: 'Ból wraca za każdym razem, gdy dokładasz kilometry' } ] },
];
