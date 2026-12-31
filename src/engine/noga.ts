import { JOINTS } from '../data/joints';
import { EXERCISE } from '../data/exercises';
import { PLACE } from '../data/places';
import type { Group } from '../types';
import { isLeg } from './prowadz';
import { PART, PARTS } from '../data/grupy';

/** Świeże naderwanie: która część nogi czeka na badanie. */
export type Tear = 'lydka' | 'udo';
export const TEAR_OF: Record<string, Tear> = { 's-lydka-naderwanie': 'lydka', 's-achilles-zerwanie': 'lydka', 'k-dwuglowy-naderwanie': 'udo', 'k-czworoglowy-naderwanie': 'udo', 'k-zerwany-wyprost': 'udo' };
/** Która część nogi obejmuje ten mięsień; poza nogą nic. */
export const tearPart = (muscle: string): Tear | null => (!isLeg(muscle) ? null : PARTS[PART(muscle)]!.name === 'Udo' ? 'udo' : 'lydka');
export const LEG_GROUPS: Group[] = ['biodro', 'udo', 'kolano', 'podudzie', 'stopa'];
export const legJoint = (id: string): boolean => { const j = JOINTS.find((x) => x.id === id); return !!j && LEG_GROUPS.includes(PLACE[j.place]!.group); };
/** Ekrany, które ruszają nogą: przy podejrzeniu zakrzepu zamiast nich jest „Nie masuj nóg. Lekarz jeszcze dziś”. */
export const legScreen = (page: string, a?: string): boolean => page === 'powrot' || (!!a && ((page === 'sprzet') || (page === 'stawy' && legJoint(a)) || (page === 'cwiczenia' && ['biodro', 'kolano', 'lydka'].includes(EXERCISE[a]?.area ?? '')) || (page === 'bieganie' && !['buty', 'dystanse'].includes(a))));
