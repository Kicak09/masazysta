import type { Condition, Routine, RoutineStep } from '../types';
import { POINT_MUSCLE } from '../data';
import { EXERCISE, PLANS } from '../data/exercises';
import { INSTEAD, selfPlan } from '../data/sobie';
import { prosto } from '../data/nazwy';
import { PART, PARTS } from '../data/grupy';
import { LIE } from '../motion/boku';
import { doseFor } from './dawka';

export interface Setup { need: string[]; set: string }
/** Chwyty, które obejmują obie strony naraz: drugi raz nic nie dodają. */
const ONCE = new Set(['suboccipitales', 'semispinalis-capitis', 'temporalis', 'frontalis', 'occipitalis', 'diaphragma', 'rectus-abdominis']);
const LOW = new Set(['najdluzszy-ledzwie', 'biodrowo-zebrowy-1', 'wielodzielny-1', 'wielodzielny-2']);
const THIGH = PARTS.findIndex((p) => p.name === 'Udo');
/** Mięśnie uda i podudzia: zanim ktoś naciśnie, trzeba zapytać o zakrzep. */
export const isLeg = (muscle: string): boolean => PART(muscle) >= THIGH;
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
/** Najwyżej dwie minuty na jednym miejscu, także gdy opis mięśnia pozwala na więcej. */
const split = (sec: number, reps: number): { sec: number; reps: number } => { const n = Math.max(1, Math.min(2, reps)); return { sec: n === 1 ? Math.min(120, sec) : Math.min(60, sec), reps: n }; };
const parts = (s: string): string[] => s.replace(/(\d)\/10/g, '$1 na 10').split(/(?<=[.!?]) (?=[A-ZŁŚŻŹĆ„])/);
/** W prowadzeniu liczy się jedno, dwa zdania: resztę opisu ma ekran mięśnia. Zdanie o sile zostaje zawsze. */
const brief = (s: string): string => { const l = parts(s), out = l.slice(0, 2), force = l.slice(2).filter((x) => /na 10/.test(x)).sort((a, b) => a.length - b.length)[0]; if (out.join(' ').length > 170) out.pop(); return [...out, ...(force && !out.some((x) => /na 10/.test(x)) ? [force] : [])].join(' '); };
/** Czas odmierza zegar, więc znika z opisu. */
const untimed = (s: string): string => s.replace(/ ?(przez )?(około )?\d+( do |–)\d+ (s|sekund)\b/g, '').replace(/ ,/g, ',');
const lay = (id: string): string => { const m = POINT_MUSCLE[id]!, l = LIE(m.id); return l ? `${l.t}. ${l.p}` : m.pose === 'brzuch' ? 'Osoba kładzie się na brzuchu.' : 'Osoba kładzie się na plecach.'; };

/** Plan z „Co boli?” jako procedura, która prowadzi sama: mięśnie po kolei, bez zbędnego przekręcania osoby, a na koniec pierwsze ćwiczenia. */
export function planRoutine(c: Condition, pts0: string[], solo: boolean, able: (p: string) => boolean | Setup, twin = false): Routine {
  const kit: string[] = []; const pack = (l: string[]) => { for (const x of l) if (!kit.includes(x)) kit.push(x); }; const once = (id: string, grip?: string) => !twin || (solo ? ONCE.has(id) : grip === 'kolyska');
  const pts = !solo ? pts0 : pts0.filter((p, i) => !LOW.has(p) || pts0.findIndex((x) => LOW.has(x)) === i);   // na sobie to jedno i to samo miejsce: piłka obok kręgosłupa, nad miednicą
  const tail = /na końcu/i.test(c.handsNote) ? pts.at(-1) : undefined;   // miejsce, które opis każe zostawić na koniec
  const use = solo ? pts.filter((p, i) => able(p) && pts.findIndex((x) => able(x) && POINT_MUSCLE[x] === POINT_MUSCLE[p]) === i) : [...pts].sort((a, b) => +(a === tail) - +(b === tail) || pts.findIndex((x) => lay(x) === lay(a)) - pts.findIndex((x) => lay(x) === lay(b))); let was = '';
  const hands = use.map((p): RoutineStep => {
    const m = POINT_MUSCLE[p]!, d = doseFor(c, m), low = solo && LOW.has(p), where = low ? 'Obok kręgosłupa, tuż nad miednicą' : cap(m.points.find((x) => x.id === p)!.name); const one = once(m.id, d.grip), side = one ? {} : { both: true }, time = (sec: number, reps: number) => (one ? split(sec, reps) : { sec: Math.min(90, sec * Math.min(2, reps)) });
    if (solo) { const s = selfPlan(m), how = able(p); if (typeof how === 'object') pack(how.need); return { name: low ? 'Obok kręgosłupa' : prosto(m.id), sub: m.pl, t: `${where}. ${brief(untimed(m.self))}`, ...time(d.light ? Math.min(s.sec, d.sec) : s.sec, s.reps), ...side, point: p, own: 'sam', set: typeof how === 'object' ? how.set : 'Ustaw się tak jak na ekranie.', ...(INSTEAD(m) ? {} : { warn: `Nacisk najwyżej ${Math.min(s.max || d.top, d.top)} na 10.` }) }; }
    const l = lay(p), turn = l !== was; was = l; pack(['poduszka albo zwinięty koc', ...(d.motion === 'wzdluz' ? ['trochę olejku'] : [])]); return { name: prosto(m.id), sub: m.pl, t: `${where}. ${brief(d.press)}`, warn: parts(m.avoid)[0]!, ...time(d.sec, d.reps), ...side, point: p, grip: d.grip, motion: d.motion, pose: m.pose, ...(LIE(m.id) && d.grip === m.grip ? { own: 'bok' as const } : {}), ...(turn ? { set: l } : {}) };
  });
  const ex = (c.urgency === 'sam' ? PLANS[c.id]?.[0]?.ex ?? [] : []).slice(0, 2).map((id, i): RoutineStep => { const e = EXERCISE[id]!; if (e.gear) pack([e.gear.charAt(0).toLowerCase() + e.gear.slice(1)]); return { name: e.name, t: `${e.cue}. ${e.how.slice(0, 2).join(' ')}${e.gear?.startsWith('Guma') ? ' Nie masz gumy? Zrób ten sam ruch bez niej, wolno, i na końcu przytrzymaj 5 sekund.' : ''}`, warn: 'Ból ponad 3 na 10? Zrób mniejszy ruch albo przerwij.', sec: e.sec ?? Math.min(60, Math.max(30, (e.reps ?? 10) * 4)), move: id, ...(e.each ? { both: true } : {}), set: `${i || solo ? '' : 'Teraz ćwiczy osoba, którą boli. '}${e.gear ? `Przygotuj: ${e.gear.charAt(0).toLowerCase()}${e.gear.slice(1)}. ` : ''}Ustaw się tak jak na ekranie.` }; });
  return { id: 'plan', sport: null, who: solo ? 'sam' : 'para', name: solo ? 'Twój plan na dziś' : 'Wasz plan na dziś', claim: c.evNote, need: kit, ask: [], steps: [...hands, ...ex] };
}
/** Czy zestaw pracuje na nodze, dłonią albo wałkiem. */
export const hasLeg = (r: Routine): boolean => r.ask.some((x) => /(łydka|noga) spuchnięta/.test(x)) || r.steps.some((s) => !!s.point && isLeg(POINT_MUSCLE[s.point]!.id));
