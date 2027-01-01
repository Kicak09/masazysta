import type { Condition } from '../types';
import type { Case } from './triage';
import { daily } from '../data/biurko';
import { PLACE } from '../data/places';

/** Od kiedy boli, dokąd to zmierza, jak długo się uspokaja i czy masaż już był. Puste pole znaczy „nie wiem”. */
export type Since = 'swiezy' | 'tygodnie' | 'miesiace' | 'dlugo';
export type Trend = 'lepiej' | 'tak-samo' | 'gorzej';
export type Calm = 'chwila' | 'godzina' | 'dlugo' | 'nie-wiem';
export type Rubbed = 'pomogl' | 'nic' | 'gorzej' | 'nie-bylo';
export interface Facts { since?: Since; trend?: Trend; main?: string; pain?: number; calm?: Calm; ease?: string[]; rubbed?: Rubbed; about?: string[]; age?: 'do17' | 'dorosly' | 'od50' }
/** Jak łatwo ból rozdrażnić. Uproszczenie skali STAR-Shoulder: siła bólu, ból w spoczynku i to, jak długo się uspokaja. */
export type Irr = 'duza' | 'srednia' | 'mala';
export function irritable(k: Case): Irr | null {
  const p = k.pain, calm = k.calm === 'nie-wiem' ? undefined : k.calm; if (p === undefined && !calm) return k.rubbed === 'gorzej' ? 'duza' : null;
  const rest = k.when.includes('ciagle') || (k.when.includes('noc') && k.night !== 'bok'), n = p ?? 5;
  if (k.rubbed === 'gorzej' || (calm === 'dlugo' && n >= 6) || (n >= 7 && !(calm === 'chwila' && !rest)) || (rest && n >= 5)) return 'duza';
  if (k.about?.includes('wiele') || k.about?.includes('kuleje')) return 'srednia';
  return (n <= 3 || (n === 4 && calm === 'chwila')) && !rest && calm !== 'dlugo' ? 'mala' : p === undefined && calm === 'chwila' && !rest ? 'mala' : 'srednia';
}
/** Najwyższy nacisk w skali 0–10 i liczba miejsc na jeden raz. */
export const TOP: Record<Irr, number> = { duza: 2, srednia: 3, mala: 4 };
export const SPOTS: Record<Irr, number> = { duza: 2, srednia: 9, mala: 9 };
/** Ile miejsc dziś. Po masażu, który zaszkodził, tylko jedno: wtedy rano wiadomo, co zadziałało. */
export const spotsFor = (k: Case): number => { const i = irritable(k); return k.rubbed === 'gorzej' || k.about?.includes('wiele') ? 1 : i ? SPOTS[i] : 99; };

/** Problemy, które zaczynają się nagle i goją w tygodniach, oraz takie, które narastają miesiącami. Stanów nagłych tu nie ma: ich nic nie odejmuje. */
const FRESH = /naderwanie|stluczenie|skrecenie|wiezadlo-poboczne|sztywny-kark/, DOMS = /zakwasy/, SLOW = /zwyrodnienie|zamrozony-bark|krzyz-zapalny|polimialgia/;
/** Co przynosi ulgę: poszlaka, nie dowód. Największą wagę mają te, które ktoś sprawdził w badaniach. */
const EASE: [RegExp, Record<string, number>][] = [
  [/^g-krzyz-zapalny$/, { ruch: 2.5, odpoczynek: -2 }], [/^g-polimialgia$/, { ruch: 1 }], [/^g-korzen-szyjny$/, { 'reka-na-glowie': 2.5 }], [/^g-ciesn$/, { strzepanie: 1.5 }], [/^s-(morton|gorace-stopy|metatarsalgia)$/, { 'bez-buta': 1.5 }],
  [/^(g-krzyz-wyprost|i-kregoszczelina)$/, { siad: 1.5 }], [/^(g-rwa|k-rwa-kulszowa)$/, { polozenie: 1 }], [/^s-kurcz$/, { rozciagniecie: 2.5 }], [/zmeczeniowe|-zlamanie$|^s-(lodkowata|piata-kosc)$|^i-kregoszczelina$/, { odpoczynek: 1 }],
  [/achilles-(srodek|przyczep)|wiezadlo-rzepki|sciegno-czworoglowego|s-pieta$|kolano-zwyrodnienie|biodro-zwyrodnienie|plecy-srodek/, { ruch: 1 }], [/^(g-nerka|g-brzuch-narzady|g-klatka-pilne)$/, { nic: 2, ruch: -1, siad: -1, polozenie: -1 }], [/^(g-trapez|g-miedzy-lopatkami|g-sztywny-kark|g-przedramie)$/, { cieplo: 0.8, masaz: 0.8 }],
];
export function history(c: Condition, k: Case): { s: number; why: string[] } {
  let s = 0; const why: string[] = [], grave = c.urgency === 'teraz' || c.urgency === 'dzis';
  if (k.since && !grave) { const old = k.since === 'miesiace' || k.since === 'dlugo'; if (FRESH.test(c.id) && old) s -= k.since === 'dlugo' ? 3 : 2; if (DOMS.test(c.id) && k.since !== 'swiezy') s -= 4; if (SLOW.test(c.id)) { if (k.since === 'swiezy') s -= 2.5; else if (k.since === 'dlugo') s += 1; else if (k.since === 'tygodnie' && c.id === 'g-krzyz-zapalny') s -= 2.5; } }
  for (const [re, w] of EASE) if (re.test(c.id)) for (const e of k.ease ?? []) { const v = w[e]; if (!v || (v < 0 && grave)) continue; s += v; if (v > 0) why.push(`e:${e}`); }
  // Wiek: nagły ból na samym kręgosłupie po pięćdziesiątce to najpierw kręg, a ból przy odginaniu u nastolatka to najpierw łuk kręgu.
  if (c.id === 'g-kreg' && k.age === 'od50' && k.onset === 'nagle') s += 2.5; if (c.id === 'i-kregoszczelina' && k.age === 'do17' && k.moves.includes('odgiecie')) s += 2;
  return { s, why };
}

/** Świeży uraz: przez pierwsze dni ucisk i rozciąganie mogą zwiększyć krwawienie w tkance. Tak samo później, dopóki puchnie i ktoś utyka. */
export const freshInjury = (k: Case): boolean => k.onset === 'nagle' && (k.since === 'swiezy' || (k.since === 'tygodnie' && !!k.about?.includes('kuleje') && k.signs.includes('obrzek'))) && (k.signs.includes('siniak') || k.signs.includes('obrzek') || (k.signs.includes('trzask') && !k.places.some((p) => /ledzwi|krzyz|plecy|kregoslup|kark|szyj/.test(p))));
const TRUNK = /kark|szyj|ledzwi|krzyz|plec|kregoslup|lopatk|zebra?|klatk|mostek|brzuch|podbrzusze|bok-/;
/**
 * Ból, który nie cichnie w spoczynku tak, jak cichnie przeciążenie. Tabletka niczego tu nie zmienia, bo tłumi każdy ból.
 * Kręgosłup i tułów: budzi w nocy i narasta, albo jest mocno rozdrażniony i stały (po pierwszych dniach), albo naraz stały, nocny i mocny, gdy nie mija.
 * Ból, który budzi, ale jest słaby i po chwili puszcza, to zwykle pozycja we śnie, więc sam nie alarmuje.
 * Świeży, ostry ból krzyża też bywa stały, więc w pierwszych dniach alarmuje dopiero razem z nocą i tym, że nic nie pomaga.
 * Ręka i noga: w nocy boli też od leżenia, więc potrzeba stałego bólu albo tego, że nic nie pomaga.
 */
export const odd = (k: Case): boolean => {
  const night = k.when.includes('noc') && k.night !== 'bok', all = k.when.includes('ciagle'), none = !!k.ease?.includes('nic'), up = k.trend === 'gorzej', i = irritable(k), mild = (k.pain ?? 9) <= 4 && k.calm === 'chwila', fresh = k.since === 'swiezy';
  if (k.trend === 'lepiej') return false;
  if (!k.places.some((p) => TRUNK.test(p))) return up && (none ? night || all : all && !fresh && i !== 'mala');
  if (night && i === 'duza' && (none || (all && !fresh))) return true;
  return !fresh && up && ((night && (none || !mild)) || (all && (none || i === 'duza')));
};
/** Biodro albo pachwina boli w nocy, a ktoś utyka: szyjka kości udowej i staw nie mogą czekać do końca tygodnia. Ból tylko od leżenia na boku się nie liczy. */
export const hipToday = (k: Case): boolean => !!k.about?.includes('kuleje') && k.places.some((p) => /^(biodro|pachwina)/.test(p)) && ((k.when.includes('noc') && k.night !== 'bok') || k.when.includes('ciagle')) && (k.age === 'od50' || !!k.ease?.includes('nic') || irritable(k) === 'duza');
/** Pachwina lub przód biodra boli przy lądowaniu po treningach: szyjka kości udowej, dopóki badanie jej nie wykluczy. */
export const groinLanding = (k: Case): boolean => k.moves.includes('ladowanie') && k.onset !== 'nagle' && !daily(k.sport) && ['bieganie', 'pilka', 'skoki', 'rakieta', 'taniec', 'gory', 'walka'].includes(k.sport ?? '') && k.places.some((p) => /^(pachwina|biodro-przod)$/.test(p)) && k.trend !== 'lepiej';
/** Rwa bez mrowienia i osłabienia, słaba i nienarastająca: wytyczne zaczynają od ruchu w domu, a nie od wizyty. */
export const mildRoot = (k: Case): boolean => k.pain !== undefined && k.pain <= 4 && (k.trend === 'lepiej' || k.trend === 'tak-samo') && !stuck(k) && k.calm !== 'dlugo' && !k.ease?.includes('nic') && !k.when.includes('noc') && !k.signs.some((x) => ['mrowienie', 'slabosc', 'obie-strony', 'ucieka'].includes(x));
/** Łydka boli stale i coraz mocniej, od niedawna i bez urazu: zwykły mięsień i zakrzep wyglądają wtedy tak samo. */
export const calfToday = (k: Case): boolean => k.places.some((p) => /^(lydka|kolano-tyl)/.test(p)) && k.onset !== 'nagle' && k.trend === 'gorzej' && (k.since === 'swiezy' || k.since === 'tygodnie') && k.when.includes('ciagle') && !k.signs.includes('obie-strony');
/** Każdy krok boli, mocno i coraz mocniej, a ktoś biega lub skacze: najpierw kość. */
export const eachStep = (k: Case): boolean => k.moves.includes('kazdy-krok') && irritable(k) === 'duza' && k.trend === 'gorzej' && k.onset !== 'nagle';
/** Trwa długo i nie schodzi: ktoś powinien obejrzeć to na żywo. */
export const stuck = (k: Case): boolean => k.since === 'dlugo' ? k.trend !== 'lepiej' : k.since === 'miesiace' && k.trend === 'gorzej';
/** Najpierw ćwiczenia: trwa miesiącami albo masaż już raz nie pomógł. */
export const trainFirst = (k: Case): boolean => k.since === 'dlugo' || k.rubbed === 'nic' || k.rubbed === 'gorzej';

/** Zmęczony, napięty mięsień: tu praca rękami może iść pierwsza. Przy ścięgnie i stawie pierwsze są obciążenie i ćwiczenia, a masaż to dodatek. */
const MUSCLE = /trapez|sztywny-kark|szyja-(plywaka|kolarza)|napieciowy|glowa-|szyjnopochodny|zuchwa|piersiowy-maly|najszerszy|kciuk$|przedramie$|triceps|miedzy-lopatkami|lopatka-z-szyi|plecy-srodek|sciana-|krzyz$|krzyz-(ql|sport)|posladek-przeciazony|gruszkowaty|kurcz|zakwasy|golen-but/;
/** Przy mocno rozdrażnionym bólu i przy utykaniu trening czeka na dwa spokojne poranki. Jedno polecenie na wszystkich kartach. */
export const halt = (k: Case): boolean => irritable(k) === 'duza' || !!k.about?.includes('kuleje');
/** Jedno zdanie o tym, co jest teraz najważniejsze. Masaż nie zawsze jest pierwszy, nawet w apce do masażu. */
/** Rwa, a nie „naderwanie”. */
export const ROOT = /^[gk]-rwa/;
export interface Lead { id: 'odciazenie' | 'cwiczenia' | 'masaz'; title: string; text: string }
export function lead(k: Case, c: Condition, hands: boolean, steps: boolean, worst?: string): Lead | null {
  const i = irritable(k); if (!i && !k.since) return null; const change = k.signs.includes('zmiana-treningu') && (k.since === 'swiezy' || k.since === 'tygodnie');
  if (freshInjury(k)) return { id: 'odciazenie', title: 'Najpierw: chroń to miejsce', text: daily(k.sport) ? 'Przez pierwsze dni bez dźwigania i mocnych ruchów. Potem dokładaj po trochu, póki ból nie przekracza 2 na 10.' : 'Na razie bez biegania, skoków i siły. Gdy zwykły chód jest równy i nie boli, wracaj stopniowo, póki ból nie przekracza 2 na 10.' };
  if (i === 'duza' || k.about?.includes('kuleje') || (i !== 'mala' && (change || k.trend === 'gorzej'))) return { id: 'odciazenie', title: 'Najpierw: uspokój to', text: `${!daily(k.sport) && halt(k) ? 'Nie trenuj tym miejscem, dopóki rano nie będzie 0–2 na 10 dwa dni z rzędu.' : daily(k.sport) ? 'Przez 1–2 tygodnie rób o połowę mniej tego, co boli.' : 'Przez 1–2 tygodnie trenuj o połowę mniej.'}${worst && !freshInjury(k) ? ` Ogranicz na co dzień: ${worst}.` : ''} Resztę ruchu zostaw.${hands ? ' Lekki masaż i wolne ćwiczenia z planu to dodatek.' : ''}` };
  if (ROOT.test(c.id)) return { id: 'odciazenie', title: 'Najpierw: zostań w ruchu', text: `Chodź krótko, ale często, i wracaj do pozycji, w której ból cofa się z nogi ku plecom.${daily(k.sport) ? ' Ogranicz długie siedzenie.' : ' Bieganie i dźwiganie poczekają, aż ból nogi zniknie.'}${hands ? ' Masaż tylko lekko, dla wytchnienia.' : ''}` };
  if (steps && (trainFirst(k) || k.since === 'miesiace' || !MUSCLE.test(c.id))) return { id: 'cwiczenia', title: 'Najpierw: ćwiczenia', text: `To one dają trwałą zmianę.${hands ? ' Masaż zrób wtedy, gdy chcesz ulgi na dziś.' : ''}` };
  return hands ? { id: 'masaz', title: 'Najpierw: masaż', text: `To najpewniej zmęczony mięsień, więc praca rękami ma tu sens.${steps ? ' Ćwiczenie tego samego dnia przedłuża ulgę.' : ''}` } : null;
}

/** Ruch, który sama osoba wskazała jako najgorszy, zamiast ogólnego z opisu. Tylko takie, które da się powtórzyć w domu i bez rozpędu. */
const TRY: Record<string, string> = {
  przysiad: 'Zrób jeden wolny przysiad', 'gleboki-przysiad': 'Zegnij kolano tak głęboko, jak możesz', 'schody-gora': 'Wejdź na jeden stopień', 'schody-dol': 'Zejdź wolno z jednego stopnia', 'wyprost-kolana': 'Wyprostuj kolano do końca', wstawanie: 'Wstań z krzesła bez pomocy rąk', 'stanie-jedna': 'Stań na bolącej nodze na 10 sekund', 'unoszenie-kolana': 'Unieś kolano na wysokość biodra', 'sciskanie-nog': 'Ściśnij pięść kolanami', buty: 'Załóż but na siedząco', 'na-palce': 'Wespnij się raz na palce', 'palce-gora': 'Zadrzyj stopę do góry', 'palce-dol': 'Obciągnij palce stopy',
  'reka-w-gore': 'Unieś rękę nad głowę', 'reka-w-bok': 'Unieś rękę bokiem do góry', 'reka-za-plecy': 'Sięgnij dłonią za plecy', chwyt: 'Ściśnij mocno zwinięty ręcznik', 'obrot-glowy': 'Obróć głowę w obie strony', 'sklon-glowy': 'Pochyl głowę do przodu', zucie: 'Otwórz szeroko usta', sklon: 'Zrób wolny skłon do przodu', odgiecie: 'Odegnij się lekko do tyłu', 'skret-tulowia': 'Skręć tułów w obie strony na siedząco', wdech: 'Weź głęboki wdech',
};
/** Przy nerwie i przy kości ruch z opisu jest ważniejszy niż ten najbardziej bolesny. */
const OWN = /rwa|korzen|nerw|kanal|ciesn|guyon|meralgia|zlamanie|zmeczeniowe|naderwanie|kregoszczelina|niestabilny|zwyrodnienie-szyi/;
export const canTry = (id: string): boolean => id in TRY;
export const retestFor = (c: Condition, k: Case | null | undefined): string => (k?.main && TRY[k.main] && k.moves.includes(k.main) && !OWN.test(c.id) ? `${TRY[k.main]}${irritable(k) === 'duza' ? ', tylko do pierwszego bólu' : ''}` : k?.places.length && k.places.every((p) => PLACE[p]?.mid) ? c.retest.replace('w stronę przeciwną do bólu', 'w tę stronę, w którą ciągnie mocniej') : c.retest);

/** Co z odpowiedzi wynika dla planu. `p`: im mniej, tym ważniejsze. */
export interface Fact { p: number; fact: string; so: string; href?: string }
export function facts(k: Case, hands: boolean, steps: boolean): Fact[] {
  const l: Fact[] = [], i = irritable(k), add = (p: number, fact: string, so: string, href?: string) => l.push({ p, fact, so, ...(href ? { href } : {}) });
  const num = k.pain === undefined ? '' : `Najgorzej ${k.pain} na 10`, calm = { chwila: 'po chwili puszcza', godzina: 'uspokaja się w godzinę', dlugo: 'uspokaja się godzinami', 'nie-wiem': '' }[k.calm ?? 'nie-wiem'], how = [num, calm].filter(Boolean).join(', ');
  const ex = steps ? (i === 'duza' ? ' Ćwiczenia: połowa serii, tylko pierwszy etap.' : i === 'mala' ? ' W ćwiczeniach można śmiało dokładać.' : '') : '';
  if (i && (how || k.rubbed === 'gorzej')) { const t = how ? how[0]!.toUpperCase() + how.slice(1) : 'Po masażu było gorzej'; const s = hands ? (i === 'duza' ? `Łatwo to rozdrażnić. Nacisk najwyżej 2 na 10 i ${spotsFor(k) === 1 ? 'tylko jedno miejsce' : 'najwyżej dwa miejsca'}.${ex}` : i === 'srednia' ? `Średnio wrażliwe. Nacisk najwyżej 3 na 10.${ex}` : `Mało wrażliwe. Nacisk do 4 na 10.${ex}`) : ex.trim(); if (s) add(1, t, s); }
  if (k.rubbed === 'gorzej' && how) add(2, 'Po masażu było gorzej', hands ? 'Dlatego w planie jest jedno miejsce. Oceń je następnego ranka. Znowu gorzej? Zostań przy ćwiczeniach.' : 'Zostań przy ćwiczeniach.');
  if (k.rubbed === 'nic') add(2, 'Masaż już był i nic nie dał', !hands ? 'Nie powtarzaj go, dopóki nie wiadomo, co to jest.' : steps ? 'Zacznij od ćwiczeń. Masaż zrób raz, na próbę, w miejscach z tego planu.' : 'Zrób go raz, na próbę, w miejscach z tego planu. Bez zmiany? Nie powtarzaj.');
  if (k.rubbed === 'pomogl' && hands) add(6, 'Masaż już pomagał', 'Dobry znak. Ulga zwykle jest krótka, więc tego samego dnia zrób ćwiczenie.');
  if (stuck(k)) add(3, k.since === 'dlugo' ? 'Trwa ponad 3 miesiące i nie schodzi' : 'Trwa ponad 6 tygodni i narasta', 'Pokaż to raz fizjoterapeucie. Sam masaż tego nie zmieni, a na efekt ćwiczeń liczy się 6–12 tygodni.');
  else if (k.since === 'dlugo' || k.since === 'miesiace') add(4, k.since === 'dlugo' ? 'Trwa ponad 3 miesiące' : 'Trwa ponad 6 tygodni', 'Tu najwięcej dają ćwiczenia robione regularnie. Daj im 6–12 tygodni.');
  if (k.since === 'swiezy' && !freshInjury(k)) add(4, 'To świeża sprawa', 'Przez kilka dni omijaj tylko to, co boli najmocniej. Większość takich bólów słabnie w ciągu 2 tygodni. Jeśli nie słabnie, przejdź pytania jeszcze raz.');
  if (k.trend === 'gorzej' && !stuck(k)) add(3, 'Z czasem boli bardziej', 'Coś to dalej drażni. Zmniejsz o połowę to, co boli, już dziś. Nadal narasta za tydzień? Pokaż to fizjoterapeucie.');
  if (k.ease?.includes('tabletka')) add(2, 'Pomaga tabletka przeciwbólowa', 'Kiedy działa, słabiej czuć, że jest za mocno. Ruch kontrolny i pracę rękami zrób, zanim ją weźmiesz.');
  if (k.ease?.includes('cieplo') && hands) add(7, 'Pomaga ciepło', 'Połóż termofor na 10 minut przed pracą rękami.');
  if (k.ease?.includes('ruch')) add(7, 'Pomaga rozruszanie się', 'Zanim ktoś zacznie naciskać, zrób 5 minut lekkiego ruchu.');
  if (k.about?.includes('kuleje')) add(2, 'Ból zmienia chód', 'Nie biegaj i nie skacz, dopóki nie chodzisz równo. Nadal utykasz za 3 dni? Pokaż to lekarzowi albo fizjoterapeucie.');
  if (k.moves.includes('kazdy-krok') && k.onset !== 'nagle' && !k.about?.includes('kuleje')) add(0, 'Boli każdy krok', 'Nie biegaj. Boli tak samo po tygodniu oszczędzania albo jeden punkt kości boli pod palcem? Pokaż to lekarzowi w tym tygodniu: tak zaczyna się pęknięcie zmęczeniowe.');
  if (k.about?.includes('boje')) add(3, 'Ruch budzi obawę', 'Przy takim bólu ruch do 3 na 10 nie robi krzywdy. Zacznij od małego zakresu i co dzień dodawaj trochę.');
  if (k.about?.includes('wiele')) add(5, 'Boli w wielu miejscach', 'Dlatego w planie jest dziś jedno. Jeśli trwa to ponad 3 miesiące, porozmawiaj o tym z lekarzem.');
  if (k.about?.includes('sen')) add(5, 'Ostatnio sen jest słaby', 'Po złych nocach boli mocniej. Wieczorem pomoże spokojny zestaw na sen.', '/emocje/bezsennosc');
  if (k.about?.includes('stres')) add(5, 'Ostatnio jest dużo stresu', 'Stres podkręca napięcie i ból. Dołóż spokojny zestaw na stres.', '/emocje/stres');
  if (k.about?.includes('wraca')) add(4, 'Ten ból już kiedyś był', 'Gdy minie, rób ćwiczenia jeszcze 2 razy w tygodniu przez 2–3 miesiące.');
  return l.sort((a, b) => a.p - b.p);
}
