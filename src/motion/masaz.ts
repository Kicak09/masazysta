import { qm, ry, rz, turn, type V3 } from './math';
import { both, CHAIR, clip, MATZ, names, near, onSide, prone, shot, sit, supine, tempo, MATX, PILLOW_SIDE } from './clips';
import { SOLE } from './gait';
import { raise } from './tests';
import type { Help, Motion, View } from './types';

/**
 * Masaż, w którym rusza się cała noga albo ręka: ucisk z ruchem stawu, kołysanie i potrząsanie.
 * Strona prawa. Osoba leży na stole, dłonie jadą razem z ciałem.
 */
const BED = 0.6, h = (pose: Help['pose'], at: V3, push: V3, from: V3, hand: 'R' | 'L', say: string, more: Partial<Help> = {}): Help => ({ pose, at, push, from, hand, say, ...more });
const bed = (m: Motion, hands: Help[], bezLuku = false): Motion => ({ ...raise({ ...m, props: m.props?.map((p) => (p.kind === 'poduszka' ? { ...p, at: [p.at[0], p.at[1] + BED, p.at[2]] as V3 } : p)) }, BED), hands, place: 'stol', ...(bezLuku ? { bezLuku: true as const } : {}) });
const drobno = (d: NonNullable<Motion['drobno']>, m: Motion): Motion => ({ ...m, drobno: d });
/** Osoba na boku, ułożona wzdłuż stołu: głowa tam, gdzie zawsze. */
const along = (m: Motion): Motion => { const q = ry(90), v = (x: View): View => ({ ...x, az: x.az + 90, at: turn(q, x.at) }); return { ...m, pose: (k) => { const p = m.pose(k); return { ...p, at: turn(q, p.at!), q: qm(q, p.q!) }; }, props: m.props?.map((p) => (p.kind === 'poduszka' ? { ...p, at: turn(q, p.at), size: [p.size[2], p.size[1], p.size[0]] as V3 } : p)), view: v(m.view), views: m.views?.map((x) => ({ ...x, view: v(x.view) })) }; };
/** Łuk przy dłoni, która prowadzi, a nie przy palcach: mieści się w kadrze. */
const luk = (j: string, p: V3, m: Motion): Motion => ({ ...m, luk: { j, p } });
const wave = (k: number, n: number) => Math.sin(k * n * 2 * Math.PI);
/** Kołysanie: `n` pełnych ruchów w pętli, łagodny początek i koniec, żeby pętla się nie szarpała. */
const sway = (k: number, n: number) => wave(k, n) * Math.min(1, k * 8, (1 - k) * 8);
const look = (name: string, v: View, all: View) => names([name, v], ['Cała postać', all]);
const PRONE = shot(-128, 26, 3.4, [0, 0.2, 0]), BACK = shot(-58, 24, 3.5, [0, 0.2, 0]);
const MAKE: Record<string, () => Motion> = {
  'm-lydka-ruch': () => {
    const t = tempo([0.02, 1.4, 'Oprzyj nasadę dłoni na łydce i dociśnij'], [1, 3.6, 'Trzymaj miejsce. Drugą ręką pchnij podeszwę, palce idą w stronę goleni'], [1, 1, 'Zatrzymaj przy pierwszym oporze'], [0, 2.4, 'Odpuść stopę i nacisk'], [0, 0.8, 'Chwila przerwy. Po pięciu razach przesuń dłoń wyżej']);
    return bed(clip('m-lydka-ruch', t, (s) => prone({ legs: { R: { kolano: 18, kostka: { grzbiet: -34 + 52 * s } } } }), { props: [MATZ, { kind: 'poduszka', at: [-0.08, SOLE, -0.6], size: [0.26, 0.12, 0.13] }], views: look('Łydka', near(-125, 48, 1.25, [-0.08, 0.16, -0.72]), PRONE) }),
      [h('nasada', [-0.082, 0.248, -0.018], [0, 0, 1], [-0.75, 0.9, 0.35], 'R', 'dociska i trzyma miejsce', { dent: () => 0.011, wide: 0.05 }), h('dlon', [-0.1, -0.008, 0.115], [0, 1, 0], [-1, 0.3, -0.35], 'L', 'powoli zgina stopę')]);
  },
  'm-udo-tyl-ruch': () => {
    const t = tempo([0.02, 1.4, 'Kolano zgięte. Połóż dłoń na tyle uda i dociśnij'], [1, 4.2, 'Trzymaj miejsce i powoli opuszczaj goleń'], [1, 1, 'Zatrzymaj przy pierwszym oporze'], [0, 2.8, 'Odpuść nacisk i zegnij kolano z powrotem'], [0, 0.8, 'Chwila przerwy. Po pięciu razach przesuń dłoń']);
    return luk('podudzie.R', [-0.082, 0.17, -0.1], bed(clip('m-udo-tyl-ruch', t, (s) => prone({ legs: { R: { kolano: 88 - 60 * s, kostka: { grzbiet: -14 } } } }), { props: [MATZ], views: look('Udo i kolano', near(128, 46, 1.55, [-0.06, 0.24, -0.34]), PRONE) }),
      [h('dlon', [-0.092, 0.6, 0.0], [0, 0, 1], [-0.75, 0.85, 0.3], 'R', 'dociska szeroko i trzyma miejsce', { dent: () => 0.012, wide: 0.055 }), h('objecie', [-0.082, 0.14, 0.004], [0, 0, 1], [-0.75, 0.6, -0.3], 'L', 'opuszcza i unosi goleń')]));
  },
  'm-udo-przod-ruch': () => {
    const t = tempo([0.02, 1.4, 'Osoba prostuje kolano. Połóż dłoń na udzie i dociśnij'], [1, 4, 'Trzymaj miejsce, a osoba powoli zgina kolano'], [1, 1, 'Zatrzymajcie się na chwilę'], [0, 2.6, 'Odpuść nacisk, osoba prostuje kolano'], [0, 0.8, 'Chwila przerwy. Po pięciu razach przesuń dłoń wyżej']);
    return { ...clip('m-udo-przod-ruch', t, (s) => sit({ lean: -6, arms: both({ ramie: { zgiecie: -8, bok: 17 }, lokiec: 14, palce: 14 }), legs: { R: { biodro: { zgiecie: 88 }, kolano: 18 + 66 * s }, L: { biodro: { zgiecie: 88 }, kolano: 88 } } }), { props: [CHAIR], views: look('Udo', near(-48, 30, 1.7, [-0.08, 0.5, 0.35]), shot(46, 14, 2.9, [0, 0.68, 0.15])) }), place: 'krzeslo', kleczy: true,
      hands: [h('dlon', [-0.1, 0.585, 0.148], [0, 0, -1], [-0.6, 0.75, 0.55], 'R', 'dociska szeroko i trzyma miejsce', { dent: () => 0.012, wide: 0.055 })] };
  },
  'm-posladek-ruch': () => {
    const t = tempo([0.02, 1.4, 'Kolano zgięte. Oprzyj nasadę na górze pośladka, z boku'], [1, 2.6, 'Dociśnij i powoli odchylaj goleń na zewnątrz'], [-1, 4.2, 'Teraz goleń do środka, w stronę drugiej nogi'], [0, 2.2, 'Wróć na środek'], [0, 0.8, 'Chwila przerwy. Po pięciu razach przesuń dłoń']);
    return luk('podudzie.R', [-0.082, 0.17, -0.1], bed(clip('m-posladek-ruch', t, (s) => prone({ legs: { R: { biodro: { rot: 24 * s }, kolano: 88, kostka: { grzbiet: -10 } } } }), { props: [MATZ], views: look('Pośladek i goleń', near(130, 48, 1.6, [-0.05, 0.24, -0.2]), PRONE) }),
      [h('nasada', [-0.135, 0.9, 0.0], [0.35, 0, 0.94], [-0.75, 0.85, 0.35], 'R', 'dociska przez cały ruch', { dent: () => 0.012, wide: 0.055, recznik: true }), h('objecie', [-0.082, 0.14, 0.004], [0, 0, 1], [-0.8, 0.55, -0.2], 'L', 'odchyla goleń na boki')]));
  },
  'm-noga-wstrzasanie': () => {
    const t = tempo([1, 2, 'Jedna dłoń pod piętą, druga z góry na kostce. Unieś lekko'], [1, 2, 'Odchyl się: lekki, równy odciąg'], [1, 7, 'Potrząsaj drobno na boki. Fala idzie aż do biodra'], [0, 2, 'Zwolnij i odłóż nogę'], [0, 1, 'Odpocznij']);
    return drobno({ koniec: 'stopa.R', bok: [1, 0, 0], obok: [0, -0.06, 0.13], ciag: [0, 0, 1], od: 0.285, do: 0.78, ciagOd: 0.14 }, bed(clip('m-noga-wstrzasanie', t, (s, k) => { const q = k > 0.285 && k < 0.78 ? Math.sin(((k - 0.285) / 0.495) * 14 * 2 * Math.PI) * Math.min(1, (k - 0.285) * 16, (0.78 - k) * 16) : 0; return supine({ legs: { R: { biodro: { zgiecie: 15 * s, bok: 5 * s + 2.4 * q, rot: 5 * q }, kolano: 5 - 2 * q }, L: { biodro: { bok: 4 } } } }); }, { props: [MATZ], views: names(['Dłonie', near(-64, 24, 1.35, [-0.1, 0.22, 0.72])], ['Cała noga', shot(-72, 26, 2.5, [-0.05, 0.22, 0.4])], ['Cała postać', BACK]) }),
      [h('dlon', [-0.08, 0.035, 0.002], [0, 0.25, 1], [-0.25, 0.1, 1], 'R', 'niesie piętę od spodu'), h('objecie', [-0.085, 0.085, 0.1], [0, -0.35, -1], [0.3, 0.6, 1], 'L', 'trzyma kostkę z góry')]));
  },
  'm-noga-kolysanie': () => {
    const t = tempo([1, 1.4, 'Połóż dłonie na udzie i na goleni'], [1, 8, 'Lekko pchnij i pozwól nodze wrócić samej'], [0, 1.4, 'Pozwól, żeby sama się zatrzymała']);
    return drobno({ koniec: 'kolano.R', bok: [1, 0, 0], obok: [0.02, 0.13, 0.02], ciag: [0, 0, 1], od: 0.12, do: 0.9, ciagOd: 0.12 }, bed(clip('m-noga-kolysanie', t, (_, k) => supine({ arms: { R: { ramie: { bok: 32 }, lokiec: 12, palce: 16 } }, legs: { R: { biodro: { bok: 5, rot: -10 + 17 * sway(k, 7) }, kolano: 4 }, L: { biodro: { bok: 4 } } } }), { props: [MATZ], views: look('Cała noga', shot(48, 36, 2.3, [-0.06, 0.15, 0.42]), BACK) }),
      [h('dlon', [-0.1, 0.56, 0.145], [0, 0, -1], [-0.85, 0.25, 0.6], 'L', 'leży nad kolanem i lekko pcha'), h('dlon', [-0.092, 0.3, 0.105], [0.1, 0, -1], [-0.85, -0.25, 0.6], 'R', 'leży na goleni i lekko pcha')]));
  },
  'm-miednica-kolysanie': () => {
    const t = tempo([1, 1.4, 'Jedna dłoń na boku miednicy, druga płasko na plecach'], [1, 9, 'Lekko pchnij miednicę i pozwól jej wrócić samej'], [0, 1.4, 'Coraz mniej, aż ustanie']);
    return bed(clip('m-miednica-kolysanie', t, (_, k) => { const q = sway(k, 9), p = prone({ trunk: { ledzwie: [0, 0, 1.6 * q], klatka: [0, 0, 1.6 * q], glowa: [-6, 0, 24], szyja: [-8, 0, 18] }, legs: { R: { biodro: { rot: 5 * q, bok: 4 } }, L: { biodro: { rot: -5 * q, bok: 4 } } } }), roll = rz(3.2 * q); return { ...p, at: turn(roll, p.at!), q: qm(roll, p.q!) }; }, { props: [MATZ, { kind: 'poduszka', at: [0, SOLE, 0.72], size: [0.42, 0.075, 0.12] }], views: look('Miednica i plecy', near(122, 54, 1.65, [-0.04, 0.16, 0.05]), PRONE) }),
      [h('dlon', [-0.168, 0.865, 0.045], [0.95, 0, 0.3], [-0.9, 0.7, -0.25], 'L', 'lekko pcha i czeka na powrót', { pcha: true, recznik: true }), h('dlon', [-0.055, 1.12, -0.03], [0, 0, 1], [-0.75, 0.9, 0.5], 'R', 'leży obok kręgosłupa')], true);
  },
  'm-reka-wstrzasanie': () => {
    const t = tempo([1, 2, 'Obejmij nadgarstek i dół przedramienia. Unieś rękę w bok'], [1, 1.6, 'Lekki, równy odciąg. Nie nad głowę'], [1, 7, 'Potrząsaj drobno w górę i w dół'], [0, 2, 'Zwolnij i odłóż rękę'], [0, 1, 'Odpocznij']);
    return drobno({ koniec: 'reka.R', bok: [0, 1, 0], obok: [-0.09, 0.02, 0.06], ciag: [-0.7, 0.15, 0.75], od: 0.265, do: 0.78, ciagOd: 0.147 }, bed(clip('m-reka-wstrzasanie', t, (s, k) => { const q = k > 0.265 && k < 0.78 ? Math.sin(((k - 0.265) / 0.515) * 14 * 2 * Math.PI) * Math.min(1, (k - 0.265) * 16, (0.78 - k) * 16) : 0; return supine({ arms: { R: { ramie: { bok: 8 + 32 * s, zgiecie: 14 * s + 2.6 * q, rot: 4 * q }, lokiec: 8 - 4 * q, palce: 18 } } }); }, { props: [MATZ], views: look('Cała ręka', shot(75, 40, 1.8, [-0.36, 0.22, -0.1]), shot(75, 26, 3.4, [0, 0.2, 0])) }),
      [h('objecie', [-0.248, 0.862, 0.122], [0, 0, -1], [-0.2, -0.85, 0.5], 'R', 'trzyma nadgarstek'), h('objecie', [-0.236, 0.985, 0.04], [0, 0, 1], [-0.9, -0.35, -0.3], 'L', 'podpiera przedramię od spodu')]));
  },
  'm-klatka-ruch': () => {
    const t = tempo([0.02, 1.4, 'Łokieć osoby zgięty. Dłoń tuż pod obojczykiem, dociśnij lekko'], [1, 4, 'Trzymaj miejsce i powoli odsuwaj rękę w bok'], [1, 1, 'Zatrzymaj przy pierwszym oporze'], [0, 2.6, 'Odpuść i wróć z ręką'], [0, 0.8, 'Chwila przerwy. Po pięciu razach przesuń dłoń']);
    return luk('ramie.R', [-0.25, 1.0, -0.02], bed(clip('m-klatka-ruch', t, (s) => supine({ arms: { R: { ramie: { bok: 34 + 46 * s, zgiecie: 6 }, lokiec: 84, palce: 24 } } }), { props: [MATZ], views: look('Klatka i ręka', near(34, 58, 1.55, [-0.2, 0.2, -0.42]), BACK) }),
      [h('dlon', [-0.112, 1.262, 0.172], [0.1, 0, -1], [0.1, 0.75, 0.8], 'R', 'trzyma miejsce pod obojczykiem', { dent: () => 0.006, wide: 0.045 }), h('objecie', [-0.24, 1.1, 0.07], [0.95, 0, 0], [-0.8, 0.35, 0.75], 'L', 'odsuwa rękę w bok')]));
  },
  'm-bok-plecow-ruch': () => {
    const t = tempo([0.02, 1.4, 'Nasada dłoni na boku pleców, szerokość dłoni pod pachą'], [1, 4, 'Trzymaj miejsce i powoli prowadź rękę w stronę głowy'], [1, 1, 'Zatrzymaj przy pierwszym oporze'], [0, 2.6, 'Odpuść nacisk i wróć z ręką'], [0, 0.8, 'Chwila przerwy. Po pięciu razach przesuń dłoń']);
    return luk('ramie.R', [-0.25, 1.13, 0.12], bed(along(clip('m-bok-plecow-ruch', t, (s) => onSide({ arms: { R: { ramie: { zgiecie: 62 + 62 * s, bok: 4, rot: 14 }, lokiec: 58, palce: 14 } }, legs: { R: { biodro: { zgiecie: 44, bok: 4 }, kolano: 66 }, L: { biodro: { zgiecie: 34 }, kolano: 60 } } }), { props: [MATX, PILLOW_SIDE], views: look('Bok pleców', near(125, 44, 1.6, [0.42, 0.36, 0]), shot(160, 22, 3.3, [0, 0.3, 0])) })),
      [h('dlon', [-0.15, 1.13, 0.015], [0.85, 0, 0.5], turn(ry(90), [-0.35, 0.75, -0.8]), 'L', 'trzyma miejsce na mięśniu', { dent: () => 0.008, wide: 0.05 }), h('objecie', [-0.232, 1.09, 0.07], [0.95, 0, 0], turn(ry(90), [0.35, 0.9, -0.5]), 'R', 'prowadzi rękę w stronę głowy')]));
  },
  'm-przedramie-ruch': () => {
    const t = tempo([0.02, 1.4, 'Kciuk na środku przedramienia, od strony dłoni. Dociśnij lekko'], [1, 3.6, 'Trzymaj miejsce i powoli odginaj dłoń do tyłu'], [1, 1, 'Zatrzymaj przy pierwszym oporze'], [0, 2.4, 'Odpuść nacisk i dłoń'], [0, 0.8, 'Chwila przerwy. Po pięciu razach przesuń kciuk w stronę łokcia']);
    return bed(clip('m-przedramie-ruch', t, (s) => supine({ arms: { R: { ramie: { bok: 24, zgiecie: 4 }, lokiec: 14, dlon: { zgiecie: 22 - 62 * s }, palce: 26 - 18 * s } } }), { props: [MATZ], views: look('Przedramię', near(-24, 55, 1.2, [-0.38, 0.16, -0.14]), BACK) }),
      [h('kciuk', [-0.24, 0.95, 0.118], [0, 0, -1], [-0.7, 0.9, -0.3], 'L', 'trzyma miejsce na mięśniu', { dent: () => 0.007, wide: 0.03 }), h('dlon', [-0.274, 0.75, 0.16], [0, 0, -1], [-1, 0.3, 0.25], 'R', 'odgina dłoń do tyłu')]);
  },
};
const made = new Map<string, Motion>();
export const RUB_CLIPS = Object.keys(MAKE);
export const rubClip = (id: string): Motion | null => { if (!MAKE[id]) return null; let m = made.get(id); if (!m) made.set(id, (m = MAKE[id]!())); return m; };
