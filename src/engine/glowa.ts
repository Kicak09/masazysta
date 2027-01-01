import type { Gate } from '../types';
import { GATES } from '../data/gates';

/** Wywiad o bólu głowy. Progi z ICHD-3 (duński program 2021), POUND (Detsky 2006) i ID-Migraine (Lipton 2003). Kolejność i progi „może” są nasze: docs/research/16-glowa-wywiad.md. */
export type Tak = 'tak' | 'nie' | 'nie-wiem';
export type Rodzaj = 'migrena' | 'napieciowy' | 'szyjny' | 'zuchwa' | 'klaster' | 'neuralgia' | 'ucisk' | 'wysilkowy';
export type Dokladka = 'leki' | 'przewlekly' | 'szyja' | 'zuchwa' | 'aura' | 'zatoki';
export type Czas = 'sekundy' | 'do3h' | '4-72h' | 'dluzej' | 'bez-przerwy' | 'nie-wiem';
export type Razy = 'pierwszy' | 'kilka' | '5-9' | '10';
export type Cecha = 'mdlosci' | 'swiatlo' | 'dzwiek' | 'jedna' | 'schody' | 'dzien' | 'aura' | 'lzawi' | 'chodzi' | 'od-karku' | 'aura-nowa';
/** Stany, przy których praca na szyi i głowie wymaga zgody lekarza: docs/research/18-glowa-techniki.md, 2.3. */
export type Zdrowie = 'krew' | 'ciaza' | 'kosci' | 'stawy' | 'wiotkie' | 'tetnice' | 'nic';
export type Budzi = 'szyja' | 'zucie' | 'okulary' | 'wysilek' | 'infekcja' | 'nic';
export interface Glowa {
  gates: string[]; clear: boolean;
  /** Czy głowa boli w tej chwili: od tego zależy, co wolno zrobić teraz. */
  teraz: 'napad' | 'lekko' | 'nie' | null;
  razy: Razy | null; dni: '0-3' | '4-14' | '15' | 'nie-wiem' | null; dlugo: boolean | null;
  zwykle: '0-9' | '10-14' | '15' | 'nie-wiem' | null; mocne: '0' | '0-9' | '10' | 'nie-wiem' | null; razem: '0-9' | '10' | 'nie-wiem' | null;
  zdrowie: Zdrowie[];
  dwa: boolean | null; czas: Czas | null; jaki: 'pulsuje' | 'sciska' | 'klujacy' | 'nie-wiem' | null; sila: 'slaby' | 'sredni' | 'silny' | null;
  cechy: Partial<Record<Cecha, Tak>>; budzi: Budzi[];
  /** Obrót głowy: wyraźnie mniej w jedną stronę. Ucisk żwacza i skroni albo szerokie otwarcie ust: dokładnie ten ból. */
  testy: Partial<Record<'obrot' | 'zwacz', Tak>>;
}
export const nowa = (p: Partial<Glowa> = {}): Glowa => ({ gates: [], clear: false, teraz: null, razy: null, dni: null, dlugo: null, zwykle: null, mocne: null, razem: null, zdrowie: [], dwa: null, czas: null, jaki: null, sila: null, cechy: {}, budzi: [], testy: {}, ...p });

const MIEJSCA = ['czolo', 'skron', 'ciemie', 'potylica', 'oko'];
/** Pytania alarmowe dla głowy, bez względu na to, gdzie dokładnie boli. */
const W_GLOWIE: Record<string, Partial<Gate>> = {
  'g-najgorszy': { note: 'Nie chodzi o krótkie strzały trwające sekundy ani o ból klasterowy rozpoznany przez lekarza, taki sam jak zawsze.' },
  /* W dziale bólu głowy o objawy narastające od dni pyta osobno g-neuro. */
  'g-udar': { head: 'Nagle, w kilka minut', note: 'Nie chodzi o aurę rozpoznaną przez lekarza, taką samą jak zawsze.' },
  /* Zwykły katar i ból głowy to nie powód, żeby jechać na SOR. */
  'g-neuro': { note: 'Nie chodzi o rozpoznaną aurę ani o wymioty w napadzie migreny takim jak zawsze.' },
  'g-goraczka': { any: ['gorączka lub dreszcze', 'skóra na głowie lub twarzy jest gorąca, czerwona albo ma ropę', 'wysypka lub pęcherzyki'] },
};
export const alarmy = (): Gate[] => GATES.filter((g) => g.id !== 'g-leki' && (g.groups === 'all' || g.groups.includes('glowa')) && (!g.sports) && (!g.places || g.places.some((p) => MIEJSCA.includes(p)))).map((g) => ({ ...g, ...W_GLOWIE[g.id] }));

export interface Trop { id: Rodzaj; fit: 'pasuje' | 'moze'; za: string[] }
export interface Wynik {
  tropy: Trop[]; dokladki: Dokladka[];
  /** Kiedy do lekarza i dlaczego. */
  lekarz: 'dzis' | 'tydzien' | null; czemu: string[];
  /** Pytania bez odpowiedzi, które zmieniłyby wynik. */
  brak: string[]; malo: boolean;
  /** `napad`: teraz mocno boli, więc najpierw plan na napad. `zgoda`: najpierw lekarz. */
  rece: 'tak' | 'lekko' | 'napad' | 'zgoda' | 'nie'; leki: boolean;
  /** Jedna strona boli bez przerwy: najpierw badanie, a nie dzienniczek. */
  staly: boolean;
  /** Ciąża, leki na krzepliwość albo przebyty udar: bez ibuprofenu i aspiryny na własną rękę. */
  ostroznie: boolean;
}

const jest = (k: Glowa, c: Cecha) => k.cechy[c] === 'tak', nieMa = (k: Glowa, c: Cecha) => k.cechy[c] === 'nie';
const ile = (...x: boolean[]) => x.filter(Boolean).length;
const NAZWA: Record<Cecha, string> = { mdlosci: 'mdłości', swiatlo: 'razi światło', dzwiek: 'przeszkadzają dźwięki', jedna: 'boli jedna strona', schody: 'chodzenie po schodach nasila ból', dzien: 'ból przerywa dzień', aura: 'zaburzenia widzenia lub mrowienie przed bólem', lzawi: 'łzawi oko albo cieknie nos', chodzi: 'nie da się usiedzieć', 'od-karku': 'ból idzie od karku, zawsze po tej samej stronie', 'aura-nowa': 'aura pierwszy raz' };

/** Pięć cech POUND: pulsuje, 4–72 h, jedna strona, mdłości, przerywa dzień. */
export const pound = (k: Glowa) => ile(k.jaki === 'pulsuje', k.czas === '4-72h', jest(k, 'jedna'), jest(k, 'mdlosci'), jest(k, 'dzien'));
export function migrena(k: Glowa): Trop | null {
  const c = ile(jest(k, 'jedna'), k.jaki === 'pulsuje', k.sila === 'sredni' || k.sila === 'silny', jest(k, 'schody')) >= 2, d = jest(k, 'mdlosci') || (jest(k, 'swiatlo') && jest(k, 'dzwiek'));
  const kryteria = [k.razy === '5-9' || k.razy === '10', k.czas === '4-72h', c, d], p = pound(k), id = ile(jest(k, 'mdlosci'), jest(k, 'swiatlo'), jest(k, 'dzien'));
  const za = [...(['mdlosci', 'swiatlo', 'dzwiek', 'jedna', 'schody', 'dzien', 'aura'] as const).filter((x) => jest(k, x)).map((x) => NAZWA[x]), ...(k.jaki === 'pulsuje' ? ['ból pulsuje'] : []), ...(k.czas === '4-72h' ? ['trwa od 4 godzin do 3 dni'] : [])];
  if (ile(...kryteria) === 4 || p >= 4) return { id: 'migrena', fit: 'pasuje', za };
  return (ile(...kryteria) === 3 && (c || d)) || p === 3 || id >= 2 ? { id: 'migrena', fit: 'moze', za } : null;
}
export function napieciowy(k: Glowa): Trop | null {
  if (!nieMa(k, 'mdlosci') || (jest(k, 'swiatlo') && jest(k, 'dzwiek')) || k.czas === 'sekundy' || k.razy === 'pierwszy' || (k.czas === 'bez-przerwy' && jest(k, 'jedna'))) return null;
  const cechy: [boolean, string][] = [[nieMa(k, 'jedna'), 'boli z obu stron'], [k.jaki === 'sciska', 'ból ściska, nie pulsuje'], [k.sila === 'slaby' || k.sila === 'sredni', 'ból słaby lub średni'], [nieMa(k, 'schody'), 'chodzenie go nie nasila']];
  const za = cechy.filter((x) => x[0]).map((x) => x[1]); if (za.length < 2) return null;
  return { id: 'napieciowy', fit: za.length >= 3 && k.razy === '10' && k.czas !== 'nie-wiem' && k.czas !== null ? 'pasuje' : 'moze', za: [...za, 'bez mdłości'] };
}
const klaster = (k: Glowa): Trop | null => (k.czas === 'do3h' && k.sila === 'silny' && jest(k, 'jedna') && (jest(k, 'lzawi') || jest(k, 'chodzi')) ? { id: 'klaster', fit: 'moze', za: ['bardzo silny ból jednej strony, krócej niż 4 godziny', ...(['lzawi', 'chodzi'] as const).filter((x) => jest(k, x)).map((x) => NAZWA[x])] } : null);
const neuralgia = (k: Glowa): Trop | null => (k.czas === 'sekundy' && k.jaki === 'klujacy' ? { id: 'neuralgia', fit: 'moze', za: ['krótkie strzały, od sekund do 2 minut'] } : null);

export function wynik(k: Glowa): Wynik {
  const m = migrena(k), n = napieciowy(k), tropy: Trop[] = [], dokladki: Dokladka[] = [], czemu: string[] = []; let lekarz: Wynik['lekarz'] = null;
  const idz = (kiedy: 'dzis' | 'tydzien', why: string) => { czemu.push(why); if (lekarz !== 'dzis') lekarz = kiedy; };
  const kl = klaster(k), ne = neuralgia(k); if (kl) tropy.push(kl); if (m?.fit === 'pasuje') tropy.push(m); if (ne) tropy.push(ne);
  if (k.budzi.includes('okulary') && k.czas !== '4-72h' && k.czas !== 'dluzej' && k.czas !== 'bez-przerwy') tropy.push({ id: 'ucisk', fit: 'moze', za: ['zaczyna się pod okularami, opaską lub kaskiem'] });
  if (k.budzi.includes('wysilek')) { tropy.push({ id: 'wysilkowy', fit: 'moze', za: ['przychodzi w trakcie lub po mocnym wysiłku'] }); idz('tydzien', 'Ból głowy od mocnego wysiłku trzeba raz sprawdzić u lekarza, zanim uznacie go za niegroźny.'); }
  /* Pełny obraz napięciowego wygrywa z migreną, której brakuje jednego kryterium (ICHD-3, 1.5). */
  if (n?.fit === 'pasuje' && m?.fit === 'moze') tropy.push(n, m); else { if (m?.fit === 'moze') tropy.push(m); if (n && m?.fit !== 'pasuje') tropy.push(n); }
  // Szyja i żuchwa: same ruchy to za mało, potrzebny jest też test. Nigdy nie odejmują punktów migrenie.
  const szyja = k.budzi.includes('szyja') && k.testy.obrot === 'tak', szczeka = k.budzi.includes('zucie') && k.testy.zwacz === 'tak';
  /** Migrena bez mdłości i bez światła z dźwiękiem to słaby trop: wtedy szyja albo żuchwa z własnym testem idzie przodem. */
  const mocna = !!m && (m.fit === 'pasuje' || jest(k, 'mdlosci') || jest(k, 'swiatlo') || jest(k, 'dzwiek'));
  if (szyja) { if (!mocna && !kl && !ne && jest(k, 'jedna') && jest(k, 'od-karku')) tropy.unshift({ id: 'szyjny', fit: 'moze', za: ['ruch lub ustawienie szyi wywołuje ból', 'głowa obraca się mniej w jedną stronę', NAZWA['od-karku']] }); else dokladki.push('szyja'); }
  if (szczeka) { if (!mocna && !kl && !ne) tropy.unshift({ id: 'zuchwa', fit: 'moze', za: ['żucie lub zaciskanie zmienia ból', 'ucisk mięśni żucia albo szerokie otwarcie ust to dokładnie ten ból'] }); else dokladki.push('zuchwa'); }
  const przewlekly = k.dni === '15' && k.dlugo === true, leki = k.zwykle === '15' || k.mocne === '10' || (k.zwykle === '10-14' && k.mocne !== '0') || (k.mocne !== '0' && k.razem === '10');
  if (przewlekly) { dokladki.push('przewlekly'); idz('tydzien', 'Głowa boli 15 dni w miesiącu lub więcej, od ponad 3 miesięcy.'); }
  if (k.dni === '15' && k.dlugo !== true) idz('tydzien', 'Głowa boli co najmniej co drugi dzień, a to coś nowego.');
  if (leki) { dokladki.push('leki'); idz('tydzien', 'Leki przeciwbólowe bierzesz tak często, że same mogą podtrzymywać ból.'); }
  if (jest(k, 'aura')) { dokladki.push('aura'); if (jest(k, 'aura-nowa') || k.razy === 'pierwszy') idz('tydzien', 'Pierwszą aurę albo aurę przy antykoncepcji z estrogenem ocenia lekarz. Po 50. roku życia albo przy wątpliwościach: jeszcze dziś.'); }
  if (k.budzi.includes('infekcja')) dokladki.push('zatoki');
  if (kl) idz(k.razy === 'pierwszy' ? 'dzis' : 'tydzien', 'Taki obraz pasuje do bólu klasterowego. Leczy go lekarz, i to skutecznie.');
  if (ne) idz('tydzien', 'Strzały jak prąd to zwykle podrażniony nerw. Rozpoznanie stawia lekarz.');
  if (k.razy === 'pierwszy' && (k.sila === 'silny' || k.czas === 'dluzej' || k.czas === 'bez-przerwy')) idz('dzis', 'To pierwszy taki ból i jest silny albo nie mija.');
  if (k.razy === 'pierwszy' && k.zdrowie.includes('ciaza')) idz('dzis', 'Nowy ból głowy w ciąży lub po porodzie sprawdza się od razu, razem z ciśnieniem.');
  if (k.teraz === 'napad' && k.zdrowie.includes('ciaza')) idz('dzis', 'Silny ból głowy w ciąży lub po porodzie: od razu SOR położniczy albo 112.');
  if (m && k.czas === 'dluzej') idz('dzis', 'Napad z cechami migreny trwa ponad 3 dni.');
  const staly = k.czas === 'bez-przerwy' && jest(k, 'jedna');
  if (k.czas === 'bez-przerwy') idz('tydzien', staly ? 'Stały ból jednej strony głowy trzeba zbadać. Niektóre takie bóle mijają dopiero po konkretnym leku.' : 'Ból nie mija ani na chwilę.');
  const pyt: [unknown, string][] = [[k.razy, 'ile razy już tak bolało'], [k.czas === 'nie-wiem' ? null : k.czas, 'jak długo trwa ból bez leku'], [k.jaki === 'nie-wiem' ? null : k.jaki, 'czy pulsuje, czy ściska'], [k.sila, 'jak mocno boli'], ...(['mdlosci', 'swiatlo', 'dzwiek', 'jedna', 'schody', 'dzien'] as const).map((c): [unknown, string] => [k.cechy[c] === 'nie-wiem' ? null : k.cechy[c], { mdlosci: 'czy są mdłości', swiatlo: 'czy razi światło', dzwiek: 'czy przeszkadzają dźwięki', jedna: 'czy boli jedna strona', schody: 'czy ruch nasila ból', dzien: 'czy ból przerywa dzień' }[c]])];
  const brak = pyt.filter((x) => !x[0]).map((x) => x[1]), top = tropy.slice(0, 2), malo = !top.length || (brak.length >= 3 && !top.some((x) => x.fit === 'pasuje')) || k.razy === 'pierwszy';
  return { tropy: top, dokladki, lekarz, czemu, brak, malo, leki, staly, ostroznie: k.zdrowie.some((x) => x === 'krew' || x === 'ciaza' || x === 'tetnice'), rece: kl || staly || lekarz === 'dzis' ? 'nie' : k.zdrowie.some((x) => x !== 'nic') ? 'zgoda' : k.teraz === 'napad' ? 'napad' : m || ne || malo ? 'lekko' : 'tak' };
}

/** Jeden dzień w dzienniczku. Leki liczy się w dniach, nie w tabletkach. */
export interface BolDzien { dzien: string; bol: number; godzin: number | null; cechy: ('jedna' | 'pulsuje' | 'mdlosci' | 'swiatlo' | 'dzwiek' | 'schody' | 'aura' | 'kark' | 'miesiaczka' | 'trening')[]; lek: 'nie' | 'zwykly' | 'mocny' | null }
const DZIEN = /^\d{4}-\d{2}-\d{2}$/;
export const cleanBole = (x: unknown): BolDzien[] => (Array.isArray(x) ? x.filter((d): d is BolDzien => !!d && DZIEN.test(d.dzien) && typeof d.bol === 'number' && d.bol >= 0 && d.bol <= 10).map((d) => ({ dzien: d.dzien, bol: d.bol, godzin: typeof d.godzin === 'number' && d.godzin > 0 && d.godzin <= 24 ? d.godzin : null, cechy: Array.isArray(d.cechy) ? d.cechy : [], lek: d.lek === 'zwykly' || d.lek === 'mocny' || d.lek === null ? d.lek : 'nie' })) : []);
export function cleanGlowa(x: unknown): Glowa | null { const o = x as Partial<Glowa> | null; return o && typeof o === 'object' && Array.isArray(o.gates) && Array.isArray(o.budzi) && (o.zdrowie === undefined || Array.isArray(o.zdrowie)) && !!o.cechy && !!o.testy ? { ...nowa(), ...o } : null; }
export interface Podsumowanie { dni: number; bol: number; lek: number; mocny: number; migrenowe: number; ile: number }
/** Ostatnie 28 dni: ile dni z bólem, z lekiem i ile z cechami migreny. `ile`: od kiedy prowadzony jest dzienniczek, najwyżej 28. */
export function podsumuj(l: BolDzien[], dzis: string): Podsumowanie {
  const n = (d: string) => Math.round((Date.parse(dzis) - Date.parse(d)) / 864e5), w = l.filter((d) => n(d.dzien) >= 0 && n(d.dzien) < 28), b = w.filter((d) => d.bol > 0), pierwszy = l.reduce((m, d) => Math.max(m, n(d.dzien)), -1);
  return { dni: w.length, bol: b.length, lek: w.filter((d) => d.lek === 'zwykly' || d.lek === 'mocny').length, mocny: w.filter((d) => d.lek === 'mocny').length, migrenowe: b.filter((d) => d.cechy.includes('mdlosci') || (d.cechy.includes('swiatlo') && d.cechy.includes('dzwiek'))).length, ile: Math.min(28, pierwszy + 1) };
}
