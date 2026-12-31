import type { Test } from '../types';
import type { Route, Where } from '../engine/droga';
import { PLACE } from './places';

/** Testy, które są tylko pytaniami: nie ma tu czego pokazywać palcem ani ruchem. */
export const ASK = new Set(['t-po-urazie-kolana', 'ts-dziennik', 'tg-pound', 'tg-prad-potylica', 'tg-skron-50', 'tg-naczynia', 'tg-rdzen', 'tg-bark-rano', 'tg-serce', 'tg-krocze', 'tg-nerka', 'tg-krzyz-rano', 'ti-mocz', 'ti-szyja-objawy', 'ti-pompa']);
const b = (id: string): Where => ({ k: 'kosc', id });
/** Kości, po których palec trafia w miejsce testu. Bez wpisu palec idzie prosto na miejsce. `true`: kończy na ostatniej kości. */
const VIA: Record<string, [string[], true?]> = {
  't-dotyk-dol-rzepki': [['rzepka']], 't-szpara': [['rzepka', 'szpara-przysrodkowa'], true], 't-gesia-stopka': [['szpara-przysrodkowa']], 't-guzek-kolana': [['rzepka', 'guzowatosc'], true], 't-tyl-bok-kolana': [['szpara-boczna']], 't-wiezadlo-wewn': [['szpara-przysrodkowa'], true], 't-kretarz': [['grzebien-biodrowy', 'kretarz'], true], 't-dolek-krzyzowy': [['kolec-tylny'], true],
  'ts-wzdluz-piszczeli': [['kostka-przysrodkowa']], 'ts-miedzy-koscmi': [['kostka-boczna']], 'ts-ottawa': [['kostka-boczna', 'podstawa-piatej'], true], 'ts-punkt-n': [['kostka-przysrodkowa', 'lodkowata'], true], 'ts-brzeg-stopy': [['podstawa-piatej'], true],
  'tg-ucisk-podpotyliczne': [['potylica']], 'tg-ucisk-dzwigacz': [['kat-gorny']], 'tg-ucisk-podgrzebieniowy': [['grzebien-lopatki']], 'tg-ucisk-rownolegloboczny': [['brzeg-przysrodkowy'], true], 'tg-ucisk-prostownik': [['l4']], 'tg-ucisk-czworoboczny': [['grzebien-biodrowy']], 'tg-tabakierka': [['wyrostek-promieniowy']], 'tg-ucisk-mos': [['sutkowaty']], 'ti-ac-palec': [['obojczyk', 'barkowy'], true],
};
export function testRoute(t: Test): Route | null {
  if (ASK.has(t.id)) return null; const [via, stop] = VIA[t.id] ?? [[]]; const legs = via.map((x) => ({ to: b(x) })); return { from: null, legs: stop ? legs : [...legs, { to: { k: 'mm', at: PLACE[t.focus]!.at } }] };
}
