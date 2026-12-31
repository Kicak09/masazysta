import { EASY, clip, CHAIR, clipOf, crook, MATZ, names, near, onFoot, shot, sit, supine, tempo } from './clips';
import { ownClip } from './sobie';
import { forearm, TABLE } from './tests';
import { SOLE } from './gait';
import { mirror } from './mirror';
import type { Help, Motion, Prop } from './types';
import type { Pose } from './rig';
import type { V3 } from './math';

/** Dotyk własnych dłoni i ruchy z oporem drugiej osoby, używane w planach na emocje. Punkty w metrach na modelu, prawa strona to x ujemne. */
const BACK_VIEW = near(0, 0, 1, [0, 0, 0]);
const BREATH = tempo([1, 4, 'Wdech nosem, dłonie jadą z oddechem'], [0, 6, 'Długi wydech, dłonie robią się ciężkie'], [0, 1.4, '']);
const own = (id: string, t: ReturnType<typeof tempo>, pose: (s: number) => Pose, hands: Omit<Help, 'own'>[], close: ReturnType<typeof near>, props: Prop[], full = shot(-34, 10, 2.9, [0, 0.75, 0.1])): Motion => ({ ...clip(`emocja:${id}`, t, pose, { props, views: names(['Z bliska', close], ['Cała postać', full]) }), hands: hands.map((h) => ({ ...h, own: true as const })) });
const with_ = (m: Motion, hands: Help[]): Motion => ({ ...m, hands });
/** Kierunek z układu stojącego ciała na leżące na plecach. */
const down = (v: V3): V3 => [v[0], v[2], -v[1]];
const sat = (s: number): Pose => sit({ trunk: { klatka: [-1.6 * s, 0, 0], ledzwie: [-0.6 * s, 0, 0] } }), lie = (s: number): Pose => crook({ trunk: { klatka: [-1.8 * s, 0, 0] } });
const HEART: Omit<Help, 'own'> = { pose: 'dlon', at: [-0.012, 1.262, 0.196], push: [0.02, -0.46, -0.89], from: [-0.86, -0.42, 0.2], hand: 'R' }, BELLY: Omit<Help, 'own'> = { pose: 'dlon', at: [0.02, 1.03, 0.212], push: [-0.06, 0.1, -1], from: [0.94, -0.06, 0.24], hand: 'L' };
const MAKE: Record<string, () => Motion> = {
  mostek: () => own('mostek', BREATH, sat, [HEART, BELLY], near(-18, 8, 1.5, [0, 1.0, 0.05]), [CHAIR]),
  // To samo z kocem i dłonią drugiej osoby na wierzchu.
  'mostek-razem': () => { const m = own('mostek-razem', BREATH, (s) => supine({ trunk: { klatka: [-1.8 * s, 0, 0] } }), [{ ...HEART, from: down(HEART.from) }], near(-58, 34, 1.6, [0, 0.25, -0.35]), [MATZ], shot(-60, 24, 3.2, [0, 0.3, -0.1])); return { ...m, hands: [...m.hands!, { pose: 'dlon', at: [0.012, 1.262, 0.226], push: [0.02, -0.46, -0.89], from: [0.86, 0.52, 0.12], hand: 'L' }] }; },
  'mostek-lezac': () => own('mostek-lezac', BREATH, lie, [{ ...HEART, from: down(HEART.from) }, { ...BELLY, from: down(BELLY.from) }], near(-58, 34, 1.6, [0, 0.25, -0.35]), [MATZ], shot(-60, 24, 3.2, [0, 0.3, -0.1])),
  'nad-brzuchem': () => own('nad-brzuchem', BREATH, lie, [{ ...BELLY, at: [-0.02, 1.085, 0.206], push: [0.06, 0.12, -1], from: down([-0.94, -0.06, 0.24]), hand: 'R' }], near(-58, 34, 1.6, [0, 0.25, -0.3]), [MATZ], shot(-60, 24, 3.2, [0, 0.3, -0.1])),
  objecie: () => own('objecie', tempo([1, 3.5, 'Wydech: dociśnij dłonie, jak przy przytuleniu'], [1, 2.5, 'Zostań, barki opadają'], [0, 4, 'Wdech: puść nacisk']), (s) => sit({ trunk: { klatka: [1.5 * s, 0, 0], szyja: [5, 0, 0], glowa: [5 + 2 * s, 0, 0] } }), [{ pose: 'dlon', at: [0.135, 1.335, 0.1], push: [-0.25, -0.75, -0.6], from: [-0.85, -0.4, 0.45], hand: 'R' }, { pose: 'dlon', at: [-0.135, 1.335, 0.1], push: [0.25, -0.75, -0.6], from: [0.85, -0.5, 0.35], hand: 'L' }], near(-14, 8, 1.5, [0, 1.02, 0.05]), [CHAIR]),
  piesci: () => clip('emocja:piesci', tempo([1, 4, 'Wdech: zaciśnij pięści, na pół siły'], [0, 6, 'Długi wydech: puść, palce otwierają się same'], [0, 3, 'Poczekaj, dłonie leżą ciężko']), (s) => { const p = forearm(4, false), a = { ...p.R!, palce: 10 + 80 * s }, m = mirror({ id: 'x', dur: 1, pose: () => ({ ...p, R: a }), view: BACK_VIEW }).pose(0); return { ...p, R: a, L: { ...p.L, ramie: m.L!.ramie, lokiec: m.L!.lokiec, dlon: m.L!.dlon, bark: m.L!.bark, palce: a.palce } }; }, { props: [CHAIR, { ...TABLE, at: [0, SOLE, 0.36], size: [0.96, 0.68, 0.46] } as Prop], views: names(['Z bliska', near(-24, 34, 1.5, [0, 0.82, 0.25])], ['Cała postać', shot(-34, 10, 2.9, [0, 0.75, 0.1])]) }),
  stopy: () => clip('emocja:stopy', tempo([1, 3, 'Wdech: unieś lekko pięty'], [0, 3, 'Wydech: postaw je i dociśnij całe stopy'], [0, 5, 'Poczuj podłogę. Co widzisz w pokoju?']), (s) => { const p = sit({}); const pp = { at: p.at!, q: p.q! }; return { ...p, R: { ...p.R, ...onFoot(pp, 'R', { z: 0.3, x: 0.03, up: 16 * s }) }, L: { ...p.L, ...onFoot(pp, 'L', { z: 0.3, x: 0.03, up: 16 * s }) } }; }, { props: [CHAIR], views: names(['Z bliska', near(-50, 14, 1.5, [0, 0.3, 0.25])], ['Cała postać', shot(-34, 10, 2.9, [0, 0.75, 0.1])]) }),
  czolo: () => { const t = tempo([1, 4.5, 'Gładź od środka czoła do skroni'], [1, 0.8, 'Oderwij palce'], [0, 1.6, 'Wróć na środek'], [0, 0.6, '']); const go = (m: number) => (k: number): V3 => { const s = t.s(k); return [m * 0.046 * s, 0.002 * s, -0.036 * s * s]; }; return own('czolo', t, () => sit({}), [{ pose: 'opuszki', at: [-0.026, 1.582, 0.183], push: [0.25, -0.2, -0.95], from: [-0.72, -0.62, 0.3], hand: 'R', slide: go(-1) }, { pose: 'opuszki', at: [0.026, 1.582, 0.183], push: [-0.25, -0.2, -0.95], from: [0.72, -0.62, 0.3], hand: 'L', slide: go(1) }], near(-16, 6, 1.2, [0, 1.17, 0]), [CHAIR]); },
  /* z oporem drugiej osoby */
  'pchnij-dlon': () => with_(clip('emocja:pchnij-dlon', tempo([1, 4, 'Osoba odpycha Twoją dłoń. Daj się odsunąć'], [1, 1.6, 'Zostań z nią na końcu ruchu'], [0, 4, 'Wracajcie powoli'], [0, 1.4, 'Zapytaj: jeszcze raz?']), (s) => supine({ arms: { R: { ramie: { zgiecie: 58 + 14 * s, bok: 12 }, lokiec: 84 - 58 * s, dlon: { zgiecie: -58, skret: 60 }, palce: 4 }, L: EASY } }), { props: [MATZ], views: names(['Z bliska', near(-62, 22, 1.7, [-0.2, 0.45, -0.35])], ['Cała postać', shot(-66, 20, 3.2, [0, 0.35, -0.1])]) }), [{ pose: 'dlon', at: [-0.27, 0.775, 0.14], push: [-0.28, 0.2, -0.94], from: [-0.35, 0.85, 0.4], hand: 'R' }]),
  'pchnij-stope': () => with_(clip('emocja:pchnij-stope', tempo([1, 3, 'Osoba naciska stopą w Twoją dłoń'], [1, 1.6, 'Stawiaj tyle oporu, ile dostajesz'], [0, 3, 'Puszcza powoli'], [0, 1.2, 'Przerwa']), (s) => supine({ legs: { R: { biodro: { zgiecie: 4 }, kolano: 6, kostka: { grzbiet: 6 - 26 * s } } } }), { props: [MATZ], views: names(['Z bliska', near(-64, 16, 1.5, [-0.08, 0.14, 0.75])], ['Cała postać', shot(-60, 18, 3.3, [0, 0.3, 0])]) }), [{ pose: 'nasada', at: [-0.085, -0.004, 0.14], push: [0.05, 1, 0.05], from: [-0.35, 0.5, 1], hand: 'R' }]),
};
export const SOLO_CLIPS = Object.keys(MAKE); const made = new Map<string, Motion>();
/** Ruch do planu na emocje: stąd, z pracy na sobie albo z ćwiczeń. */
export const emoClip = (id: string): Motion | null => { if (MAKE[id]) { let m = made.get(id); if (!m) made.set(id, (m = MAKE[id]!())); return m; } return ownClip(id) ?? clipOf(id); };
