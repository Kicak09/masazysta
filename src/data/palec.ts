import type { Test } from '../types';
import type { Route, Where } from '../engine/droga';
import { PLACE } from './places';
import type { Lay } from '../motion/ulozenia';

/** Testy, które są tylko pytaniami: nie ma tu czego pokazywać palcem ani ruchem. */
export const ASK = new Set(['t-po-urazie-kolana', 'ts-dziennik', 'tg-pound', 'tg-prad-potylica', 'tg-skron-50', 'tg-naczynia', 'tg-rdzen', 'tg-bark-rano', 'tg-serce', 'tg-krocze', 'tg-nerka', 'tg-krzyz-rano', 'ti-mocz', 'ti-szyja-objawy', 'ti-pompa']);
const b = (id: string): Where => ({ k: 'kosc', id });
/** Kości, po których palec trafia w miejsce testu. Bez wpisu palec idzie prosto na miejsce. `true`: kończy na ostatniej kości. */
const VIA: Record<string, [string[], true?]> = {
  't-dotyk-dol-rzepki': [['rzepka']], 't-szpara': [['szpara-przysrodkowa', 'szpara-boczna'], true], 't-gesia-stopka': [['szpara-przysrodkowa']], 't-guzek-kolana': [['rzepka', 'guzowatosc'], true], 't-tyl-bok-kolana': [['szpara-boczna']], 't-wiezadlo-wewn': [['szpara-przysrodkowa'], true], 't-kretarz': [['grzebien-biodrowy', 'kretarz'], true], 't-dolek-krzyzowy': [['kolec-tylny'], true],
  'ts-wzdluz-piszczeli': [['kostka-przysrodkowa']], 'ts-miedzy-koscmi': [['kostka-boczna']], 'ts-ottawa': [['kostka-boczna', 'podstawa-piatej', 'kostka-przysrodkowa', 'lodkowata'], true], 'ts-punkt-n': [['kostka-przysrodkowa', 'lodkowata'], true], 'ts-brzeg-stopy': [['podstawa-piatej'], true],
  'tg-ucisk-podpotyliczne': [['potylica']], 'tg-ucisk-dzwigacz': [['kat-gorny']], 'tg-ucisk-podgrzebieniowy': [['grzebien-lopatki']], 'tg-ucisk-rownolegloboczny': [['brzeg-przysrodkowy'], true], 'tg-ucisk-prostownik': [['l4']], 'tg-ucisk-czworoboczny': [['grzebien-biodrowy']], 'tg-tabakierka': [['wyrostek-promieniowy']], 'tg-ucisk-mos': [['sutkowaty']], 'ti-ac-palec': [['obojczyk', 'barkowy'], true],
};
/** Ułożenie ciała w teście dotykiem, jeśli nie jest to zwykłe leżenie. */
export const TEST_LAY: Record<string, Lay> = {
  't-szpara': 'kolano-zgiete', 't-tyl-bok-kolana': 'kolano-luzne', 't-gesia-stopka': 'kolano-luzne', 't-wiezadlo-wewn': 'kolano-luzne', 't-guzek-kolana': 'siad', 't-kretarz': 'na-boku', 'ts-wzdluz-piszczeli': 'siad', 'ts-punkt-na-kosci': 'siad', 'ts-tyl-piety': 'siad', 'ts-pieta-ucisk': 'kostka-na-kolanie', 'ts-przestrzen': 'kostka-na-kolanie', 'ts-trzeszczki': 'kostka-na-kolanie',
  'ts-srodstopie': 'stopa-na-krzesle', 'ts-punkt-n': 'stopa-na-krzesle', 'ts-brzeg-stopy': 'stopa-na-krzesle', 'tg-ucisk-dzwigacz': 'reka-na-krzyzu', 'tg-ucisk-czworoboczny': 'na-boku', 'tg-tabakierka': 'dlon-w-dol', 'ti-skrzypienie': 'dlon-w-dol',
};
/** Ułożenie, w którym dana kość jest najłatwiejsza do znalezienia. */
export const BONE_LAY: Record<string, Lay> = {
  c7: 'kark-w-dol', c2: 'kark-w-dol', potylica: 'siad', kretarz: 'na-boku', 'szczyt-kretarza': 'na-boku', 'szpara-przysrodkowa': 'kolano-zgiete', 'szpara-boczna': 'kolano-zgiete', 'nadklykiec-boczny-uda': 'kolano-zgiete', 'guzek-gerdyego': 'kolano-zgiete', 'glowa-strzalki': 'kolano-zgiete', guzowatosc: 'kolano-zgiete', 'gesia-stopka': 'kolano-zgiete',
  'kostka-przysrodkowa': 'kostka-na-kolanie', lodkowata: 'kostka-na-kolanie', 'podporka-skokowa': 'kostka-na-kolanie', 'guzek-listera': 'dlon-w-dol', 'guz-pietowy': 'kostka-na-kolanie', lokiec: 'lokiec-zgiety', 'nadklykiec-boczny': 'dlon-w-dol', 'glowa-promieniowa': 'dlon-w-dol', grochowata: 'dlon-w-gore', lodeczkowata: 'dlon-w-dol', 'tetno-promieniowa': 'dlon-w-gore', 'tetno-piszczelowa': 'kostka-na-kolanie', 'tetno-grzbietowa': 'stopa-na-krzesle', 'wyrostek-promieniowy': 'dlon-w-dol', 'wyrostek-lokciowy-dol': 'dlon-w-dol',
};
/** Ucisk szpary zaczyna się po tej stronie kolana, która boli. */
export const atPain = (t: Test, places: string[]): Test => (t.id === 't-szpara' && places.some((p) => /kolano-bok|szpara-boczna|kolano-tyl-bok|rzepka-bok|glowa-strzalki/.test(p)) && !places.some((p) => /wewn|przysrodkowa/.test(p)) ? (OUTER ??= { ...t, focus: 'szpara-boczna' }) : t);
let OUTER: Test | undefined;
export function testRoute(t: Test): Route | null {
  if (ASK.has(t.id)) return null; const turn = t.id === 'ts-ottawa' || t.id === 't-szpara' ? { turn: true as const } : {}; const [via, stop] = VIA[t.id] ?? [[]]; const legs = (t.focus === 'szpara-boczna' ? [...via].reverse() : via).map((x) => ({ to: b(x) })); return { ...turn, from: null, legs: stop ? legs : [...legs, { to: { k: 'mm', at: PLACE[t.focus]!.at } }] };
}
