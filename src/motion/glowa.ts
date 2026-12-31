import { both, CHAIR, clip, MATZ, names, near, reach, shot, sit, supine, tempo } from './clips';
import { type Pose } from './rig';
import { SOLE } from './gait';
import type { Help, Motion, Prop } from './types';
import type { V3 } from './math';

/** Ruchy do działu „Ból głowy”. Prawa strona jest leczona, lewa to odbicie. */
const P = (x: number, y: number, z: number): V3 => [x / 1000, z / 1000, -y / 1000];
const h = (pose: Help['pose'], at: V3, push: V3, from: V3, hand: 'R' | 'L', say: string, more: Partial<Help> = {}): Help => ({ pose, at, push, from, hand, say, ...more });
const CALA = shot(-34, 10, 2.9, [0, 0.75, 0.1]);
/** Ucho do lewego barku. `s` od 0 do 1. */
const bok = (s: number): Pose => sit({ trunk: { szyja: [3 * s, -15 * s, 0], glowa: [2 * s, -12 * s, 0] } });
const MIET = (a: string) => tempo([0.7, 3, a], [0.7, 0.8, 'Stop przy pierwszym oporze'], [0.66, 1, 'Pchnij głową w dłoń, jakby odpychać piórko'], [0.66, 6, 'Trzymaj lekko i oddychaj. Dłoń nie ustępuje'], [0.7, 2.4, 'Wydech, puść. Nic się nie dzieje'], [1, 3, 'Teraz głowa sama idzie trochę dalej'], [1, 5, 'Zostań. Ciągnie najwyżej 3 na 10'], [0, 3.4, 'Wróć powoli na środek'], [0, 0.8, 'Chwila przerwy i jeszcze raz']);
/** Kiedy osoba pcha głową w dłoń. */
const OPOR: [number, number] = [0.16, 0.42];
const NIEBIESKI = '#8fc3e8';
/** Złożony ręcznik pod głową, żeby nie wisiała nad matą. */
const RECZNIK: Prop = { kind: 'poduszka', at: [0, SOLE, -0.735], size: [0.24, 0.045, 0.16] };
const MAKE: Record<string, () => Motion> = {
  /* Pomagający stoi za krzesłem. Nie dociąga głowy: rusza nią tylko osoba. */
  'g-napnij': () => ({ ...clip('g-napnij', MIET('Ucho powoli do drugiego barku. Rusza tylko osoba'), bok, { props: [CHAIR], views: names(['Z bliska', near(-24, 10, 1.75, [-0.02, 1.16, 0])], ['Od tyłu', near(200, 12, 1.75, [-0.02, 1.16, 0])], ['Cała postać', CALA]) }), person: true as const, place: 'krzeslo' as const,
    hands: [h('dlon', P(-74, -62, 1568), [1, -0.05, 0], [-0.75, 0.35, -0.75], 'R', 'stawia lekki opór, nie pcha', { opor: OPOR }), h('dlon', P(-135, -22, 1392), [0, -1, 0.1], [0.1, 0.55, -1], 'L', 'leży na barku, żeby został w dole')] }),
  'g-napnij-sobie': () => ({ ...clip('g-napnij-sobie', MIET('Ucho powoli do drugiego barku'), bok, { props: [CHAIR], views: names(['Z bliska', near(-24, 10, 1.7, [-0.04, 1.14, 0])], ['Cała postać', CALA]) }),
    hands: [h('opuszki', P(-74, -72, 1566), [1, -0.05, 0], [-0.62, -0.75, 0.3], 'R', 'stawia lekki opór', { own: true, opor: OPOR })] }),
  'g-skron-sobie': () => { const t = tempo([1, 2, 'Trzy płaskie opuszki na skroniach'], [1, 8, 'Małe, wolne koła. Zęby osobno'], [0, 2, 'Puść'], [0, 1, 'Nie uciskaj miejsca, gdzie czujesz tętno']); const c = (k: number): V3 => [0, Math.sin(k * 44) * 0.005 * t.s(k), Math.cos(k * 44) * 0.005 * t.s(k)];
    return { ...clip('g-skron-sobie', t, () => sit({}), { props: [CHAIR], views: names(['Z bliska', near(-24, 6, 1.15, [0, 1.17, 0])], ['Cała postać', CALA]) }), hands: [h('opuszki', P(-68, -118, 1548), [1, 0, 0.1], [-0.5, -0.8, 0.4], 'R', 'robi małe koła', { own: true, slide: c }), h('opuszki', P(68, -118, 1548), [-1, 0, 0.1], [0.5, -0.8, 0.4], 'L', 'robi małe koła', { own: true, slide: c })] }; },
  /* Napinanie i puszczanie po kolei. Kark i twarz pracują lekko. */
  'g-barki': () => ({ ...clip('g-barki', tempo([1, 1.6, 'Wdech: barki do uszu, na pół siły'], [1, 4.4, 'Trzymaj 5 sekund i poczuj napięcie'], [0, 1.6, 'Wydech: puść wszystko naraz'], [0, 10, 'Barki ciężkie. Zauważ różnicę']), (s) => reach(sit({ arms: both({ bark: { unies: 24 * s } }), trunk: { szyja: [2 * s, 0, 0], glowa: [0, 0, 0] } }), { R: [-0.16, 0.635, 0.36], L: [0.16, 0.635, 0.36] }, 14, { dlon: { zgiecie: 0, skret: 60 }, palce: 12 }), { props: [CHAIR], views: names(['Barki', near(-14, 8, 1.7, [0, 1.0, 0])], ['Cała postać', CALA]) }), luk: { j: 'ramie.R', p: P(-190, -10, 1410), oba: true as const }, cisza: [[1.6 / 17.6, 6 / 17.6], [7.8 / 17.6, 1]] as [number, number][] }),
  'g-nogi': () => ({ ...clip('g-nogi', tempo([1, 2, 'Wdech: unieś lekko nogi, palce do siebie'], [1, 4.4, 'Trzymaj 5 sekund, uda i łydki twarde'], [0, 2, 'Wydech: odstaw i puść'], [0, 10, 'Nogi ciężkie. Zauważ różnicę']), (s) => sit({ lean: -6, legs: both({ biodro: { zgiecie: 88 }, kolano: 88 - 62 * s, kostka: { grzbiet: 14 * s } }) }), { props: [CHAIR], views: names(['Cała postać', shot(-54, 10, 3, [0, 0.62, 0.2])], ['Nogi', near(-60, 12, 1.9, [0, 0.42, 0.4])]) }), bezLuku: true as const }),
  /* Trzy palce nad zgięciem nadgarstka, między dwoma ścięgnami. */
  'g-nadgarstek': () => { /* najpierw dłoń jest obok, żeby było widać miejsce */ const odsun = (k: number): V3 => { const x = k * 14.8, u = Math.max(0, Math.min(1, x > 12 ? (x - 14) / 0.8 : (4.4 - x) / 1.4)), e = u * u * (3 - 2 * u); return [0.07 * e, 0.1 * e, -0.02 * e]; }; const t = tempo([1, 3.4, 'Zielony znak: trzy palce od zgięcia nadgarstka, w środku'], [1, 1.2, 'Połóż tam palec'], [1, 8, 'Uciskaj 8 sekund, ma być przyjemnie'], [0, 1.4, 'Puść na 2 sekundy'], [0, 0.8, 'I jeszcze raz']); const pose = (): Pose => { const p = sit({}); return reach(p, { R: [0.03, 0.865, 0.27] }, 20, { dlon: { zgiecie: 0, skret: -80 }, palce: 26 }); };
    return { ...clip('g-nadgarstek', t, pose, { props: [CHAIR, { kind: 'poduszka', at: [0, 0.625, 0.2], size: [0.42, 0.2, 0.16] }], views: names(['Z bliska', near(-6, 58, 0.62, [0, 0.88, 0.22])], ['Cała postać', shot(-34, 16, 2.9, [0, 0.7, 0.1])]) }), hands: [h('palec', P(-262, -132, 872), [0, 0, -1], [0.6, -0.3, 0.8], 'L', 'uciska między ścięgnami', { own: true, slide: odsun })] }; },
  /* Napad: ciemno, cicho, chłodny okład przez materiał na czole i pod karkiem. */
  'g-oklad': () => ({ ...clip('g-oklad', tempo([1, 4, 'Spokojny wdech'], [0, 6, 'Długi wydech, nic nie musisz robić']), (s) => supine({ trunk: { klatka: [-1.6 * s, 0, 0] } }), { props: [MATZ, { kind: 'poduszka', at: [0, 0.196, -0.735], size: [0.15, 0.022, 0.07], color: NIEBIESKI }, { kind: 'poduszka', at: [0, SOLE, -0.575], size: [0.26, 0.05, 0.1], color: NIEBIESKI }, RECZNIK, { kind: 'poduszka', at: [0, SOLE, 0.42], size: [0.42, 0.12, 0.16] }] as Prop[], views: names(['Z bliska', near(-62, 26, 1.5, [0, 0.15, -0.6])], ['Cała postać', shot(-60, 24, 3.2, [0, 0.3, -0.1])]) }) }),
  /* Dłonie leżą i nic nie robią: tylko wtedy, gdy dotyk nie drażni. */
  'g-spokojne-dlonie': () => ({ ...clip('g-spokojne-dlonie', tempo([1, 4, 'Dłonie leżą na barkach. Wdech'], [0, 6, 'Długi wydech. Dłonie się nie ruszają'], [0, 1, 'Po minucie zapytaj: lepiej, tak samo, gorzej?']), (s) => sit({ trunk: { klatka: [-1.5 * s, 0, 0], szyja: [6, 0, 0], glowa: [6, 0, 0] } }), { props: [CHAIR], views: names(['Z bliska', near(-20, 16, 1.6, [0, 1.06, 0])], ['Od tyłu', near(200, 14, 1.7, [0, 1.06, 0])], ['Cała postać', CALA]) }), place: 'krzeslo' as const, bezLuku: true as const,
    hands: [h('dlon', P(-128, -26, 1392), [0, -1, 0], [-0.2, 0.55, -1], 'R', 'leży, nie uciska'), h('dlon', P(128, -26, 1392), [0, -1, 0], [0.2, 0.55, -1], 'L', 'leży, nie uciska')] }),
};
export const GLOWA_CLIPS = Object.keys(MAKE); const made = new Map<string, Motion>();
export const glowaClip = (id: string): Motion | null => { if (!MAKE[id]) return null; let m = made.get(id); if (!m) made.set(id, (m = MAKE[id]!())); return m; };
