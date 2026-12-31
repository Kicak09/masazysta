import type { Age } from '../state';
import type { Gate } from '../types';

const FIFTY = /ponad 50 lat/;
/** Pytania dopasowane do wieku: dorosłego nie pyta o dziecko, a młodszego o punkt „ponad 50 lat”. */
const ELDER = new Set(['g-skron', 'g-zuchwa-50', 'g-glowa-50']);
/** Czy lista zawiera pytania, które zależą od wieku. */
export const byAge = (gates: Gate[]): boolean => gates.some((g) => g.id === 'g-nastolatek' || ELDER.has(g.id) || g.any.some((x) => FIFTY.test(x)));
export const fitAge = (gates: Gate[], age: Age | null): Gate[] => gates.filter((g) => (g.id !== 'g-nastolatek' || age === 'do17') && (!ELDER.has(g.id) || age === 'od50')).map((g) => (age === 'do17' || age === 'dorosly' ? { ...g, any: g.any.filter((x) => !FIFTY.test(x)) } : g));
