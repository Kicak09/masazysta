import type { Condition, Grip, Motion, Muscle } from '../types';
import { TOP, type Irr } from './wywiad';

/** Praca na mięśniu przy konkretnym bólu. Przy podrażnionym nerwie, kości albo ścięgnie nacisk jest lżejszy i krótszy niż na zdrowym mięśniu. */
export interface Dose { light: boolean; top: number; sec: number; reps: number; grip: Grip; motion: Motion; press: string; note: string; avoid: string }
const STRONG: Grip[] = ['kciuk', 'kciuki', 'nasada', 'piesc', 'przedramie', 'lokiec'];
/** Najwyższa liczba w skali 0–10, na jaką pozwala opis mięśnia. */
export const topOf = (press: string): number => Math.max(...[...press.matchAll(/(\d)\/10/g)].map((m) => +m[1]!), 0) || 4;
/** Miejsca, w których wolno mniej niż w reszcie mięśnia: obok leży nerka albo nerw kulszowy. */
const POINT_TOP: Record<string, number> = { 'czworoboczny-1': 3, 'posladkowy-wielki-2': 3 };
export const topAt = (m: Muscle, point: string): number => POINT_TOP[point] ?? topOf(m.press);
/** Chwyty, które obejmują obie strony naraz: strony się tu nie wybiera, a drugi raz nic nie dodaje. */
export const ONCE = new Set(['suboccipitales', 'semispinalis-capitis', 'temporalis', 'frontalis', 'occipitalis', 'diaphragma', 'rectus-abdominis']);
/** Czas na jednym miejscu w planie: jedno spokojne podejście. Ten sam na ekranie mięśnia i w prowadzeniu, więc liczby nigdy się nie rozjeżdżają. */
export const oneGo = (id: string, sec: number, reps: number): { sec: number; reps: number } => { const n = Math.max(1, Math.min(2, reps)); return ONCE.has(id) ? (sec > 120 ? { sec: 120, reps: 2 } : { sec, reps: n }) : { sec: Math.min(90, sec * n), reps: 1 }; };
/** Jedyny czas podany w planie. Przy kilku różnych czasach obowiązuje czas mięśnia, najwyżej minuta. */
const secOf = (note: string): number | null => { const l = [...note.matchAll(/(?:(\d+)(?:–\d+)? ?(sekund|s\b))|(minut[ęy] na punkt|po minucie)/gi)].map((m) => (m[1] ? +m[1] : 60)); return new Set(l).size === 1 ? l[0]! : null; };
/** Wrażliwość z wywiadu obniża dawkę, nigdy jej nie podnosi. Mocno rozdrażniony ból dostaje najlżejszy chwyt i krótszy czas. */
const eased = (c: Condition, m: Muscle, irr?: Irr | null): Dose => {
  const d = raw(irr === 'duza' ? { ...c, massage: 'lekko' } : c, m, irr === 'duza' ? TOP.duza : 9); if (!irr) return d; const top = Math.min(d.top, TOP[irr]); const low = (t: string) => t.replace(/,? na granicy bólu/g, `, ból do ${top} na 10`).replace(/(\d)–(\d)(\/| na )10/g, (_, a, b, s) => (+b <= top ? `${a}–${b}${s}10` : +a < top ? `${a}–${top}${s}10` : `${top}${s}10`)).replace(/(?<![–\d])(\d)(\/| na )10/g, (_, a, s) => `${Math.min(+a, top)}${s}10`);
  return { ...d, top, press: low(d.press), note: irr === 'duza' ? low(d.note).replace(/(\d+)(–\d+)? (s\b|sekund)/g, (x, a, b, s) => (+(b ? b.slice(1) : a) > 45 ? `45 ${s}` : x)).replace(/\d+(–\d+)? minut[ęy]?( na punkt)?|(około )?minut[ęy] na punkt|po minucie/g, '45 sekund').replace(/: 45 sekund, \d razy/, ': 45 sekund') : low(d.note), ...(irr === 'duza' ? { light: true, sec: Math.min(d.sec, 45), reps: 1 } : {}) };
};
export function doseFor(c: Condition, m: Muscle, irr?: Irr | null): Dose { const d = eased(c, m, irr); return { ...d, ...oneGo(m.id, d.sec, d.reps) }; }
function raw(c: Condition, m: Muscle, cap = 9): Dose {
  const usual = topOf(m.press), light = c.massage === 'lekko'; const base = { note: c.handsNote, avoid: c.avoid }; if (!light) return { ...base, light, top: usual, sec: m.sec, reps: m.reps, grip: m.grip, motion: m.motion, press: m.press };
  const said = /(\d)\/10/.exec(c.handsNote), top = Math.min(usual, cap, said ? +said[1]! : 4), told = secOf(c.handsNote), sec = told && (told >= 30 || m.sec <= 30) ? told : Math.min(m.sec, 60), reps = told ? 1 : Math.min(m.reps, 2); const go = m.motion === 'wzdluz' ? 'Jedź bardzo wolno i nie dokładaj siły' : m.motion === 'ucisk' ? 'Zatrzymaj się na pierwszym oporze i czekaj' : 'Ruszaj się wolno, bez dokładania siły';
  if (!STRONG.includes(m.grip)) return { ...base, light, top, sec, reps, grip: m.grip, motion: m.motion, press: usual <= top ? m.press : `Ten sam chwyt, ale połowa zwykłej siły: najwyżej ${top} na 10. ${m.grip === 'szczypta' ? 'Unieś mięsień i tylko go trzymaj' : go}.` };
  const own = /(przedramieniem|pięścią|knykciami|kciuk)/i.test(c.handsNote) && !/(bez|zamiast) (punktowego ucisku )?kciuk/i.test(c.handsNote), palm = /dłoni|szerok/i.test(c.handsNote); const grip: Grip = own ? m.grip : palm ? 'dlon' : 'opuszki';
  return { ...base, light, top, sec, reps, grip, motion: m.motion, press: own ? `Połowa zwykłej siły: najwyżej ${top} na 10. ${go}.` : grip === 'dlon' ? `${m.motion === 'wzdluz' ? 'Połóż całą dłoń i powoli sun nią wzdłuż mięśnia' : m.motion === 'ugniatanie' ? 'Zbieraj mięsień całą dłonią i puszczaj, bardzo wolno' : 'Połóż całą dłoń i pozwól jej spokojnie leżeć'}, najwyżej ${top} na 10. ${go}.` : `Połóż płasko trzy opuszki i naciskaj powoli, najwyżej ${top} na 10. ${go}.` };
}
