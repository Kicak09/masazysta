/** Badania, które najmocniej wpłynęły na treść apki. Liczby przepisane ze streszczeń. */
export interface Study { topic: string; found: string; so: string; who: string; href: string }
const doi = (x: string) => `https://doi.org/${x}`, pm = (x: number) => `https://pubmed.ncbi.nlm.nih.gov/${x}/`;
export const STUDIES: Study[] = [
  { topic: 'Masaż po sporcie', found: 'Trochę zmniejsza zakwasy i zwiększa zakres ruchu. Nie poprawia siły, sprintu ani wytrzymałości.', so: 'Apka obiecuje ulgę, nie lepszy wynik.', who: 'przegląd 29 badań, 2020', href: pm(32426160) },
  { topic: 'Masaż karku: ile czasu', found: 'Godzina 2–3 razy w tygodniu pomagała, pół godziny nie dawało więcej niż czekanie.', so: 'Krótka praca na punkcie to ulga na dziś, nie leczenie przewlekłego bólu.', who: '228 osób, 2014', href: pm(24615306) },
  { topic: 'Nawracający ból krzyża', found: 'Marsz z planem i rozmową: u połowy osób ból wrócił dopiero po 208 dniach, bez marszu po 112.', so: 'Dlatego przy krzyżu plan kończy się marszem.', who: '701 osób, 2024', href: pm(38908392) },
  { topic: 'Mięśnie stopy u biegaczy', found: '8 tygodni ćwiczeń stopy, potem dalej w domu: w grupie bez ćwiczeń kontuzji było ponad 2 razy więcej.', so: 'Ćwiczenia stopy są w planach dla biegaczy.', who: '118 osób, 2020', href: pm(33156692) },
  { topic: 'Siła przed maratonem', found: 'Krótki samodzielny program nie zmniejszył kontuzji z przeciążenia u debiutantów.', so: 'Samo „dorzuć siłę” nie wystarcza. Liczy się też tempo dokładania kilometrów.', who: '720 osób, 2019', href: pm(31642726) },
  { topic: 'Kość po przeciążeniu', found: 'Dobre obciążenie to takie, które nie boli w trakcie, po ani następnego dnia.', so: 'Przy bólu kości granica jest ostrzejsza niż przy mięśniach: zero bólu.', who: 'omówienie zasad, 2021', href: pm(33962529) },
  { topic: 'Szukanie C7 palcem', found: 'Z ruchem głowy trafiano w 77%, bez ruchu w 38%. W innym badaniu z ruchem tylko w 55%.', so: 'Apka każe odchylać głowę i nie obiecuje pewności.', who: '2011 i 2018', href: doi('10.1213/ANE.0b013e3182110f9f') },
  { topic: 'Dolny róg łopatki', found: 'Średnio leży na wysokości Th8, ale u różnych ludzi od Th4 do Th11.', so: 'Róg łopatki to tylko przybliżenie. Kręgi lepiej liczyć.', who: 'przegląd 5 badań, 2015', href: doi('10.1186/s12998-014-0050-7') },
  { topic: 'Czy palce się zgadzają', found: 'Dwie osoby zwykle zgadzają się co do tego, gdzie boli. Co do „napiętego mięśnia” przy kręgosłupie nie.', so: 'Dlatego kieruj się bólem i ruchem, a nie samym „twardo”.', who: 'przegląd badań, 2004', href: pm(15454722) },
];
