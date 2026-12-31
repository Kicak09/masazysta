import type { DyscId, Kiedy, Pose, Routine, RoutineStep } from '../types';
import { ZONES, type StrokeId, type ZoneId } from '../masaz/typy';

/**
 * Masaż przed i po sporcie. Każdy krok to jedno miejsce i jedna technika, a rysunek liczy się z tego samego opisu.
 * Dlaczego są wersje: żadna kolejność ani technika nie wygrała w badaniach, więc można wybierać to, co pasuje do dnia i do osoby.
 */
export const DYSC: { id: DyscId; n: string; po: string; przed: string }[] = [
  { id: 'bieganie', n: 'Bieganie', po: 'Po bieganiu', przed: 'Przed bieganiem' }, { id: 'plywanie', n: 'Pływanie', po: 'Po pływaniu', przed: 'Przed pływaniem' }, { id: 'rower', n: 'Rower', po: 'Po rowerze', przed: 'Przed rowerem' },
  { id: 'silownia-dol', n: 'Siłownia: nogi', po: 'Po treningu nóg', przed: 'Przed treningiem nóg' }, { id: 'silownia-gora', n: 'Siłownia: góra', po: 'Po treningu góry', przed: 'Przed treningiem góry' }, { id: 'pilka', n: 'Piłka nożna', po: 'Po meczu', przed: 'Przed meczem' },
  { id: 'rakieta', n: 'Tenis, padel, squash', po: 'Po grze', przed: 'Przed grą' }, { id: 'wspinaczka', n: 'Wspinaczka', po: 'Po wspinaniu', przed: 'Przed wspinaniem' }, { id: 'skoki', n: 'Siatkówka, koszykówka', po: 'Po meczu', przed: 'Przed meczem' },
  { id: 'narty', n: 'Narty, snowboard', po: 'Po nartach', przed: 'Przed nartami' }, { id: 'gory', n: 'Góry', po: 'Po wędrówce', przed: 'Przed wędrówką' },
];
export const KIEDY: { id: Kiedy; n: string; sub: string }[] = [{ id: 'przed', n: 'Przed', sub: 'Krótko i lekko, obok rozgrzewki' }, { id: 'po', n: 'Zaraz po', sub: 'Ten sam dzień, spokojnie' }, { id: 'jutro', n: 'Dzień, dwa po', sub: 'Gdy nogi albo ręce są sztywne' }];

/* ---------- co robią dłonie, słowami ---------- */
export const STROKE_NAME: Record<StrokeId, string> = { glaskanie: 'długie ruchy', 'na-zmiane': 'dłoń za dłonią', wyzymanie: 'wyżymanie', ugniatanie: 'ugniatanie', ucisk: 'ucisk dłoń na dłoni', rozsuwanie: 'rozsuwanie na boki', przedramie: 'przedramieniem', piesc: 'luźną pięścią', kciuki: 'kciukiem', oklepywanie: 'oklepywanie', wstrzasanie: 'potrząsanie mięśniem', kolka: 'wolne koła', trzymanie: 'spokojne dłonie' };
export const HOW: Record<StrokeId, string> = {
  glaskanie: 'Połóż obie dłonie płasko i jedź powoli w górę, w stronę tułowia. Na końcu rozsuń je na boki i wróć prawie bez nacisku.',
  'na-zmiane': 'Dłoń za dłonią: gdy jedna kończy drogę, druga już rusza z dołu. Nacisk równy, bez przerwy.',
  wyzymanie: 'Obejmij mięsień z góry obiema dłońmi. Jedna pcha od siebie, druga ciągnie do siebie, jak przy wyżymaniu ręcznika.',
  ugniatanie: 'Jedna dłoń zbiera mięsień i unosi go od kości, druga w tym czasie puszcza. Na zmianę, w rytmie spokojnego spaceru.',
  ucisk: 'Dłoń na dłoni, łokcie proste. Pochyl się i dociśnij ciężarem ciała, policz do dwóch, odpuść i przesuń się o pół dłoni.',
  rozsuwanie: 'Połóż nasady dłoni na środku mięśnia i dociśnij. Rozsuwaj je powoli na boki, potem wróć na środek trochę wyżej.',
  przedramie: 'Oprzyj miękką część przedramienia, nie łokieć. Sunie bardzo wolno, ciężarem ciała: jeden przejazd to dwa, trzy oddechy.',
  piesc: 'Oprzyj płaską część luźnej pięści, nadgarstek prosto. Jedź wolno w górę, ciężarem ciała.',
  kciuki: 'Kciuk robi krótkie, wolne ruchy w górę, pasek po pasku. Palce opierają się obok i trzymają rękę stabilnie.',
  oklepywanie: 'Dłonie jak miseczki, luźne nadgarstki. Klep lekko i sprężyście, na zmianę, około trzech razy na sekundę.',
  wstrzasanie: 'Obejmij mięsień luźno i kołysz go na boki, aż zacznie falować. Bez wciskania palców. Osoba nic nie napina.',
  kolka: 'Połóż płaską dłoń i rób wolne koła. Skóra jedzie razem z dłonią, dłoń się po niej nie ślizga.',
  trzymanie: 'Połóż ciepłe dłonie i nic nie rób. Pięć spokojnych oddechów, wydech dłuższy niż wdech.',
};
export const HERE: Partial<Record<`${ZoneId}|${StrokeId}`, string>> = {
  'plecy|glaskanie': 'Dłonie leżą po obu stronach kręgosłupa. Jedź powoli od krzyża w górę, potem rozsuń je na boki i wróć lekko.',
  'krzyz|glaskanie': 'Dłonie leżą po obu stronach kręgosłupa. Jedź powoli i lekko w górę, rozsuń je na boki i wróć.',
  'plecy|rozsuwanie': 'Połóż nasady dłoni po obu stronach kręgosłupa, na mięśniach. Rozsuwaj je powoli na boki i wróć bez nacisku.',
  'krzyz|rozsuwanie': 'Połóż nasady dłoni po obu stronach kręgosłupa, na mięśniach. Rozsuwaj je powoli na boki i wróć bez nacisku.',
  'klatka|glaskanie': 'Płaską dłonią jedź od mostka w stronę barku, tuż pod obojczykiem. Wolno, na wydechu.',
  'klatka|kolka': 'Płaska dłoń tuż pod obojczykiem, bliżej barku. Rób lekkie, wolne koła razem ze skórą.',
  'kaptur|glaskanie': 'Usiądź za głową. Płaską dłonią jedź po wierzchu od szyi w stronę barku, wolno, na wydechu.',
  'kaptur|ugniatanie': 'Usiądź za głową. Zbierz wałek mięśnia całą dłonią, unieś go i puść. Odcinek po odcinku, od szyi do barku.',
  'lopatka|glaskanie': 'Płaską dłonią jedź powoli po łopatce w górę, w stronę barku.',
  'stopa|kciuki': 'Kciuk robi krótkie, wolne ruchy po podeszwie, od palców w stronę pięty. Pozostałe palce trzymają stopę z drugiej strony.',
  'stopa|piesc': 'Luźną pięścią jedź wolno po podeszwie, od palców w stronę pięty.',
  'posladek|ucisk': 'Przez ręcznik. Dłoń na dłoni, w górnej, zewnętrznej części. Pochyl się, policz do dwóch, odpuść i przesuń się o pół dłoni.',
  'posladek|piesc': 'Przez ręcznik. Luźna pięść w górnej, zewnętrznej części. Jedź wolno w górę: pochylaj się, nie pchaj ręką.',
};
const ONE_HAND = 'Obejmij to miejsce dłonią i jedź powoli w stronę tułowia. Wracaj lekko, bez odrywania dłoni.';
const WARN: Record<ZoneId, string> = {
  'udo-przod': 'Zdejmij dłonie przed czerwonym znakiem. Wyżej jest pachwina.', 'udo-tyl': 'Zdejmij dłonie przed czerwonym znakiem, tuż pod pośladkiem.', lydka: 'Zdejmij nacisk przed czerwonym znakiem: to dół pod kolanem.', 'golen-przod': 'Po mięśniu obok kości, nigdy po samej kości.',
  stopa: 'Ostry ból w jednym punkcie: zostaw to miejsce.', posladek: 'Środek i dół zostaw w spokoju, tam biegnie duży nerw.', krzyz: 'Lekko i nie po samym kręgosłupie. Pod ostatnimi żebrami są nerki.', plecy: 'Nie po samym kręgosłupie. W pasie lżej.', lopatka: 'Omijaj wystający brzeg kości.',
  kaptur: 'Zostań na mięśniu. Nie schodź palcami na przód szyi.', 'bok-plecow': 'Nie wchodź palcami w głąb pachy.', triceps: 'Zostań na mięśniu. Po wewnętrznej stronie ramienia biegną nerwy.', biceps: 'Zostań na mięśniu. Po wewnętrznej stronie ramienia biegną nerwy.', przedramie: 'Nie uciskaj zgięcia łokcia.', klatka: 'Omijaj pierś i sam obojczyk.',
};
export const LEGS: ZoneId[] = ['udo-przod', 'udo-tyl', 'lydka', 'golen-przod', 'stopa', 'posladek'];
/** Ręcznik na leżącej osobie: od, do w metrach od stóp. Zostaje odkryte tylko to, co masujesz. */
export const COVER: Partial<Record<ZoneId, [number, number, number?]>> = { przedramie: [0.7, 1.0, 0.18], biceps: [0.7, 1.0, 0.18], klatka: [0.7, 1.0], lydka: [0.55, 1.02], plecy: [0.3, 0.9], krzyz: [0.3, 0.86], lopatka: [0.3, 0.92], kaptur: [0.3, 0.92], 'bok-plecow': [0.3, 0.92], triceps: [0.3, 0.92], stopa: [0.55, 1.02], posladek: [0.72, 1.0], 'golen-przod': [0.55, 1.02], 'udo-przod': [0.79, 1.02], 'udo-tyl': [0.77, 1.02] };

/* ---------- ruchy, w których porusza się cała noga albo ręka ---------- */
type Lie = Pose | 'siad' | 'bok';
const RIG: Record<string, { n: string; t: string; w: string; lie: Lie; mid?: true; noga?: true }> = {
  'm-lydka-ruch': { n: 'Łydka: ucisk z ruchem stopy', t: 'Nasada dłoni dociska łydkę i czeka. Druga dłoń powoli pcha podeszwę, żeby palce szły w stronę goleni, i odpuszcza. Pięć razy w połowie łydki, potem dwa palce wyżej, ale przed czerwonym znakiem.', w: 'Ma ciągnąć, nie boleć: najwyżej 4 na 10.', lie: 'brzuch', noga: true },
  'm-udo-tyl-ruch': { n: 'Tył uda: ucisk z ruchem kolana', t: 'Dłoń dociska szeroko i zostaje w miejscu. Druga ręka powoli opuszcza goleń, potem zgina kolano z powrotem. Pięć razy.', w: 'Prąd albo mrowienie w nodze: puść i omiń to miejsce.', lie: 'brzuch', noga: true },
  'm-udo-przod-ruch': { n: 'Przód uda: ucisk z ruchem kolana', t: 'Osoba siedzi i prostuje kolano. Dociśnij szeroko dłonią, a osoba powoli zgina kolano. Pięć razy, potem kawałek wyżej.', w: 'Boli rzepka: zmniejsz ruch albo opuść ten krok.', lie: 'siad', noga: true },
  'm-posladek-ruch': { n: 'Pośladek: ucisk z ruchem nogi', t: 'Przez ręcznik. Nasada dłoni dociska górną, zewnętrzną część. Druga ręka wolno odchyla goleń na zewnątrz i do środka.', w: 'Bez szarpania. Ból w kolanie albo pachwinie: przerwij.', lie: 'brzuch', noga: true },
  'm-noga-wstrzasanie': { n: 'Cała noga: potrząsanie', t: 'Jedna dłoń niesie piętę od spodu, druga trzyma kostkę z góry. Odchyl się lekko i drobno potrząsaj, aż fala dojdzie do biodra.', w: 'Tylko lekki odciąg. Boli kolano, kostka albo biodro: przerwij.', lie: 'plecy', noga: true },
  'm-noga-kolysanie': { n: 'Cała noga: kołysanie', t: 'Połóż dłonie nad kolanem i na goleni. Lekko pchnij i pozwól nodze wrócić samej. Jeden ruch na sekundę.', w: 'Noga ma być ciężka. Jeśli osoba pomaga, zwolnij.', lie: 'plecy', noga: true },
  'm-miednica-kolysanie': { n: 'Miednica i plecy: kołysanie', t: 'Jedna dłoń na boku miednicy, druga płasko obok kręgosłupa. Lekko pchnij i poczekaj, aż ciało wróci samo. Jeden ruch na sekundę.', w: 'Ma usypiać. Mdłości albo ból w krzyżu: przerwij.', lie: 'brzuch', mid: true },
  'm-reka-wstrzasanie': { n: 'Cała ręka: potrząsanie', t: 'Obejmij nadgarstek i przedramię, odsuń rękę od ciała, odchyl się lekko. Potrząsaj drobno, aż fala dojdzie do barku.', w: 'Nie ciągnij ręki nad głowę. Bark kiedyś wypadł: opuść ten krok.', lie: 'plecy' },
  'm-klatka-ruch': { n: 'Klatka: ucisk z ruchem ręki', t: 'Płaska dłoń trzyma miejsce tuż pod obojczykiem, bliżej barku. Druga ręka powoli odsuwa ramię w bok i wraca. Pięć razy.', w: 'Omijaj pierś. Mrowienie w ręce: puść.', lie: 'plecy' },
  'm-bok-plecow-ruch': { n: 'Bok pleców: ucisk z ruchem ręki', t: 'Nasada dłoni na boku pleców, szerokość dłoni pod pachą. Druga ręka powoli prowadzi ramię w stronę głowy i wraca. Pięć razy.', w: 'Nie wchodź w głąb pachy. Boli w barku: mniejszy ruch.', lie: 'bok' },
  'm-przedramie-ruch': { n: 'Przedramię: ucisk z ruchem dłoni', t: 'Kciuk trzyma miejsce na środku przedramienia, od strony dłoni. Druga ręka powoli odgina dłoń do tyłu i puszcza. Pięć razy.', w: 'Lekko, najwyżej 3 na 10. Ból jednego palca: nie odginaj.', lie: 'plecy' },
};
/** Ręcznik przy ruchach całej nogi. */
export const RIG_COVER: Record<string, [number, number, number?]> = { 'm-lydka-ruch': [0.6, 1.02], 'm-udo-tyl-ruch': [0.78, 1.02], 'm-posladek-ruch': [0.76, 1.0], 'm-miednica-kolysanie': [0.72, 1.0], 'm-noga-wstrzasanie': [0.78, 1.02], 'm-noga-kolysanie': [0.78, 1.02], 'm-reka-wstrzasanie': [0.7, 1.0], 'm-klatka-ruch': [0.7, 1.0], 'm-przedramie-ruch': [0.7, 1.0, 0.18] };
/** Czego nie przekraczać przy ruchu stawu: ten sam czerwony znak co przy zwykłym masażu tego miejsca. */
export const RIG_STOP: Record<string, ZoneId> = { 'm-lydka-ruch': 'lydka', 'm-udo-tyl-ruch': 'lydka', 'm-udo-przod-ruch': 'udo-przod', 'm-posladek-ruch': 'posladek', 'm-bok-plecow-ruch': 'bok-plecow', 'm-przedramie-ruch': 'przedramie' };
/** Znaki „Stop” w pracy na sobie (strona prawa, mm atlasu): gdzie wałek, piłka albo palce mają się zatrzymać. */
/** Dokładne miejsce, w które trafia palec w ruchu na sobie. */
export const TU: Record<string, { at: [number, number, number]; t: string }> = { 'g-nadgarstek': { at: [-262, -132, 872], t: 'Tu uciskaj' } };
export const SELF_STOP: Record<string, { at: [number, number, number]; t: string }[]> = {
  'walek-lydka': [{ at: [-78, 4, 396], t: 'Stop: dół pod kolanem' }, { at: [-82, 12, 95], t: 'Stop: Achilles' }],
  'walek-tyl-uda': [{ at: [-78, 4, 396], t: 'Stop: dół pod kolanem' }], 'walek-udo': [{ at: [-95, -138, 445], t: 'Stop: rzepka' }],
  'pilka-stopa': [{ at: [-80, -12, 4], t: 'Stop: pięta' }], 'pilka-posladek': [{ at: [-66, 60, 785], t: 'Stop: tu biegnie duży nerw' }],
  'golen-sobie': [{ at: [-136, -70, 385], t: 'Stop: tu biegnie nerw' }], 'przedramie-w-gore': [{ at: [-216, -112, 1058], t: 'Stop: zgięcie łokcia' }],
  'kaptur-sobie': [{ at: [-62, -92, 1372], t: 'Stop: dół nad obojczykiem' }],
};
/** Jak mocno, 0–5, gdy dłoń dociska i trzyma. Przy kołysaniu i potrząsaniu dłonie nie uciskają. */
const RIG_MOC: Record<string, number> = { 'walek-lydka': 3, 'walek-udo': 3, 'walek-tyl-uda': 3, 'pilka-posladek': 3, 'pilka-stopa': 3, 'pilka-lopatka': 3, 'golen-sobie': 2, 'kaptur-sobie': 3, 'klatka-sobie': 2, 'przedramie-w-gore': 2, 'm-lydka-ruch': 4, 'm-udo-tyl-ruch': 4, 'm-udo-przod-ruch': 4, 'm-posladek-ruch': 4, 'm-klatka-ruch': 2, 'm-bok-plecow-ruch': 3, 'm-przedramie-ruch': 3 };
export const rigForce = (id: string, zdanie: string): number => (/^Bez nacisku/.test(zdanie) ? 0 : /^(Odpuść|Wróć|Wracaj|Jeszcze raz|Puść|Głowa wraca|Chwila|Osoba prostuje)/.test(zdanie) ? 1 : RIG_MOC[id] ?? (id.startsWith('s-punkt') ? (/^Zapytaj/.test(zdanie) ? 0 : 3) : id.startsWith('s-noz') ? 2 : 1));
export const RIG_IDS = Object.keys(RIG), RIG_LEG = (id: string): boolean => !!RIG[id]?.noga;

/* ---------- układanie programu ---------- */
type Part = RoutineStep & { lie: Lie | 'sam' };
const r = (zone: ZoneId, stroke: StrokeId, sec: number, more: Partial<RoutineStep> = {}): Part => { const z = ZONES[zone]; return { name: `${z.n}: ${STROKE_NAME[stroke]}`, t: HERE[`${zone}|${stroke}`] ?? (stroke === 'glaskanie' && z.waski ? ONE_HAND : HOW[stroke]), warn: (stroke === 'trzymanie' && /Zdejmij/.test(WARN[zone]) ? undefined : WARN[zone]), sec, ...(z.srodek ? { mid: true as const } : { both: true }), rub: { zone, stroke }, pose: z.pose, lie: z.pose, ...more }; };
const m = (id: string, sec: number, more: Partial<RoutineStep> = {}): Part => { const x = RIG[id]!; return { name: x.n, t: x.t, warn: x.w, sec, ...(x.mid ? { mid: true as const } : { both: true }), clip: id, lie: x.lie, ...(x.lie === 'plecy' || x.lie === 'brzuch' ? { pose: x.lie } : {}), ...more }; };
/** Ruch, który osoba robi sama na koniec. */
const own = (name: string, move: string, sec: number, t: string, both = false): Part => ({ name, t, sec, move, lie: 'sam', ...(both ? { both: true } : {}) });
const FIRST: Record<Lie, string> = { brzuch: 'Osoba kładzie się na brzuchu, zwinięty ręcznik pod kostki.', plecy: 'Osoba kładzie się na plecach, zwinięty koc pod kolana.', siad: 'Osoba siada na krześle. Ty uklęknij z boku, przy jej kolanie.', bok: 'Osoba kładzie się na lewym boku, poduszka pod głowę i między kolana.' };
const NEXT: Record<Lie, string> = { brzuch: 'Osoba przewraca się na brzuch, zwinięty ręcznik pod kostki.', plecy: 'Osoba przewraca się na plecy, zwinięty koc pod kolana.', siad: 'Osoba siada na krześle. Ty uklęknij z boku, przy jej kolanie.', bok: 'Osoba kładzie się na lewym boku, poduszka pod głowę i między kolana.' };
/** Bardzo lekka wersja na mocny ból: długie, ciepłe ruchy i spokojne dłonie, bez ugniatania. */
const LEKKO = { t: 'Bardzo lekko, jak przy smarowaniu kremem. Jedź powoli w stronę tułowia i wracaj bez nacisku. Skóra ma być ciepła, nic nie ma boleć.' };
const OIL: StrokeId[] = ['glaskanie', 'na-zmiane', 'przedramie', 'piesc'];
const lay = (parts: Part[]): RoutineStep[] => { let was: Lie | 'sam' | '' = ''; return parts.map(({ lie, ...s }) => { const turn = lie !== was, set = !turn ? undefined : lie === 'sam' ? 'Osoba wstaje i robi ten ruch sama.' : was === '' || was === 'siad' || was === 'sam' ? FIRST[lie] : NEXT[lie]; was = lie; return { ...s, ...(set ? { set: s.set ?? set } : {}), ...(lie === 'bok' && s.both ? { obrot: 'Osoba przewraca się na prawy bok, poduszka znów między kolana.' } : {}) }; }); };
const needOf = (parts: Part[]): string[] => { const has = (f: (p: Part) => boolean) => parts.some(f); return ['Ręcznik do przykrycia', ...(has((p) => p.lie === 'brzuch' || p.lie === 'plecy') ? ['zwinięty koc'] : []), ...(has((p) => p.lie === 'bok') ? ['dwie poduszki'] : []), ...(has((p) => p.lie === 'siad') ? ['krzesło'] : has((p) => p.rub?.zone === 'kaptur' || p.rub?.zone === 'stopa' || p.clip === 'm-noga-wstrzasanie') ? ['stołek albo krzesło dla Ciebie'] : []), ...(has((p) => !!p.rub && OIL.includes(p.rub.stroke)) ? ['trochę olejku'] : [])]; };

const ASK_NOGI = ['Jedna noga spuchnięta, ciepła albo wyraźnie grubsza', 'Nagły ból albo trzask podczas wysiłku, siniak, utykanie', 'Gorączka, choroba, otwarta rana albo pęcherz w tym miejscu'], ASK_RECE = ['Ręka spuchnięta, sina albo ciężka', 'Bark uciekł albo coś w nim trzasnęło', 'Drętwieje albo słabnie ręka', 'Gorączka, choroba albo otwarta rana'];
export const LATE = ['Splątanie, wymioty albo bardzo gorąca skóra po wysiłku: dzwoń po 112', 'Bardzo silny ból mięśni i ciemny mocz: dziś do lekarza'];
/** Pytania przed startem: zawsze z objawami alarmowymi właściwymi dla pory, także w masażach w pojedynkę. */
export const askOf = (r: Routine, k: Kiedy | null): string[] => { if (!r.masaz) return r.ask; const has = (x: Kiedy) => r.masaz!.kiedy.includes(x) && (!k || k === 'przed' || k === x); return [...(has('po') ? [LATE[0]!] : []), ...(has('jutro') ? [LATE[1]!] : []), ...r.ask.filter((x) => !LATE.includes(x))]; };
/** Zdania o skutku: tylko to, co pokazały badania. */
export const CLAIM = {
  po: 'Mięśnie są zwykle trochę mniej obolałe: po biegu na 10 km o około 0,7 punktu na 10. Ulga bywa krótka. Siła i forma na kolejny dzień się nie zmieniają, a masaż niczego z mięśni nie „wypłukuje”.',
  jutro: 'Masaż dzień po treningu trochę zmniejsza bolesność i na krótko daje większy luz w stawach. Nie skraca jednak powrotu siły.',
  przed: 'Krótki masaż daje uczucie luzu i nie zastępuje rozgrzewki. Długi, 15 minut i więcej, pogarszał skok i przyspieszenie, dlatego ten trwa kilka minut.',
  spokoj: 'Umiarkowany, wolny nacisk uspokaja, a bardzo lekkie muskanie pobudza. Wyniku na zawodach to nie zmienia. Zostaw czas na zwykłą rozgrzewkę.',
  brak: 'Badań nad masażem w tej dyscyplinie prawie nie ma, więc miejsca są wybrane według tego, które mięśnie pracują najwięcej.',
} as const;
type Styl = 'dlugie' | 'ruch' | 'kolysanie' | 'glebiej' | 'szybki';
const STYL: Record<Styl, { n: string; czuc: string; kiedy: Kiedy[]; max: 3 | 5 | 10; uwaga?: string }> = {
  dlugie: { n: 'Długie ruchy i ugniatanie', czuc: 'Ciepło i płynnie. Dobra na pierwszy raz.', kiedy: ['po', 'jutro'], max: 5 },
  ruch: { n: 'Ucisk z ruchem', czuc: 'Konkretnie: dłoń trzyma miejsce, a staw się rusza. Na sztywność.', kiedy: ['jutro'], max: 3 },
  kolysanie: { n: 'Kołysanie i potrząsanie', czuc: 'Lekko i luźno. Dobra też wtedy, gdy mięśnie mocno bolą.', kiedy: ['po', 'jutro'], max: 10 },
  glebiej: { n: 'Wolno i głębiej', czuc: 'Mocno i bardzo wolno. Na dzień wolny.', kiedy: ['jutro'], max: 3, uwaga: 'Nie na dwa dni przed startem: po głębokiej pracy mięsień może być tkliwy jeszcze dobę lub dwie.' },
  szybki: { n: 'Szybka wersja', czuc: 'Tylko najważniejsze miejsca.', kiedy: ['po', 'jutro'], max: 5 },
};
const SPORT: Partial<Record<DyscId, Routine['sport']>> = { bieganie: 'bieganie', plywanie: 'plywanie', rower: 'rower', 'silownia-dol': 'silownia', 'silownia-gora': 'silownia', pilka: 'pilka', rakieta: 'rakieta', wspinaczka: 'wspinaczka', skoki: 'skoki', narty: 'narty', gory: 'gory' };
const GORA: DyscId[] = ['plywanie', 'silownia-gora', 'rakieta', 'wspinaczka'], NOGI: DyscId[] = ['bieganie', 'rower', 'silownia-dol', 'pilka', 'skoki', 'narty', 'gory'];
const BRAK: DyscId[] = ['wspinaczka', 'rakieta', 'gory', 'narty', 'pilka', 'skoki'];
const cap = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const legs = (p: Part[]) => p.some((x) => (x.rub && LEGS.includes(x.rub.zone)) || (x.clip && RIG_LEG(x.clip))), arms = (p: Part[]) => p.some((x) => (x.rub && !LEGS.includes(x.rub.zone) && !ZONES[x.rub.zone].srodek) || (x.clip && !RIG_LEG(x.clip) && x.clip !== 'm-miednica-kolysanie'));
const asks = (p: Part[]) => [...(legs(p) ? ASK_NOGI : []), ...(arms(p) ? (legs(p) ? ASK_RECE.slice(0, 3) : ASK_RECE) : legs(p) ? [] : ASK_NOGI.slice(1))];
const po = (d: DyscId, styl: Styl, parts: Part[], id: string = `${d}-${styl}`, over: Partial<{ n: string; czuc: string; kiedy: Kiedy[]; max: 3 | 5 | 10 }> = {}): Routine => { const s = STYL[styl], k = over.kiedy ?? s.kiedy, x = DYSC.find((y) => y.id === d)!; return { id, sport: SPORT[d] ?? null, who: 'para', name: `${x.po}: ${cap(over.n ?? s.n)}`, claim: `${k.includes('po') ? CLAIM.po : CLAIM.jutro}${BRAK.includes(d) ? ` ${CLAIM.brak}` : ''}`, need: needOf(parts), ask: [...asks(parts), ...(k.includes('po') ? [LATE[0]!] : []), ...(k.includes('jutro') ? [LATE[1]!] : [])], steps: lay(parts), masaz: { dla: [d], kiedy: k, czuc: over.czuc ?? s.czuc, max: over.max ?? s.max, ...(s.uwaga ? { uwaga: s.uwaga } : {}) } }; };
const przed = (id: string, n: string, czuc: string, dla: DyscId[], parts: Part[], claim: string = CLAIM.przed, uwaga?: string): Routine => ({ id, sport: null, who: 'para', name: n, claim, need: needOf(parts), ask: asks(parts), steps: lay(parts), masaz: { dla, kiedy: ['przed'], czuc, max: 3, ...(uwaga ? { uwaga } : {}) } });
const SZYBKO = ' Szybko i lekko: jeden ruch na sekundę. Ekran najpierw pokazuje go wolno, a po chwili w prawdziwym tempie.';
const fast = (p: Part): Part => ({ ...p, rytm: 1, t: `${p.t.split('. ')[0]}.${SZYBKO}` });

const PO: Routine[] = [
  /* bieganie */
  po('bieganie', 'dlugie', [r('lydka', 'glaskanie', 40), r('lydka', 'ugniatanie', 45), r('udo-tyl', 'wyzymanie', 45), r('udo-tyl', 'na-zmiane', 25), r('udo-przod', 'glaskanie', 40), r('udo-przod', 'ugniatanie', 60), m('m-noga-wstrzasanie', 25)], 'bieganie-para'),
  po('bieganie', 'ruch', [m('m-posladek-ruch', 45), m('m-udo-tyl-ruch', 60), m('m-lydka-ruch', 60), m('m-udo-przod-ruch', 60), m('m-noga-kolysanie', 30)]),
  po('bieganie', 'kolysanie', [m('m-miednica-kolysanie', 60), r('udo-tyl', 'trzymanie', 40), r('lydka', 'wstrzasanie', 35), r('udo-przod', 'trzymanie', 40), m('m-noga-kolysanie', 45), m('m-noga-wstrzasanie', 40)]),
  po('bieganie', 'glebiej', [r('udo-tyl', 'glaskanie', 30), r('udo-tyl', 'przedramie', 75), r('lydka', 'glaskanie', 25), r('lydka', 'kciuki', 45), r('posladek', 'piesc', 45), r('udo-przod', 'glaskanie', 30), r('udo-przod', 'piesc', 60)]),
  po('bieganie', 'szybki', [r('lydka', 'ugniatanie', 45), r('udo-tyl', 'wyzymanie', 40), r('udo-przod', 'na-zmiane', 20), r('udo-przod', 'ugniatanie', 45), m('m-noga-wstrzasanie', 20)]),
  po('bieganie', 'dlugie', [r('lydka', 'glaskanie', 30), r('lydka', 'ugniatanie', 45), m('m-lydka-ruch', 60), r('posladek', 'ucisk', 45), r('stopa', 'kciuki', 30), r('udo-przod', 'rozsuwanie', 40), r('udo-przod', 'ugniatanie', 40)], 'bieganie-podbiegi', { n: 'Podbiegi: łydka i pośladek', czuc: 'Pod górę najwięcej pracują łydka i przód uda, pomaga pośladek.', kiedy: ['jutro'], max: 3 }),
  po('bieganie', 'dlugie', [r('udo-przod', 'glaskanie', 60), r('udo-przod', 'ugniatanie', 40, { t: 'Bardzo lekko: jedna dłoń zbiera mięsień i unosi go, druga puszcza. Po zbiegach przód uda boli nawet cztery dni.' }), r('golen-przod', 'glaskanie', 35), m('m-noga-kolysanie', 45), r('posladek', 'ucisk', 45), r('lydka', 'glaskanie', 40)], 'bieganie-zbiegi', { n: 'Zbiegi: przód uda, lekko', czuc: 'Przód uda hamował na zbiegu, więc bez głębokiego ucisku.', max: 5 }),
  /* pływanie */
  po('plywanie', 'dlugie', [r('plecy', 'glaskanie', 75), r('bok-plecow', 'ugniatanie', 45), r('lopatka', 'kolka', 35), r('triceps', 'ugniatanie', 35), r('kaptur', 'ugniatanie', 40), r('klatka', 'kolka', 30), r('przedramie', 'glaskanie', 25), m('m-reka-wstrzasanie', 25)], 'plywanie-para'),
  po('plywanie', 'ruch', [m('m-bok-plecow-ruch', 65), r('lopatka', 'kolka', 45), r('kaptur', 'ugniatanie', 40), m('m-klatka-ruch', 60), m('m-reka-wstrzasanie', 30)]),
  po('plywanie', 'kolysanie', [m('m-miednica-kolysanie', 60), r('triceps', 'glaskanie', 30), r('klatka', 'kolka', 25), m('m-reka-wstrzasanie', 45), m('m-noga-kolysanie', 30), m('m-noga-wstrzasanie', 30)]),
  po('plywanie', 'glebiej', [r('plecy', 'glaskanie', 60), r('plecy', 'rozsuwanie', 60), r('bok-plecow', 'glaskanie', 45), r('lopatka', 'kciuki', 45), r('triceps', 'ugniatanie', 35), r('kaptur', 'ugniatanie', 45), r('klatka', 'glaskanie', 30)]),
  po('plywanie', 'szybki', [r('bok-plecow', 'ugniatanie', 40), r('lopatka', 'kolka', 35), r('kaptur', 'ugniatanie', 40), r('klatka', 'kolka', 30), m('m-reka-wstrzasanie', 25)]),
  po('plywanie', 'dlugie', [r('udo-przod', 'glaskanie', 30), r('udo-przod', 'ugniatanie', 55), m('m-noga-wstrzasanie', 25), r('posladek', 'ucisk', 45), r('udo-tyl', 'wyzymanie', 40), r('lydka', 'ugniatanie', 45), r('plecy', 'glaskanie', 45)], 'plywanie-zabka', { n: 'Żabka: nogi', czuc: 'W żabce dużo pracują nogi. Bolesnego kolana od środka nie masuj.' }),
  /* rower */
  po('rower', 'dlugie', [r('udo-przod', 'glaskanie', 40), r('udo-przod', 'ugniatanie', 60), r('posladek', 'ucisk', 45), r('udo-tyl', 'wyzymanie', 45), r('lydka', 'ugniatanie', 40), r('krzyz', 'glaskanie', 45), r('kaptur', 'ugniatanie', 35)], 'rower-para'),
  po('rower', 'ruch', [m('m-udo-przod-ruch', 75), m('m-posladek-ruch', 50), m('m-udo-tyl-ruch', 50), r('krzyz', 'rozsuwanie', 50), r('kaptur', 'ugniatanie', 40), m('m-przedramie-ruch', 40)]),
  po('rower', 'kolysanie', [m('m-miednica-kolysanie', 70), r('udo-tyl', 'trzymanie', 40), r('lydka', 'wstrzasanie', 35), r('udo-przod', 'wstrzasanie', 35), m('m-noga-kolysanie', 40), m('m-noga-wstrzasanie', 40), m('m-reka-wstrzasanie', 20)]),
  po('rower', 'glebiej', [r('udo-przod', 'glaskanie', 30), r('udo-przod', 'przedramie', 75), r('udo-przod', 'piesc', 45), r('posladek', 'piesc', 50), r('udo-tyl', 'przedramie', 60), r('krzyz', 'rozsuwanie', 60)]),
  po('rower', 'szybki', [r('udo-przod', 'na-zmiane', 20), r('udo-przod', 'ugniatanie', 55), r('posladek', 'ucisk', 40), r('lydka', 'wstrzasanie', 25), r('kaptur', 'ugniatanie', 40)]),
  /* siłownia, nogi */
  po('silownia-dol', 'dlugie', [r('udo-przod', 'glaskanie', 35), r('udo-przod', 'ugniatanie', 60), r('posladek', 'ucisk', 45), r('udo-tyl', 'wyzymanie', 50), r('lydka', 'ugniatanie', 35), r('krzyz', 'glaskanie', 45)]),
  po('silownia-dol', 'ruch', [m('m-udo-przod-ruch', 70), m('m-posladek-ruch', 55), m('m-udo-tyl-ruch', 65), m('m-noga-kolysanie', 30)]),
  po('silownia-dol', 'kolysanie', [r('udo-przod', 'trzymanie', 45), m('m-noga-kolysanie', 45), m('m-noga-wstrzasanie', 40), r('lydka', 'wstrzasanie', 40), r('udo-tyl', 'wstrzasanie', 35), m('m-miednica-kolysanie', 60)]),
  /* siłownia, góra */
  po('silownia-gora', 'dlugie', [r('klatka', 'glaskanie', 35), r('biceps', 'ugniatanie', 35), r('bok-plecow', 'ugniatanie', 45), r('lopatka', 'kolka', 35), r('triceps', 'ugniatanie', 40), r('kaptur', 'ugniatanie', 40)]),
  po('silownia-gora', 'ruch', [m('m-klatka-ruch', 60), m('m-przedramie-ruch', 45), m('m-bok-plecow-ruch', 60), r('lopatka', 'kciuki', 45)]),
  po('silownia-gora', 'kolysanie', [m('m-miednica-kolysanie', 50), r('plecy', 'glaskanie', 60), r('triceps', 'glaskanie', 30), r('klatka', 'kolka', 30), m('m-reka-wstrzasanie', 50), r('przedramie', 'glaskanie', 30)]),
  /* piłka nożna */
  po('pilka', 'dlugie', [r('udo-tyl', 'glaskanie', 30), r('udo-tyl', 'wyzymanie', 50), r('lydka', 'ugniatanie', 45), r('posladek', 'ucisk', 40), r('udo-przod', 'glaskanie', 30), r('udo-przod', 'ugniatanie', 50), r('golen-przod', 'glaskanie', 25)]),
  po('pilka', 'ruch', [m('m-udo-tyl-ruch', 70), m('m-lydka-ruch', 60), m('m-posladek-ruch', 45), m('m-udo-przod-ruch', 50)]),
  po('pilka', 'kolysanie', [r('lydka', 'wstrzasanie', 40), r('udo-tyl', 'trzymanie', 40), m('m-miednica-kolysanie', 50), r('udo-przod', 'wstrzasanie', 35), m('m-noga-kolysanie', 40), m('m-noga-wstrzasanie', 40)]),
  /* tenis, padel, squash */
  po('rakieta', 'dlugie', [r('przedramie', 'glaskanie', 30), r('przedramie', 'kciuki', 40), r('klatka', 'kolka', 25), r('udo-przod', 'ugniatanie', 45), r('lydka', 'ugniatanie', 40), r('lopatka', 'kolka', 40), r('kaptur', 'ugniatanie', 30)]),
  po('rakieta', 'ruch', [m('m-przedramie-ruch', 55), m('m-klatka-ruch', 55), m('m-bok-plecow-ruch', 55), r('lopatka', 'kciuki', 45), m('m-posladek-ruch', 45)]),
  po('rakieta', 'kolysanie', [r('przedramie', 'glaskanie', 35), m('m-reka-wstrzasanie', 50), m('m-noga-wstrzasanie', 35), r('lydka', 'wstrzasanie', 35), r('triceps', 'glaskanie', 25), m('m-miednica-kolysanie', 50)]),
  /* wspinaczka */
  po('wspinaczka', 'dlugie', [r('przedramie', 'glaskanie', 40), r('przedramie', 'ugniatanie', 45), r('biceps', 'ugniatanie', 35), r('bok-plecow', 'ugniatanie', 50), r('lopatka', 'kolka', 35), r('kaptur', 'ugniatanie', 35)]),
  po('wspinaczka', 'ruch', [m('m-przedramie-ruch', 65), m('m-klatka-ruch', 50), m('m-bok-plecow-ruch', 65), r('lopatka', 'kciuki', 45)]),
  po('wspinaczka', 'kolysanie', [r('przedramie', 'glaskanie', 40), m('m-reka-wstrzasanie', 60), r('klatka', 'kolka', 30), r('triceps', 'glaskanie', 30), r('plecy', 'glaskanie', 60), m('m-miednica-kolysanie', 45)]),
  /* siatkówka, koszykówka */
  po('skoki', 'dlugie', [r('udo-przod', 'glaskanie', 30), r('udo-przod', 'ugniatanie', 55), r('lydka', 'ugniatanie', 50), r('posladek', 'ucisk', 40), r('lopatka', 'kolka', 35), r('plecy', 'glaskanie', 50)]),
  po('skoki', 'ruch', [m('m-udo-przod-ruch', 65), m('m-lydka-ruch', 60), m('m-posladek-ruch', 45), r('lopatka', 'kciuki', 40), m('m-klatka-ruch', 40)]),
  po('skoki', 'kolysanie', [r('udo-przod', 'trzymanie', 40), m('m-noga-wstrzasanie', 45), m('m-reka-wstrzasanie', 35), r('lydka', 'wstrzasanie', 40), r('udo-tyl', 'trzymanie', 35), m('m-miednica-kolysanie', 50)]),
  /* narty, snowboard */
  po('narty', 'dlugie', [r('udo-przod', 'glaskanie', 40), r('udo-przod', 'ugniatanie', 60), r('golen-przod', 'glaskanie', 25), r('posladek', 'ucisk', 45), r('udo-tyl', 'wyzymanie', 40), r('krzyz', 'glaskanie', 45)]),
  po('narty', 'ruch', [m('m-udo-przod-ruch', 75), m('m-posladek-ruch', 55), m('m-lydka-ruch', 55), r('krzyz', 'rozsuwanie', 50)]),
  po('narty', 'kolysanie', [r('udo-przod', 'trzymanie', 45), m('m-noga-kolysanie', 45), m('m-noga-wstrzasanie', 40), r('udo-tyl', 'wstrzasanie', 35), m('m-miednica-kolysanie', 60)]),
  /* góry */
  po('gory', 'dlugie', [r('udo-przod', 'glaskanie', 60), r('golen-przod', 'glaskanie', 25), r('lydka', 'ugniatanie', 55), r('stopa', 'kciuki', 40), r('posladek', 'ucisk', 40), r('kaptur', 'ugniatanie', 40)]),
  po('gory', 'ruch', [m('m-lydka-ruch', 65), m('m-posladek-ruch', 45), r('lopatka', 'kolka', 40), m('m-udo-przod-ruch', 60)]),
  po('gory', 'kolysanie', [r('udo-przod', 'trzymanie', 45), m('m-noga-kolysanie', 40), m('m-noga-wstrzasanie', 40), r('lydka', 'wstrzasanie', 45), r('udo-tyl', 'wstrzasanie', 35), m('m-miednica-kolysanie', 45)]),
];
/** Druga lekka wersja, wspólna dla dyscyplin: gdy mięśnie bolą na 6 i więcej, też jest z czego wybrać. */
const SPOKOJ = (id: string, n: string, dla: DyscId[], parts: Part[]): Routine => ({ id, sport: null, who: 'para', name: `Po treningu: ${n}`, claim: CLAIM.po, need: needOf(parts), ask: [...asks(parts), ...LATE], steps: lay(parts), masaz: { dla, kiedy: ['po', 'jutro'], czuc: 'Ciepło i bardzo lekko, bez ugniatania. Dobra też wtedy, gdy mięśnie mocno bolą.', max: 10 } });
const LEKKIE: Routine[] = [
  SPOKOJ('spokojne-nogi', 'spokojne dłonie na nogach', NOGI, [r('plecy', 'trzymanie', 40), r('udo-tyl', 'glaskanie', 45, LEKKO), r('lydka', 'glaskanie', 40, LEKKO), r('udo-przod', 'glaskanie', 50, LEKKO), r('golen-przod', 'glaskanie', 25, LEKKO), r('udo-przod', 'trzymanie', 40)]),
  SPOKOJ('spokojne-rece', 'spokojne dłonie na plecach i rękach', GORA, [r('plecy', 'trzymanie', 40), r('plecy', 'glaskanie', 90, LEKKO), r('triceps', 'glaskanie', 35, LEKKO), r('kaptur', 'glaskanie', 35, { t: 'Usiądź za głową. Bardzo lekko jedź płaską dłonią od szyi w stronę barku, na wydechu.' }), r('klatka', 'glaskanie', 30, { t: 'Bardzo lekko, płaską dłonią od mostka w stronę barku, tuż pod obojczykiem.' }), r('przedramie', 'glaskanie', 40, LEKKO)]),
];
const START = 'Od 10 do 30 minut przed startem, po pierwszej części rozgrzewki. Potem dokończ rozgrzewkę.';
const PRZED: Routine[] = [
  przed('przed-nogi', 'Pobudzający masaż nóg', 'Szybko i lekko: ciepło i luz, bez głębokiego ucisku.', NOGI, [fast(r('lydka', 'wyzymanie', 20)), r('lydka', 'wstrzasanie', 15), fast(r('udo-tyl', 'wyzymanie', 20)), { ...r('udo-tyl', 'oklepywanie', 15), rytm: 0.4 }, fast(r('udo-przod', 'wyzymanie', 25)), { ...r('udo-przod', 'oklepywanie', 15), rytm: 0.4 }, own('Wspięcia na palce', 'wspiecia', 30, 'Lekko i sprężyście, w tempie spokojnego marszu.'), own('Przysiady', 'przysiad', 40, 'Płytko i równo. Potem trucht i Twoja zwykła rozgrzewka.')], CLAIM.przed, START),
  przed('przed-nogi-ruch', 'Krótkie uciski z ruchem', 'Gdy jedno miejsce jest sztywne przed treningiem.', NOGI, [m('m-lydka-ruch', 30), m('m-posladek-ruch', 30), m('m-udo-przod-ruch', 30), own('Przysiady', 'przysiad', 45, 'Dziesięć lekkich przysiadów, potem trucht.')], CLAIM.przed, START),
  przed('przed-nogi-przerwa', 'Między startami', 'Lekko i szybko, żeby nogi zostały ciepłe.', NOGI, [r('lydka', 'glaskanie', 15), r('lydka', 'wstrzasanie', 20), fast(r('udo-tyl', 'ugniatanie', 30)), r('udo-przod', 'na-zmiane', 20), fast(r('udo-przod', 'ugniatanie', 25)), m('m-noga-wstrzasanie', 25)], 'Po bardzo mocnym wysiłku spokojny ruch pomaga bardziej niż leżenie. Najlepiej wypadło połączenie: najpierw marsz albo lekka jazda, potem krótki masaż.', 'Tylko gdy masz co najmniej 10 minut. Najpierw 2, 3 minuty marszu.'),
  przed('przed-gora', 'Pobudzający masaż barków i rąk', 'Szybko i lekko: ciepło i luz, bez głębokiego ucisku.', GORA, [fast(r('lopatka', 'kolka', 25)), fast(r('triceps', 'ugniatanie', 20)), fast(r('kaptur', 'ugniatanie', 25)), r('przedramie', 'ugniatanie', 20), m('m-reka-wstrzasanie', 20), own('Ręce bokiem', 'rece-bokiem-luz', 45, 'Lekko i bez ciężaru. Potem Twoja zwykła rozgrzewka.')], CLAIM.przed, START),
  przed('przed-gora-ruch', 'Krótkie uciski z ruchem ręki', 'Gdy ręka trudniej idzie w górę.', GORA, [m('m-bok-plecow-ruch', 35), m('m-klatka-ruch', 30), m('m-przedramie-ruch', 25), own('Ręce bokiem', 'rece-bokiem-luz', 45, 'Lekko i bez ciężaru. Potem Twoja zwykła rozgrzewka.')], CLAIM.przed, START),
  przed('przed-gora-przerwa', 'Między startami', 'Lekko, żeby barki i ręce zostały ciepłe.', GORA, [r('lopatka', 'kolka', 25), fast(r('triceps', 'ugniatanie', 25)), fast(r('kaptur', 'ugniatanie', 25)), r('przedramie', 'glaskanie', 20), m('m-reka-wstrzasanie', 30)], 'Po mocnym wysiłku spokojny ruch pomaga bardziej niż leżenie. Wspinaczom marsz między próbami lepiej utrzymał siłę palców niż zwisy.', 'Tylko gdy masz co najmniej 10 minut. Najpierw 2, 3 minuty marszu.'),
  przed('przed-spokoj', 'Uspokajający, gdy są nerwy', 'Wolno, ciepło i cicho. Wieczorem albo co najmniej 45 minut przed.', DYSC.map((d) => d.id), [r('plecy', 'trzymanie', 30), m('m-miednica-kolysanie', 60), r('plecy', 'glaskanie', 110), r('udo-tyl', 'glaskanie', 40), r('lydka', 'glaskanie', 40), r('udo-przod', 'trzymanie', 25)], CLAIM.spokoj, 'Wieczorem przed startem albo 45 do 120 minut przed. Mało mówcie, przykryj osobę kocem.'),
];
/* ---------- w pojedynkę ---------- */
const s = (name: string, clip: string, sec: number, t: string, warn?: string, set?: string): RoutineStep => ({ name, clip, sec, t, both: true, ...(warn ? { warn } : {}), ...(set ? { set } : {}) }), v = (name: string, move: string, sec: number, t: string, both = false, set?: string): RoutineStep => ({ name, move, sec, t, ...(both ? { both: true } : {}), ...(set ? { set } : {}) });
const SAM: Routine[] = [
  { id: 'sam-dlonie-nogi', sport: null, who: 'sam', name: 'Bez wałka: dłoń i piłka', claim: CLAIM.po, need: ['Krzesło', 'Piłka tenisowa', 'Ściana'], ask: ASK_NOGI, masaz: { dla: NOGI, kiedy: ['po', 'jutro'], czuc: 'Siedząc, spokojnie. Najłatwiej dobrać nacisk.', max: 5 }, steps: [s('Piłka pod stopą', 'pilka-stopa', 40, 'Tocz piłkę powoli od miejsca za palcami do miejsca tuż przed piętą.', 'Na samą piętę nie wjeżdżaj.', 'Usiądź na krześle i połóż piłkę pod stopą.'), s('Przód goleni', 'golen-sobie', 35, 'Jedź palcami wolno po mięśniu obok kości, od kostki w górę.', 'Nigdy po samej kości.'), s('Pośladek na piłce przy ścianie', 'pilka-posladek', 45, 'Stań tyłem do ściany, lekko bokiem. Uginaj kolana, a na tkliwym miejscu się zatrzymaj.', 'Prąd albo mrowienie w nodze: odejdź od piłki.', 'Wstań i podejdź z piłką do ściany.'), v('Łydka: rozciąganie', 'rozciaganie-lydki', 40, 'Noga z tyłu prosta, pięta na ziemi. Oprzyj się o ścianę i poczekaj.', true)] },
  { id: 'sam-ruch-nogi', sport: null, who: 'sam', name: 'Spokojny ruch zamiast ucisku', claim: 'Lekki ruch nie boli i trochę rozluźnia. Bolesności po treningu nie skraca, ale jest bezpieczny także wtedy, gdy dotyk jest nieprzyjemny.', need: ['Mata', 'Ściana'], ask: ASK_NOGI, masaz: { dla: NOGI, kiedy: ['po', 'jutro'], czuc: 'Gdy mięśnie tak bolą, że ucisk jest nieprzyjemny.', max: 10 }, steps: [v('Kot', 'kot', 40, 'Zaokrąglij plecy na wydechu, opuść brzuch na wdechu.', false, 'Uklęknij na macie i oprzyj dłonie pod barkami.'), v('Mały mostek', 'mostek', 40, 'Unieś biodra o dłoń i wolno opuść. Tyle, ile jest przyjemne.', false, 'Połóż się na plecach, kolana zgięte.'), v('Pośladek', 'rozciaganie-posladka', 30, 'Załóż kostkę na drugie udo i przyciągnij nogi, aż poczujesz pośladek.', true), v('Długi wydech', 'oddech', 60, 'Wdech nosem do brzucha, potem wydech dłuższy niż wdech.')] },
  { id: 'sam-dlonie-gora', sport: null, who: 'sam', name: 'Bez sprzętu: własne dłonie', claim: 'Uczucie luzu na krótko. Dowodów na mniejszą bolesność rąk po takim automasażu jest mało.', need: ['Krzesło', 'Stół'], ask: ASK_RECE, masaz: { dla: GORA, kiedy: ['po', 'jutro'], czuc: 'Siedząc, spokojnie. Najłatwiej dobrać nacisk.', max: 5 }, steps: [s('Kaptur własną dłonią', 'kaptur-sobie', 45, 'Złap wałek między szyją a barkiem i powoli przechyl głowę w drugą stronę.', 'Nie wciskaj palców w dół nad obojczykiem.', 'Usiądź wygodnie na krześle.'), s('Klatka własną dłonią', 'klatka-sobie', 40, 'Jedź płaską dłonią od mostka w stronę barku, tuż pod obojczykiem.'), s('Przedramię własną dłonią', 'przedramie-w-gore', 50, 'Jedź wolno opuszkami po mięśniu, od nadgarstka w stronę łokcia.', 'Nie uciskaj zgięcia łokcia.', 'Oprzyj przedramię na stole.'), v('Ręka w poprzek', 'reka-w-poprzek', 30, 'Przyciągnij łokieć w stronę drugiego barku, aż poczujesz tył barku.', true)] },
  { id: 'sam-ruch-gora', sport: null, who: 'sam', name: 'Spokojny ruch zamiast ucisku', claim: 'Lekki ruch nie boli i trochę rozluźnia. Bolesności po treningu nie skraca, ale jest bezpieczny także wtedy, gdy dotyk jest nieprzyjemny.', need: ['Mata', 'Futryna drzwi'], ask: ASK_RECE, masaz: { dla: GORA, kiedy: ['po', 'jutro'], czuc: 'Gdy mięśnie tak bolą, że ucisk jest nieprzyjemny.', max: 10 }, steps: [v('Klatka przy futrynie', 'rozciaganie-futryna', 30, 'Oprzyj przedramię o futrynę i zrób mały krok do przodu.', true, 'Podejdź do futryny drzwi.'), v('Ręka w poprzek', 'reka-w-poprzek', 30, 'Przyciągnij łokieć w stronę drugiego barku.', true), v('Kot', 'kot', 45, 'Zaokrąglij plecy na wydechu, opuść brzuch na wdechu.', false, 'Uklęknij na macie i oprzyj dłonie pod barkami.'), v('Otwieranie klatki', 'otwieranie-klatki', 40, 'Leżąc na boku, otwórz rękę do tyłu i patrz za dłonią.', true, 'Połóż się na boku.')] },
  { id: 'sam-przed-nogi', sport: null, who: 'sam', name: 'Cztery minuty przed treningiem', claim: 'Przed wysiłkiem liczy się ruch, nie długie rolowanie. Krótkie rolowanie nie szkodzi, długie nie dodaje siły ani szybkości.', need: ['Wałek'], ask: ASK_NOGI, masaz: { dla: NOGI, kiedy: ['przed'], czuc: 'Chwila na wałku i od razu ruch.', max: 3, uwaga: 'Potem dokończ zwykłą rozgrzewkę.' }, steps: [s('Łydka na wałku, krótko', 'walek-lydka', 20, 'Kilka szybkich, lekkich przejazdów. Nie szukaj bolesnych miejsc.', 'Nie wjeżdżaj na Achillesa ani pod kolano.', 'Usiądź na macie, łydka na wałku.'), s('Przód uda na wałku, krótko', 'walek-udo', 20, 'Kilka lekkich przejazdów znad rzepki w stronę biodra.', 'Na rzepkę nie wjeżdżaj.', 'Przewróć się na brzuch, wałek pod udem.'), v('Wspięcia na palce', 'wspiecia', 40, 'Lekko i sprężyście.', false, 'Wstań i odłóż wałek.'), v('Przysiady', 'przysiad', 45, 'Płytko i równo, w spokojnym tempie.'), v('Kolano w górę', 'kolano-w-gore', 25, 'Unoś kolano wysoko i odstawiaj cicho.', true)] },
  { id: 'sam-przed-gora', sport: null, who: 'sam', name: 'Cztery minuty przed treningiem', claim: 'Przed wysiłkiem liczy się ruch. Krótki automasaż nie szkodzi, ale siły ani szybkości nie dodaje.', need: ['Krzesło', 'Stół', 'Ściana'], ask: ASK_RECE, masaz: { dla: GORA, kiedy: ['przed'], czuc: 'Chwila dłonią i od razu ruch.', max: 3, uwaga: 'Potem dokończ zwykłą rozgrzewkę.' }, steps: [s('Kaptur, krótko', 'kaptur-sobie', 20, 'Złap wałek między szyją a barkiem, ściśnij lekko i puść. Kilka razy.', 'Nie wciskaj palców w dół nad obojczykiem.', 'Stań albo usiądź wygodnie.'), s('Przedramię, krótko', 'przedramie-w-gore', 20, 'Kilka lekkich, szybszych ruchów w stronę łokcia.', undefined, 'Usiądź i oprzyj przedramię na stole.'), v('Ręka po ścianie', 'reka-po-scianie', 30, 'Prowadź dłoń po ścianie w górę, do lekkiego ciągnięcia.', true, 'Stań przodem do ściany.'), v('Ręce bokiem', 'rece-bokiem-luz', 45, 'Lekko i bez ciężaru, bez unoszenia barków.')] },
];
export const MASAZE: Routine[] = [...PO, ...LEKKIE, ...PRZED, ...SAM];

/** Skąd te zdania. */
export const MASAZ_ZRODLA: { t: string; url: string }[] = [
  { t: 'Masaż po biegu na 10 km, 78 biegaczy (2019)', url: 'https://pubmed.ncbi.nlm.nih.gov/30910569/' }, { t: 'Masaż a wynik i regeneracja, przegląd 29 badań (2020)', url: 'https://pubmed.ncbi.nlm.nih.gov/32426160/' }, { t: 'Krótki czy długi masaż po treningu, przegląd (2016)', url: 'https://pubmed.ncbi.nlm.nih.gov/26744335/' },
  { t: '15 minut masażu przed sprintem i skokiem (2008)', url: 'https://pubmed.ncbi.nlm.nih.gov/24149965/' }, { t: 'Krótki masaż łydki: zakres ruchu i moc (2007)', url: 'https://pubmed.ncbi.nlm.nih.gov/24149484/' }, { t: 'Masaż, lekki ruch i mleczan między wysiłkami (2000)', url: 'https://pubmed.ncbi.nlm.nih.gov/11156281/' },
  { t: 'Masaż nie poprawia odpływu mleczanu (2010)', url: 'https://pubmed.ncbi.nlm.nih.gov/19997015/' }, { t: 'Umiarkowany i lekki nacisk a uspokojenie (2009)', url: 'https://pubmed.ncbi.nlm.nih.gov/19283590/' }, { t: 'Bieg pod górę i w dół: które mięśnie pracują (1997)', url: 'https://pubmed.ncbi.nlm.nih.gov/9390983/' }, { t: 'Bolesność i siła po zbiegach (2024)', url: 'https://pubmed.ncbi.nlm.nih.gov/38195943/' },
];
/* ---------- który masaż dzisiaj ---------- */
export type Bol = 'malo' | 'srednio' | 'mocno';
export const BOL: { id: Bol; n: string; max: number }[] = [{ id: 'malo', n: '0–3: prawie nic', max: 3 }, { id: 'srednio', n: '4–5: tkliwe', max: 5 }, { id: 'mocno', n: '6 i więcej', max: 10 }];
/** Jak było po masażu. Wersja, po której było gorzej, spada na koniec listy. */
export type Ocena = 'lzej' | 'bez' | 'gorzej';
export const OCENA: { id: Ocena; n: string }[] = [{ id: 'lzej', n: 'Lżej' }, { id: 'bez', n: 'Bez zmian' }, { id: 'gorzej', n: 'Gorzej' }];
/** Tyle po masażu, po którym było gorzej, apka proponuje tylko lekkie wersje na początek: 4 dni. */
export const REST = 4 * 864e5;
/** Pasujące masaże. Pierwszy to propozycja: ten, którego jeszcze nie było, albo ten najdawniej robiony. */
export function pick(d: DyscId, k: Kiedy, who: Routine['who'], bol: Bol, last: Record<string, string>, all: Routine[], ocena: Record<string, Ocena> = {}, now = Date.now()): Routine[] {
  const top = k === 'przed' ? 3 : BOL.find((b) => b.id === bol)!.max; const l = all.filter((x) => x.masaz && x.who === who && x.masaz.dla.includes(d) && x.masaz.kiedy.includes(k) && x.masaz.max >= top);
  // Po niedawnym „gorzej” najpierw idą wersje najlżejsze, te na mocny ból.
  const sore = all.some((x) => x.masaz && ocena[x.id] === 'gorzej' && last[x.id] && now - Date.parse(last[x.id]!) < REST), easy = (x: Routine) => Number(sore && x.masaz!.max < 10);
  return l.map((x, i) => ({ x, i, t: last[x.id] ? Date.parse(last[x.id]!) : 0 })).sort((a, b) => easy(a.x) - easy(b.x) || Number(ocena[a.x.id] === 'gorzej') - Number(ocena[b.x.id] === 'gorzej') || a.t - b.t || a.i - b.i).map((a) => a.x);
}
