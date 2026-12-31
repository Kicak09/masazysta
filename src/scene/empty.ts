import type { Show } from './stage';
/** Pusty opis sceny. Osobny plik, żeby ekrany mogły go użyć bez wczytywania całego three.js. */
export const EMPTY: Show = { pose: 'plecy', layer: 0, window: null, glow: [], bones: [], held: null, patches: null, pins: [], bump: null, only: false, marks: [], labels: [], ring: null, work: null, hands: true, zones: false, vessels: false, arrows: [], tension: 1, move: null, trace: null, blanket: null, rub: null };
