import { CONDITIONS, MUSCLES, TESTS } from '.';
import { EXTRAS } from './dodatkowe';
import { TEST_PRO } from './testy';
import { CLASSICS } from './klasyczne';
import { BONES } from './atlas';
import { JOINTS } from './joints';
import { PLACE, PLACES } from './places';
import { EXERCISES } from './exercises';
import { EMOTIONS } from './emotions';
import { ROUTINES } from './routines';

/** Wyszukiwarka: zna mięśnie po polsku i po łacinie, kości, miejsca, dolegliwości i ćwiczenia. Nie wymaga polskich znaków ani właściwej końcówki. */
export type HitKind = 'boli' | 'test' | 'kosc' | 'miesien' | 'cwiczenie' | 'staw' | 'emocja' | 'procedura';
export interface Hit { kind: HitKind; id: string; title: string; sub: string; href: string; pro?: string; tendon?: true; more?: true; near?: true; said?: true }   // near: nic nie pasuje dokładnie, to tylko najbliższe
export const KIND: Record<HitKind, string> = { boli: 'Coś boli', test: 'Test', kosc: 'Kość', miesien: 'Mięsień', cwiczenie: 'Ćwiczenie', staw: 'Ruch w stawie', emocja: 'Emocje w ciele', procedura: 'Procedura krok po kroku' };
interface Entry extends Hit { words: string[]; name: string[] }
export const plain = (s: string): string => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const ENDS = ['iego', 'owej', 'owym', 'ami', 'ach', 'ego', 'emu', 'owy', 'owa', 'owe', 'iem', 'ich', 'ych', 'ow', 'om', 'em', 'ie', 'ia', 'ii', 'ej', 'ym', 'im', 'ek', 'ka', 'ki', 'ce', 'cy', 'us', 'is', 'um', 'y', 'i', 'a', 'e', 'o', 'u'];
/** Obcina końcówkę, żeby „strzałkowego” i „strzałkowy” znaczyły to samo. */
export const stem = (w: string): string => { if (w.length < 5) return w; const e = ENDS.find((x) => w.endsWith(x) && w.length - x.length >= 4); return e ? w.slice(0, -e.length) : w; };
/** Potoczne słowa i odmiany, których nie ma w nazwach. */
const SAME: Record<string, string> = {
  kolce: 'kolec', kolcow: 'kolec', guzy: 'guz', guzki: 'guzek', wyrostki: 'wyrostek', kretarze: 'kretarz', lopatki: 'lopatka', glowy: 'glowa', migrena: 'glowa', kregi: 'kregoslup', kregow: 'kregoslup', krzyza: 'ledzwie', krzyz: 'ledzwie', krzyzu: 'ledzwie', plecow: 'plecy', szyi: 'szyja', szyje: 'szyja', barku: 'bark', barki: 'bark', reki: 'reka', rece: 'reka', dloni: 'dlon', lokcia: 'lokiec', lokcie: 'lokiec', nogi: 'noga', stop: 'stopa', piety: 'pieta', posladek: 'posladek', posladka: 'posladek', dupa: 'posladek', tylek: 'posladek', biodra: 'biodro', bioder: 'biodro', kolana: 'kolano', kolan: 'kolano', kostki: 'kostka', kostek: 'kostka', lydki: 'lydka', uda: 'udo', ud: 'udo', szczeka: 'zuchwa', szczeki: 'zuchwa', peroneus: 'fibularis', czworka: 'quadriceps', czworki: 'quadriceps', czworke: 'quadriceps', tylu: 'tyl', dwojka: 'hamstring', dwojki: 'hamstring', czworoglowy: 'quadriceps', czworoglowego: 'quadriceps', rotatory: 'stozek', shin: 'golen', piszczele: 'golen',
};
const words = (...t: (string | undefined)[]) => plain(t.filter(Boolean).join(' ')).split(' ').filter((w) => w.length > 1);
const PLACE_SAY: Record<string, string> = {
  czolo: 'bol glowy migrena', skron: 'bol glowy', ciemie: 'bol glowy', potylica: 'bol glowy tyl glowy', 'podstawa-czaszki': 'bol glowy kark', oko: 'bol glowy', kark: 'szyja kark', ledzwie: 'ledzwie krzyz plecy dol plecow', 'bok-ledzwi': 'ledzwie krzyz plecy', 'plecy-srodek': 'plecy', 'miedzy-lopatkami': 'plecy lopatka', zuchwa: 'szczeka zacisnieta zacisniete zaciskam zaciskanie zaciskac zeby zebami zgrzytam zgrzytanie bruksizm', 'bark-gora': 'kaptur bark ramie', 'biodro-bok': 'biodro kretarz', 'golen-brzeg': 'golen piszczel shin splints', achilles: 'pieta sciegno', 'pieta-spod': 'pieta podeszwa rozciegno', sklepienie: 'podeszwa luk stopy', pachwina: 'pachwina biodro',
};
const MUSCLE_SAY: Record<string, string> = {
  adductores: 'grzebieniowy pachwina',
  fibulares: 'peroneus longus brevis fibularis strzalkowe', 'trapezius-gora': 'kaptur trapez kark', 'trapezius-srodek': 'trapez', 'trapezius-dol': 'trapez', scm: 'scm mos mostkowo obojczykowo sutkowy sternocleidomastoideus szyja', gastrocnemius: 'lydka triceps surae trojglowy lydki', soleus: 'lydka triceps surae trojglowy lydki', 'gluteus-maximus': 'posladek', 'gluteus-medius': 'posladek biodro', 'gluteus-minimus': 'posladek biodro', piriformis: 'posladek gruszka', tfl: 'tfl tensor fasciae latae biodro naprezacz itb pasmo', 'rectus-femoris': 'czworoglowy quadriceps udo', 'vastus-lateralis': 'czworoglowy quadriceps udo pasmo', 'vastus-medialis': 'czworoglowy quadriceps lza vmo', 'biceps-femoris': 'dwuglowy uda tyl uda hamstring kulszowo goleniowe', semitendinosus: 'tyl uda hamstring kulszowo goleniowe polblony', longissimus: 'erector spinae prostownik grzbietu ledzwie krzyz kregoslup plecy', iliocostalis: 'erector spinae prostownik grzbietu ledzwie krzyz plecy', multifidus: 'erector spinae ledzwie krzyz kregoslup', 'quadratus-lumborum': 'ledzwie krzyz ql', suboccipitales: 'kark potylica bol glowy', splenius: 'kark szyja', 'semispinalis-capitis': 'kark szyja', 'levator-scapulae': 'kark lopatka szyja', masseter: 'zuchwa szczeka zeby', temporalis: 'skron bol glowy zuchwa', infraspinatus: 'bark stozek rotatory lopatka', supraspinatus: 'bark stozek rotatory', 'teres-minor': 'bark stozek', 'tibialis-anterior': 'golen piszczel', 'tibialis-posterior': 'golen piszczel shin splints', diaphragma: 'oddech przepona zebra', iliacus: 'biodro biodrowo ledzwiowy iliopsoas zginacz', 'flexores-carpi': 'fcr fcu flexor carpi radialis ulnaris promieniowy lokciowy', 'extensor-carpi-radialis': 'ecrl ecrb', 'extensor-digitorum': 'edc', 'biceps-brachii': 'dwuglowy ramienia biceps', psoas: 'biodro iliopsoas ledzwiowy biodrowo ledzwiowy iliopsoas zginacz',
};
/** Tak ludzie mówią o dolegliwościach. */
const COND_SAY: Record<string, string> = {
  'g-zuchwa': 'szczeka zuchwa zacisnieta zacisniete zaciskam zaciskanie zaciskac zeby zebami zgrzytam zgrzytanie bruksizm skroniowo zuchwowy', 'g-napieciowy': 'potylica tyl glowy obrecz sciska glowe komputer', 'g-sztywny-kark': 'zesztywnial przewialo zawialo nie moge krecic glowa szyja', 'g-trapez': 'kark bark sztywny komputer biurko', 'g-krzyz': 'plecy ledzwie dol plecow lumbago postrzal korzonki', 'g-rwa': 'korzonki noga kulszowa posladek', 'g-migrena': 'pulsuje mdlosci swiatlo', 'g-ciesn': 'dlon mrowienie noc palce dretwieja', 'k-krzyz-sport': 'plecy ledzwie korzonki',
};
/** Najczęstsze sprawy idą w górę listy, rzadkie i po urazie na dół. */
const OFTEN = new Set(['g-napieciowy', 'g-trapez', 'g-krzyz', 'g-zuchwa', 'k-rzepkowo-udowy', 'k-kretarz', 'potylica', 'ledzwie', 'kark', 'biodro-bok', 'lydka-wewn']), SELDOM = new Set(['i-duszenie', 'g-naczynia', 'g-tetnica-skroniowa', 'i-kregoszczelina', 'g-krzyz-wyprost', 'g-krzyz-zapalny', 's-lydka-naderwanie', 's-achilles-zerwanie', 'k-zerwany-wyprost', 'k-dwuglowy-naderwanie', 'k-czworoglowy-naderwanie', 's-zlamanie-kostki', 'g-bark-uraz', 'i-zerwanie-sztanga', 'k-zmeczeniowe-krzyzowa', 'g-neuralgia-potyliczna']);
const TENDON = new Set(['achilles']);
const BONE_SAY: Record<string, string> = { ogonowa: 'guziczna coccyx', 'kolec-tylny': 'psis sips dolek krzyzowo biodrowy', 'kolec-przedni': 'asis sias', guzowatosc: 'guzek piszczeli osgood', lodkowata: 'guzek kosci lodkowatej navicularis', kretarz: 'trochanter', 'guz-kulszowy': 'guzowatosc kulszowa siedzenie', potylica: 'inion guzek potyliczny' };
/** Nazwy z zajęć, które prowadzą do tego samego pytania. Testów Spurlinga i Jobe’a apka nie uczy, więc pokazuje to, co sprawdza podobną rzecz. */
const TEST_SAY: Record<string, string> = {
  'tg-szyja-czy-bark': 'spurling korzen szyjny', 'tg-luk-bolesny': 'jobe empty can pusta puszka nadgrzebieniowy', 'tg-phalen': 'tinel ciesn nadgarstka',
  't-noble': 'it band itb itbs pasmo biodrowo piszczelowe', 't-ucisk-miednicy': 'staw krzyzowo biodrowy', 't-kolano-pionowo': 'staw krzyzowo biodrowy', 't-slr': 'nerw kulszowy ischias', 't-slr-zdrowa': 'nerw kulszowy ischias',
};
const MORE_SAY: Record<string, string> = {
  'k-itb': 'it band itb itbs pasmo biodrowo piszczelowe', 'k-rwa-kulszowa': 'ischias nerw kulszowy rwa', 'g-rwa': 'ischias nerw kulszowy', 'k-gruszkowaty': 'nerw kulszowy', 'k-krzyzowo-biodrowy': 'staw krzyzowo biodrowy si', 'g-stozek': 'jobe', 'g-ciesn': 'tinel', 's-kanal-stepu': 'tinel',
  'nadklykiec-boczny-uda': 'klykiec', 'nadklykiec-boczny': 'klykiec', 'nadklykiec-przysrodkowy': 'klykiec', 'kolec-tylny': 'staw krzyzowo biodrowy',
};
const EMO_SAY: Record<string, string> = {
  zlosc: 'zly wsciekly nerwy agresja szczeka zacisnieta zaciskam zeby piesci', lek: 'strach stres nerwy panika niepokoj boje', 'napiecie-przed-startem': 'stres trema zawody', stres: 'nerwy napiecie zmeczenie spiety', przeciazenie: 'stres zmeczenie', bezsennosc: 'sen spac nie moge zasnac noc', smutek: 'placz zal strata depresja', samotnosc: 'przytulenie', trauma: 'stres wypadek', gula: 'placz', radosc: 'szczescie',
};
/** Słowa, które w anatomii znaczą to samo albo są mylone. */
const ALIKE: string[][] = [['guzek', 'guz', 'guzowatosc', 'tuberositas', 'tuberculum', 'tuber'], ['kolec', 'wyrostek', 'spina', 'processus', 'kolczysty'], ['brzeg', 'krawedz', 'grzebien', 'margo', 'crista'], ['szpara', 'szczelina'], ['glowa', 'glowka', 'caput']];
const KIN = new Map(ALIKE.flatMap((g) => g.map((w) => [w, g] as const)));
const EXTRA_SAY: Record<string, string> = { 'rotatores-coxae': 'gemelli obturator zaslaniacz blizniacze czworoboczny uda', 'vastus-intermedius': 'quadriceps czworoglowy uda' };
/** Zapytanie słowo w słowo takie jak nazwa, także fachowa albo łacińska. */
const exact = (e: Entry, q: string): boolean => [e.title, e.pro, e.sub].some((x) => !!x && plain(x).replace(/^musculus /, '') === q.replace(/^musculus |^m /, ''));
let made: Entry[] | null = null;
function index(): Entry[] {
  if (made) return made; const e = (kind: HitKind, id: string, title: string, sub: string, href: string, ...say: (string | undefined)[]): Entry => ({ kind, id, title, sub, href, name: words(title), words: words(title, sub, ...say) });
  return (made = [
    ...PLACES.map((p) => e('boli', p.id, p.name, 'Dobierz pytania, testy i pomoc', `/boli/tu/${p.id}`, p.group === 'bark' ? 'bark' : p.group, PLACE_SAY[p.id])),
    ...CONDITIONS.filter((c) => Object.keys(c.places).length > 0).map((c) => { const id = Object.entries(c.places).sort((a, b) => b[1] - a[1])[0]![0]; const g = GLOWA_TYP[c.id]; return e('boli', c.id, c.name, g ? 'Dział „Ból głowy”: wywiad, testy i plan' : 'Sprawdź w „Co boli?”', g ?? `/boli/tu/${id}`, COND_SAY[c.id], MORE_SAY[c.id]); }),
    ...MUSCLES.map((m) => e('miesien', m.id, m.pl, m.lat, `/punkt/${m.points[0]!.id}/R/gabinet`, MUSCLE_SAY[m.id], m.points.map((p) => p.name).join(' '))),
    ...EXTRAS.map((m) => e('miesien', m.id, m.pl, m.lat, `/nauka/${m.id}`, EXTRA_SAY[m.id])),
    ...BONES.map((b) => ({ ...e('kosc', b.id, b.name, [b.pro, b.lat].filter(Boolean).join(', '), `/kosci/${b.id}`, ...(b.say ?? []), BONE_SAY[b.id], MORE_SAY[b.id], /^(c|th|l)\d+$/.test(b.id) ? 'wyrostek kolczysty kolce kregu' : ''), ...(b.pro ? { pro: b.pro } : {}), ...(TENDON.has(b.id) ? { tendon: true as const } : {}) })),
    ...TESTS.filter((t) => !t.part).map((t) => e('test', t.id, t.name, TEST_PRO[t.id] ?? PLACE[t.focus]!.name, `/testy/${t.id}`, 'test testy', PLACE[t.focus]!.name, TEST_SAY[t.id])),
    ...CLASSICS.map((t) => e('test', `klasyczny-${t.id}`, t.name, 'Test z zajęć, pokazany w ruchu', `/testy/klasyczne/${t.id}`, 'test testy', t.checks, t.say)),
    e('test', 'testy', 'Testy', 'Wszystkie, od głowy do stóp', '/testy', 'testy kliniczne ortopedyczne badanie'),
    e('procedura', 'jak-biegac', 'Jak biegać', 'Dobry krok, błędy i buty w ruchu', '/bieganie', 'bieganie bieg technika krok buty novablast'),
    e('procedura', 'jak-plywac', 'Jak pływać kraulem', 'Ruch w wodzie, błędy i poprawki', '/plywanie', 'plywanie kraul technika basen'),
    e('kosc', 'pod-rzad', 'Obejrzyj 15 miejsc pod rząd', 'Powtórka kości bez klikania', '/kosci/pod-rzad', 'powtorka kolokwium struktury'),
    e('kosc', 'kregi', 'Policz kręgi', 'Od czaszki do krzyża', '/kosci/kregi', `kregoslup kolec liczenie ${[['c', 7], ['th', 12], ['l', 5]].flatMap(([k, n]) => Array.from({ length: +n! }, (_, i) => `${k}${i + 1}`)).join(' ')}`),
    e('boli', 'pilne', 'Kiedy 112, kiedy lekarz', 'Objawy, przy których się nie masuje', '/pilne', 'sor pogotowie alarm zakrzep zawal udar lekarz szpital pilne nagly'),
    ...EXERCISES.map((x) => e('cwiczenie', x.id, x.name, 'Ćwiczenie pokazane w ruchu', `/cwiczenia/${x.id}`)),
    ...EMOTIONS.map((x) => e('emocja', x.id, x.name, 'Co czuć w ciele i jak pomóc dotykiem', `/emocje/${x.id}`, 'emocje', EMO_SAY[x.id])),
    ...ROUTINES.map((r) => e('procedura', r.id, r.name, r.who === 'sam' ? 'Robisz to sobie, zegar prowadzi' : 'Pomagasz komuś, zegar prowadzi', `/po/${r.id}`, 'masaz rozluznienie rozluznic', r.sport === 'biurko' ? 'praca komputer siedzenie krzeslo kark plecy' : r.sport ?? undefined)),
    ...JOINTS.map((j) => e('staw', j.id, j.name, 'Ruch w stawie bez bólu', `/stawy/${j.id}`, 'mulligan pas')),
  ]);
}
/** Gdy ktoś pisze, że boli, mięśnie, kości i testy schodzą pod „więcej”. */
/** Bóle głowy mają własny dział z dokładniejszym wywiadem. */
const GLOWA_TYP: Record<string, string> = { 'g-migrena': '/glowa/typ/migrena', 'g-napieciowy': '/glowa/typ/napieciowy', 'g-szyjnopochodny': '/glowa/typ/szyjny', 'g-neuralgia-potyliczna': '/glowa/typ/neuralgia' };
const HELPS = new Set<HitKind>(['boli', 'procedura', 'emocja', 'cwiczenie']), ACHE = new Set(['zacisnieta', 'zacisniete', 'zaciskam', 'zaciskanie', 'zgrzytam', 'zgrzytanie', 'migrena', 'korzonki', 'lumbago', 'postrzal', 'sztywny', 'sztywna', 'dretwieje', 'mrowieje', 'kluje', 'ciagnie', 'spiety', 'spieta', 'spiete']);
const SKIP = new Set(['boli', 'bol', 'mnie', 'moje', 'moj', 'miesien', 'miesnie', 'kosc', 'w', 'na', 'po', 'z', 'od', 'mam', 'jak', 'gdzie', 'jest', 'm', 'mm', 'musculus', 'musculi']);
export function search(q: string, max = 10): Hit[] {
  const raw = plain(q).split(' ').filter(Boolean); let ask = raw.filter((w) => !SKIP.has(w)); const hurts = raw.some((w) => w === 'boli' || w === 'bol'); if (!ask.length) ask = raw; if (ask.join('').length < 2) return [];
  const hit = (list: string[], w: string): number => { const s = stem(w), alt = SAME[w]; let best = 0; for (const x of list) { const v = x === w ? 4 : x.startsWith(w) ? 3 : alt && x.startsWith(stem(alt)) ? 2.5 : !alt && s.length >= 3 && x.startsWith(s) ? 2 : 0; if (v > best) best = v; } if (!best) for (const k of KIN.get(w) ?? []) if (list.includes(k)) return 1.5; return best; };
  const find = (miss: number) => index().map((e, i) => { let n = 0, lost = 0; for (const w of ask) { const a = hit(e.name, w), b = hit(e.words, w); if (!a && !b) { if (++lost > miss) return null; continue; } n += a ? a + 3 : b; } n += ask.length === 1 && e.name.length && hit([e.name[0]!], ask[0]!) ? 1.5 : 0; if (e.kind === 'boli' && hurts) n += 6; if (e.kind === 'test') n -= 2; if (e.id === 'kregi') n -= 3; if (OFTEN.has(e.id)) n += 3.5; if (SELDOM.has(e.id)) n -= 4; if (e.kind === 'boli' && e.id in PLACE) n += 1.5; if (e.kind === 'cwiczenie' || e.kind === 'staw') n -= 1.5; n -= Math.min(1.5, e.name.length * 0.15); if (exact(e, raw.join(' '))) n += 12; return { e, n, i }; }).filter((x): x is { e: Entry; n: number; i: number } => !!x);
  const ache = hurts || ask.some((w) => ACHE.has(w));
  // Gdy jedno słowo do niczego nie pasuje, pokazujemy najbliższe zamiast pustej listy.
  let out = find(0), near = false; if (!out.length && ask.length > 1) { out = find(1).filter((x) => x.n >= 4); near = out.length > 0; }
  // Krótkie słowo, które coś nazywa dokładnie („lęk”), nie łapie przy okazji słów zaczynających się tak samo („lekkie”).
  if (ask.length === 1 && ask[0]!.length <= 3) { const same = out.filter((x) => x.e.words.includes(ask[0]!)); if (same.length) out = same; }
  // Z każdego rodzaju bierzemy najlepsze, żeby kości nie zniknęły pod listą dolegliwości.
  const left: Record<HitKind, number> = { boli: ache ? 6 : 4, test: ask.length > 1 ? 6 : 3, miesien: 4, kosc: 4, cwiczenie: 2, staw: 2, emocja: 3, procedura: 3 }; return out.sort((a, b) => b.n - a.n || a.i - b.i).filter((x) => left[x.e.kind]-- > 0).slice(0, max).map(({ e }) => { const said = e.kind === 'kosc' && !!e.pro && ask.some((w) => !hit(e.name, w) && hit(words(e.sub), w) > 0); return { kind: e.kind, id: e.id, title: e.title, sub: e.sub, href: said ? `${e.href}/fachowe` : e.href, ...(said ? { said: true as const } : {}), ...(e.pro ? { pro: e.pro } : {}), ...(e.tendon ? { tendon: true as const } : {}), ...(ache && !HELPS.has(e.kind) ? { more: true as const } : {}), ...(near ? { near: true as const } : {}) }; });
}
