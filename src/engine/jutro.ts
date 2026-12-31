import type { SportId } from '../data/powrot';

/** Od kiedy zwykle boli: kilometry w biegu, metry w wodzie, minuty na rowerze. 0 to „od pierwszych kroków”. */
export const FROM: Record<SportId, { ask: string; unit: string; list: number[]; zero: string }> = {
  bieganie: { ask: 'Od którego kilometra zwykle boli?', unit: 'km', list: [0, 2, 4, 6, 8, 10, 15], zero: 'Od razu' },
  plywanie: { ask: 'Po ilu metrach zwykle boli?', unit: 'm', list: [0, 200, 400, 800, 1200, 2000], zero: 'Od razu' },
  rower: { ask: 'Po ilu minutach jazdy zwykle boli?', unit: 'min', list: [0, 20, 40, 60, 90, 120], zero: 'Od razu' },
};
const STEP: Record<SportId, { round: number; least: number }> = { bieganie: { round: 0.5, least: 2 }, plywanie: { round: 50, least: 200 }, rower: { round: 5, least: 15 } };
/** Ile zrobić następnym razem: dwie trzecie drogi do miejsca, w którym zaczyna boleć, i nigdy więcej niż 70% zwykłego dystansu. `powrot`: za mało, żeby ciągnąć jednym odcinkiem. */
export function nextDose(s: SportId, from: number | null, usual: number | null): { kind: 'ile'; n: number } | { kind: 'powrot' } | { kind: 'nie-wiem' } {
  const { round, least } = STEP[s], caps = [from === null ? null : from * 0.67, usual === null ? null : usual * 0.7].filter((x): x is number => x !== null);
  if (!caps.length) return { kind: 'nie-wiem' }; const n = Math.floor(Math.min(...caps) / round + 1e-6) * round; return from === 0 || n < least * 0.6 ? { kind: 'powrot' } : { kind: 'ile', n };
}
/** Ścięgno Achillesa oceniamy rano, a nie w biegu, a naciągnięty mięsień łatwo naderwać drugi raz. Oba zaczynają od marszobiegu. */
export const LADDER_FIRST = /^s-(achilles|plaszczkowaty)/;
export const ladderWhy = (id: string): string => (id.startsWith('s-achilles') ? 'Ścięgno odpowiada dopiero następnego ranka, więc dystans rośnie po dwóch spokojnych porankach' : 'Naciągnięty mięsień łatwo naderwać drugi raz, więc dystans rośnie po dwóch spokojnych porankach')
export const sayDose = (n: number, s: SportId): string => `${String(n).replace('.', ',')} ${FROM[s].unit}`;
