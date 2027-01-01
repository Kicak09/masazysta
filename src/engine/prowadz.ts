import type { Condition, Routine, RoutineStep } from '../types';
import { LEGS, RIG_LEG } from '../data/masaze';
import type { Exercise } from '../data/exercises';
import { POINT_MUSCLE } from '../data';
import { EXERCISE, gentler, PLANS, stagesFor } from '../data/exercises';
import { INSTEAD, selfPlan } from '../data/sobie';
import { prosto } from '../data/nazwy';
import { PART, PARTS } from '../data/grupy';
import { LIE } from '../motion/boku';
import { doseFor, ONCE, oneGo } from './dawka';
import type { Irr } from './wywiad';

export interface Setup { need: string[]; set: string }
const LOW = new Set(['najdluzszy-ledzwie', 'biodrowo-zebrowy-1', 'wielodzielny-1', 'wielodzielny-2']);
const THIGH = PARTS.findIndex((p) => p.name === 'Udo');
/** Mięśnie uda i podudzia: zanim ktoś naciśnie, trzeba zapytać o zakrzep. */
export const isLeg = (muscle: string): boolean => PART(muscle) >= THIGH;
const low = (s: string) => s[0]!.toLowerCase() + s.slice(1);
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
/** Ile trwa jedna seria w podanym tempie. */
export const seriesTime = (e: Exercise): number => { if (e.sec) return e.sec * (e.reps ?? 1); const n = [...(e.slow ?? '').matchAll(/(\d+)(?:–\d+)? s/g)].reduce((s, m) => s + +m[1]!, 0); return Math.min(100, Math.max(30, (e.reps ?? 10) * Math.max(3, n + (/,/.test(e.slow ?? '') ? 0 : 1)))); };
/** „Głowa w tył” szkodzi przy bólu głowy i podrażnionym nerwie: wtedy C7 szuka się w lekkim skłonie. */
export const gentle = (t: string, c?: Condition): string => (!c || !/[Nn]ie (odginaj|odchylaj)|odchylani|w tył/.test(c.avoid) ? t : t.replace(/(Osoba odchyla głowę|Odchyl głowę): kolec, który zostaje pod palcem, to C7\./, 'Głowa lekko w przód, nie odchylaj jej w tył. Kolec, który wystaje najmocniej, to zwykle C7.'));
const parts = (s: string): string[] => s.replace(/(\d)\/10/g, '$1 na 10').split(/(?<=[.!?]) (?=[A-ZŁŚŻŹĆ„])/);
/** W prowadzeniu liczy się jedno, dwa zdania: resztę opisu ma ekran mięśnia. Zdanie o sile zostaje zawsze. */
const brief = (s: string): string => { const l = parts(s), out = l.slice(0, 2), force = l.slice(2).filter((x) => /na 10/.test(x)).sort((a, b) => a.length - b.length)[0]; if (out.join(' ').length > 170) out.pop(); return [...out, ...(force && !out.some((x) => /na 10/.test(x)) ? [force] : [])].join(' '); };
/** Czas odmierza zegar, więc znika z opisu. */
const untimed = (s: string): string => s.replace(/ ?(przez )?(około )?\d+( do |–)\d+ (s|sekund)\b/g, '').replace(/ ,/g, ',');
const lay = (id: string): string => { const m = POINT_MUSCLE[id]!, l = LIE(m.id); return l ? `${l.t}. ${l.p}` : m.pose === 'brzuch' ? 'Osoba kładzie się na brzuchu, czoło na złożonym ręczniku, nos wolny. Poduszka pod brzuch, ręcznik pod kostki.' : 'Osoba kładzie się na plecach. Zwinięty koc pod kolana.'; };

/** Miejsce, które opis każe zostawić na koniec. */
const last = (c: Condition, pts: string[]): string | undefined => (/na końcu/i.test(c.handsNote) ? pts.at(-1) : undefined);
/** Kolejność miejsc na liście w wyniku: ta sama, w jakiej poprowadzi plan. */
export const planOrder = (c: Condition, pts: string[]): string[] => inOrder(pts, last(c, pts), after(c));
/** Pierwsze ćwiczenie robi się na plecach? Wtedy praca rękami też kończy się na plecach i nie trzeba się znów przewracać. */
const SUPINE = new Set(['broda', 'broda-unies', 'mostek', 'mostek-jedna', 'martwy-robak', 'pilka-kolana', 'rozciaganie-tylu-uda']);
const after = (c: Condition): number | undefined => (c.urgency === 'sam' && SUPINE.has(PLANS[c.id]?.[0]?.ex[0] ?? '') ? 0 : undefined);
/** Jak leży osoba: na plecach, na boku, na brzuchu albo siedzi przy stole. Sąsiednie liczby dzieli jedno przewrócenie. */
const turned = (id: string): number => { const m = POINT_MUSCLE[id]!, l = LIE(m.id); return !l ? (m.pose === 'brzuch' ? 2 : 0) : /Posadź/.test(l.t) ? 4 : /na boku/.test(l.t) ? 1 : /na brzuchu/.test(l.p) ? 2 : 0; };
/** Jak najmniej przewracania: wszystko w jednej pozycji naraz, zaczynając możliwie od najważniejszego miejsca. `tail` zostaje na koniec. */
export function inOrder(pts: string[], tail?: string, end?: number): string[] {
  const kinds = [...new Set(pts.map(turned))], all = (l: number[]): number[][] => (l.length < 2 ? [l] : l.flatMap((x) => all(l.filter((y) => y !== x)).map((r) => [x, ...r]))); const rank = (k: number) => pts.findIndex((p) => turned(p) === k);
  const cost = (o: number[]) => o.reduce((s, k, i) => s + (i ? Math.abs(k - o[i - 1]!) : rank(k) * 0.6), 0) + (tail && turned(tail) !== o.at(-1) ? 9 : 0) + (end !== undefined && o.includes(end) && o.at(-1) !== end ? 2.5 : 0); const best = all(kinds).reduce((a, b) => (cost(b) < cost(a) ? b : a));
  return best.flatMap((k) => { const l = pts.filter((p) => turned(p) === k); return [...l].sort((a, b) => +(a === tail) - +(b === tail) || l.findIndex((x) => lay(x) === lay(a)) - l.findIndex((x) => lay(x) === lay(b))); });
}

/** Plan z „Co boli?” jako procedura, która prowadzi sama: mięśnie po kolei, bez zbędnego przekręcania osoby, a na koniec pierwsze ćwiczenia. */
export function planRoutine(c: Condition, pts0: string[], solo: boolean, able: (p: string) => boolean | Setup, twin = false, irr?: Irr | null): Routine {
  const kit: string[] = []; const pack = (l: string[]) => { for (const x of l) if (!kit.includes(x)) kit.push(x); }; const once = (id: string, grip?: string) => !twin || (solo ? ONCE.has(id) : grip === 'kolyska');
  const pts = !solo ? pts0.filter((p, i) => !(POINT_MUSCLE[p]!.grip === 'kolyska' && pts0.findIndex((x) => POINT_MUSCLE[x] === POINT_MUSCLE[p]) < i)) : pts0.filter((p, i) => !LOW.has(p) || pts0.findIndex((x) => LOW.has(x)) === i);   // na sobie to jedno i to samo miejsce: piłka obok kręgosłupa, nad miednicą
  const tail = last(c, pts);
  const use = solo ? pts.filter((p, i) => able(p) && pts.findIndex((x) => able(x) && POINT_MUSCLE[x] === POINT_MUSCLE[p]) === i) : inOrder(pts, tail, after(c)); let was = '';
  const hands = use.map((p): RoutineStep => {
    const m = POINT_MUSCLE[p]!, d = doseFor(c, m, irr), low = solo && LOW.has(p), where = low ? 'Obok kręgosłupa, tuż nad miednicą' : cap(m.points.find((x) => x.id === p)!.name); const one = once(m.id, d.grip), side = { ...(one ? {} : { both: true }), ...((solo ? ONCE.has(m.id) : d.grip === 'kolyska') ? { mid: true as const } : {}) };
    if (solo) { const s = selfPlan(m), how = able(p); if (typeof how === 'object') pack(how.need); return { name: low ? 'Obok kręgosłupa' : prosto(m.id), sub: m.pl, t: `${where}. ${brief(untimed(m.self))}`, ...oneGo(m.id, d.light ? Math.min(s.sec, d.sec) : s.sec, s.reps), ...side, point: p, own: 'sam', set: typeof how === 'object' ? how.set : 'Ustaw się tak jak na ekranie.', ...(INSTEAD(m) ? {} : { warn: `Nacisk najwyżej ${Math.min(s.max || d.top, d.top)} na 10.` }) }; }
    const l = lay(p), turn = l !== was; was = l; pack(['poduszka', 'zwinięty koc albo ręcznik', ...(d.motion === 'wzdluz' ? ['trochę olejku'] : [])]); return { name: prosto(m.id), sub: m.pl, t: `${brief(d.press)} Miejsce: ${where[0]!.toLowerCase()}${where.slice(1)}.`, warn: parts(m.avoid)[0]!, sec: d.sec, reps: d.reps, ...side, point: p, grip: d.grip, motion: d.motion, pose: m.pose, ...(LIE(m.id) && d.grip === m.grip ? { own: 'bok' as const } : {}), ...(turn ? { set: l } : {}) };
  });
  // Dwa kroki na jednym mięśniu nie mogą nazywać się tak samo.
  const twice = new Set(hands.map((s) => s.name).filter((n, i, l) => l.indexOf(n) !== i)); const full = (s: RoutineStep) => POINT_MUSCLE[s.point!]!.points.find((x) => x.id === s.point)!.name, short = (s: RoutineStep) => full(s).split(',')[0]!;
  for (const s of hands) if (twice.has(s.name)) s.name = `${s.name}: ${low(hands.some((x) => x !== s && x.point !== s.point && short(x) === short(s)) ? full(s) : short(s))}`;
  if (!solo && hands[0] && hands[0].grip !== 'kolyska') hands[0].set = `${hands[0].set ?? ''} Najpierw połóż całą dłoń i poczekaj trzy oddechy.`.trim();
  const ex = (c.urgency === 'sam' ? stagesFor(c.id, null, irr === 'duza')[0]?.ex ?? [] : []).slice(0, 2).map((id, i): RoutineStep => { const e = EXERCISE[id]!; if (e.gear) pack([e.gear.charAt(0).toLowerCase() + e.gear.slice(1)]); return { name: `${e.name}: ${(irr === 'duza' ? gentler(e).sets : e.sets) > 1 ? 'pierwsza seria' : 'jedna seria'}`, t: `${e.how.slice(0, 2).join(' ')} Pamiętaj: ${e.cue.charAt(0).toLowerCase()}${e.cue.slice(1)}.${e.gear?.startsWith('Guma') ? ' Nie masz gumy? Zrób ten sam ruch bez niej, wolno, i na końcu przytrzymaj 5 sekund.' : ''}`, warn: irr === 'duza' ? 'Ból ponad 2 na 10? Zrób mniejszy ruch albo przerwij.' : 'Ból ponad 3 na 10? Zrób mniejszy ruch albo przerwij.', sec: seriesTime(e), move: id, ...(e.each ? { both: true } : {}), set: `${i || solo ? '' : 'Teraz ćwiczy osoba, którą boli. '}${e.gear ? `Przygotuj: ${e.gear.charAt(0).toLowerCase()}${e.gear.slice(1)}. ` : ''}Ustaw się tak jak na ekranie.` }; });
  return { id: 'plan', sport: null, who: solo ? 'sam' : 'para', name: solo ? 'Twój plan na dziś' : 'Wasz plan na dziś', claim: c.evNote, need: kit, ask: [], steps: [...hands, ...ex] };
}
/** Czy zestaw pracuje na nodze, dłonią albo wałkiem. */
export const hasLeg = (r: Routine): boolean => r.ask.some((x) => /(łydka|noga) spuchnięta/.test(x)) || r.steps.some((s) => (!!s.point && isLeg(POINT_MUSCLE[s.point]!.id)) || (!!s.rub && LEGS.includes(s.rub.zone)) || (!!s.clip && RIG_LEG(s.clip)));
