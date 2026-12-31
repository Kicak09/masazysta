import { ZONES, type StrokeId, type ZoneId } from './typy';

/**
 * Jak pracują dłonie. Czysta matematyka bez sceny: gdzie na płacie ciała jest każda dłoń w danej chwili,
 * jak mocno naciska, kiedy odrywa się od skóry i skąd wychodzi przedramię.
 * Dłoń 0 pracuje bliżej początku drogi, dłoń 1 bliżej serca. Która z nich jest prawa, wynika z tego, gdzie stoi masażysta.
 */
export type Shape = 'dlon' | 'nasada' | 'objecie' | 'zbiera' | 'lyzka' | 'piesc' | 'kciuk' | 'opuszki' | 'przedramie';
export interface Hold {
  /** Wzdłuż drogi (0 początek, 1 koniec) i w bok od jej środka w metrach po skórze: plus to strona masażysty. */
  u: number; v: number;
  /** Metry nad skórą, nacisk −1…1 (minus: mięsień uniesiony) i o ile metrów skóra jedzie z dłonią: wzdłuż i w bok. */
  lift: number; press: number; drag?: [number, number];
  /** Skąd wychodzi przedramię: wzdłuż drogi, w stronę masażysty, w górę od skóry. */
  from: [number, number, number];
}
export interface Size { len: number; round: number; srodek: boolean; waski: boolean; /** Na końcu jest czerwony znak: opuszki kończą przed nim. */ granica?: boolean; /** Przedramię leży wzdłuż drogi, więc palce wyprzedzają środek dłoni. */ wzdluz?: boolean }
export interface Cue { from: number; t: string; mocno: number }
export interface Stroke {
  id: StrokeId; shape: Shape; two: boolean; dur(z: Size): number;
  /** W ilu chwilach pętli policzyć ułożenie dłoni; między nimi przechodzi płynnie. */
  nodes: number; at(k: number, z: Size): Hold[];
  cues: Cue[]; say: [string, string?];
  /** Jak pokazać kierunek: droga po skórze, w poprzek, kółko, w głąb, do góry, na boki. */
  sign: 'droga' | 'poprzek' | 'kolko' | 'nacisk' | 'unies' | 'boki' | 'brak';
  /** Odchylenie nadgarstka w stopniach w stronę małego palca. */
  dev?: number;
  /** Dłoń leży na drugiej dłoni. */
  onTop?: true;
}
const { PI, sin, cos, min, max, floor } = Math;
export const ease = (k: number): number => { const t = min(1, max(0, k)); return t * t * (3 - 2 * t); };
const span = (k: number, a: number, b: number) => ease((k - a) / (b - a)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Wzgórek: narasta od `a` do `b`, trwa, opada od `c` do `d`. */
const hill = (k: number, a: number, b: number, c: number, d: number) => span(k, a, b) * (1 - span(k, c, d));
const frac = (x: number) => x - floor(x);
/** Dłonie obok siebie w poprzek kończyny: tyle metrów między ich środkami, żeby się nie stykały. */
const apart = (z: Size) => (z.waski && z.len < 0.14 ? (z.round > 0.06 ? 0.129 : 0.122) : 0.14);
/** Na udzie długi ruch kończy się wcześniej: palce wyprzedzają środek dłoni o jej połowę. */
const top = (z: Size, back = 0.04) => (z.srodek || z.waski ? 1 : 1 - back / z.len);
/** Tam i z powrotem po płacie, tak żeby para dłoni zmieściła się w całości. */
const march = (k: number, z: Size) => { const room = max(0, z.len - apart(z)) / z.len, t = k < 0.5 ? k * 2 : 2 - k * 2; return 0.5 - room / 2 + room * ease(t) - (z.granica && z.waski ? 0.008 / z.len : 0); };
const pair = (u: number, z: Size) => [u - apart(z) / 2 / z.len, u + apart(z) / 2 / z.len] as const;
/** Środek pary dłoni, która stoi w miejscu: przy czerwonym znaku trochę bliżej początku. */
const rest = (z: Size) => (z.granica && z.waski ? 0.5 - 0.014 / z.len : 0.5);
/** Odległość dłoni od środka drogi, gdy jadą obok siebie palcami w tę samą stronę. */
const beside = (z: Size) => (z.srodek ? 0.062 : min(0.05, z.round * 0.72));

export const STROKES: Record<StrokeId, Stroke> = {
  glaskanie: {
    id: 'glaskanie', shape: 'dlon', two: true, dev: 12, nodes: 14, dur: (z) => 4.5 + z.len / 0.055, sign: 'droga', say: ['jedzie w górę razem z drugą', 'jedzie w górę razem z drugą'],
    cues: [{ from: 0, t: 'Obie dłonie jadą w górę: powoli i z naciskiem', mocno: 4 }, { from: 0.58, t: 'Rozsuń dłonie na boki i odpuść nacisk', mocno: 1 }, { from: 0.68, t: 'Wróć lekko po bokach, nie odrywaj dłoni', mocno: 1 }],
    at: (k, z) => { if (z.waski) { const b = span(k, 0.7, 0.96), p = 0.12 + 0.88 * hill(k, 0, 0.08, 0.42, 0.55); return [{ u: mix(span(k, 0.02, 0.6) * (z.granica ? 1 - 0.034 / z.len : 1), 0, b), v: z.round < 0.035 ? -0.006 : 0.008, lift: 0, press: p, drag: [0.006 * p * (k < 0.6 ? 1 : -0.3), 0], from: [-0.28, 0.7, 0.85] }]; } const up = span(k, 0.02, 0.6), back = span(k, 0.68, 0.96), u = mix(up * top(z, 0.074), 0, back), out = hill(k, 0.57, 0.69, 0.92, 1), w = beside(z), v = w + out * (z.srodek ? 0.03 : max(0, min(z.round * 0.62, z.round * 1.1 - w))); const press = 0.12 + 0.88 * hill(k, 0, 0.08, 0.54, 0.62); return [1, -1].map((s) => ({ u: u - (s * (z.len < 0.18 ? 0.03 : 0.018)) / z.len, v: (v + (z.len < 0.18 && !z.srodek ? 0.006 : 0)) * s, lift: 0, press, drag: [0.006 * press * (k < 0.6 ? 1 : -0.3), 0], from: [-0.85, s < 0 && !z.srodek ? -0.5 : 0.2 * s, 0.62] })); },
  },
  'na-zmiane': {
    id: 'na-zmiane', shape: 'dlon', two: true, nodes: 16, dur: (z) => 2 * (1.6 + z.len / 0.07), sign: 'droga', say: ['jedzie w górę, gdy druga wraca', 'jedzie w górę, gdy druga wraca'],
    cues: [{ from: 0, t: 'Jedna dłoń jedzie w górę, druga wraca w powietrzu', mocno: 3 }, { from: 0.5, t: 'Zmiana: teraz jedzie druga dłoń', mocno: 3 }],
    at: (k, z) => [0, 0.5].map((o, i) => { const q = frac(k + o), s = i ? -1 : 1, up = span(q, 0.02, 0.52), back = span(q, 0.58, 0.96), air = hill(q, 0.52, 0.62, 0.9, 1); if (z.waski) return { u: mix(up, 0, back) + (i ? 0.3 : -0.3) * 0.02 / z.len, v: 0.008 + 0.05 * air, lift: 0.085 * air, press: hill(q, 0, 0.09, 0.44, 0.54), drag: [0.006 * hill(q, 0.02, 0.1, 0.44, 0.54), 0], from: [i ? 0.25 : -0.25, 0.7, 0.85] }; return { u: mix(up * top(z, 0.065), 0, back), v: s * ((!z.srodek && z.len < 0.2 ? 0.024 : 0.012) + air * (z.srodek ? 0.085 : z.round * 0.7)), lift: 0.06 * air, press: hill(q, 0, 0.09, 0.44, 0.54), drag: [0.006 * hill(q, 0.02, 0.1, 0.44, 0.54), 0], from: z.srodek ? [-0.6, 0.2 * s, 0.85] : [-0.8, 0.34 * s, 0.55] }; }),
  },
  wyzymanie: {
    id: 'wyzymanie', shape: 'objecie', two: true, dev: 20, nodes: 20, dur: () => 16, sign: 'poprzek', say: ['pcha od siebie, potem ciągnie do siebie', 'robi odwrotnie niż druga'],
    cues: [{ from: 0, t: 'Jedna dłoń od siebie, druga do siebie, jak przy wyżymaniu ręcznika', mocno: 4 }, { from: 0.5, t: 'Tak samo wracaj w dół, cały czas na skórze', mocno: 4 }],
    at: (k, z) => { const c = pair(march(k, z), z), w = 2 * PI * k * 5; return [0, 1].map((i) => { const s = i ? -1 : 1, r = min(0.02, z.round * 0.4); return { u: c[i]!, v: s * r * sin(w) + 0.008, lift: 0, press: 0.55 + 0.35 * Math.abs(cos(w)), drag: [0, s * 0.011 * cos(w)], from: [i ? 0.16 : -0.16, 0.7, 0.85] }; }); },
  },
  ugniatanie: {
    id: 'ugniatanie', shape: 'zbiera', two: true, dev: 20, nodes: 24, dur: () => 19, sign: 'unies', say: ['zbiera mięsień i unosi, gdy druga puszcza', 'zbiera mięsień i unosi, gdy druga puszcza'],
    cues: [{ from: 0, t: 'Jedna dłoń zbiera mięsień i unosi go od kości, druga puszcza', mocno: 4 }, { from: 0.5, t: 'Tak samo wracaj w dół. Rytm jak spokojny spacer', mocno: 4 }],
    at: (k, z) => { const solo = z.len < 0.1 || z.round < 0.035, c = solo ? [mix(0.3, z.round < 0.035 ? 0.62 : 0.85, ease(k < 0.5 ? k * 2 : 2 - k * 2))] : pair(march(k, z), z), w = 2 * PI * k * 6; return (solo ? [0] : [0, 1]).map((i) => { const p = sin(w + (i ? PI : 0)), grab = max(0, p), off = max(0, -p); return { u: c[i]!, v: (z.round < 0.035 ? -0.004 : 0.012) - 0.02 * grab + 0.012 * off, lift: 0.012 * off * off + (z.round < 0.035 ? 0.004 : 0), press: 0.25 - 1.15 * grab, drag: [0, -0.008 * grab], from: [i ? 0.3 : -0.3, 0.7, 0.85] }; }); },
  },
  ucisk: {
    id: 'ucisk', shape: 'dlon', two: true, onTop: true, nodes: 16, dur: () => 18, sign: 'nacisk', say: ['leży na mięśniu', 'leży na pierwszej i dociska'],
    cues: [{ from: 0, t: 'Pochyl się: dociskaj ciężarem ciała, nie siłą rąk', mocno: 5 }, { from: 0.14, t: 'Odpuść powoli i przesuń się o pół dłoni', mocno: 1 }, { from: 0.25, t: 'Następne miejsce: dociśnij', mocno: 5 }, { from: 0.39, t: 'Odpuść i przesuń się', mocno: 1 }, { from: 0.5, t: 'Następne miejsce: dociśnij', mocno: 5 }, { from: 0.64, t: 'Odpuść i przesuń się', mocno: 1 }, { from: 0.75, t: 'Następne miejsce: dociśnij', mocno: 5 }, { from: 0.89, t: 'Odpuść i wróć na początek', mocno: 1 }],
    at: (k) => { const q = frac(k * 4), n = floor(k * 4) % 4, go = span(q, 0.72, 1), stops = [0.12, 0.38, 0.64, 0.9], u = mix(stops[n]!, stops[(n + 1) % 4]!, go), press = 0.08 + 0.92 * hill(q, 0.02, 0.32, 0.52, 0.72); return [{ u, v: 0, lift: 0.004 * hill(q, 0.72, 0.8, 0.92, 1), press, from: [-0.25, 0.62, 0.78] }, { u, v: 0, lift: 0, press, from: [0.3, 0.62, 0.78] }]; },
  },
  rozsuwanie: {
    id: 'rozsuwanie', shape: 'nasada', two: true, nodes: 14, dur: () => 9, sign: 'boki', say: ['zjeżdża w bok od środka', 'zjeżdża w bok od środka'],
    cues: [{ from: 0, t: 'Połóż nasady dłoni obok siebie na środku mięśnia i dociśnij', mocno: 4 }, { from: 0.16, t: 'Rozsuwaj mięsień na boki, powoli', mocno: 5 }, { from: 0.62, t: 'Odpuść i wróć na środek, trochę wyżej', mocno: 1 }],
    at: (k, z) => { const out = span(k, 0.14, 0.6) * (1 - span(k, 0.7, 0.96)), air = hill(k, 0.62, 0.72, 0.88, 0.98), w = beside(z); return [1, -1].map((s) => ({ u: z.srodek ? 0.5 : 0.34 + s * 0.045 / z.len, v: s * ((z.srodek ? 0.072 : w * 0.96) + out * (z.srodek ? 0.024 : z.round * 0.42)), lift: 0.02 * air, press: hill(k, 0, 0.14, 0.56, 0.66), drag: [0, s * 0.01 * hill(k, 0.14, 0.24, 0.5, 0.62)], from: z.srodek ? [-0.5, 0.1 * s, 0.95] : [-0.75, s > 0 ? 0.3 : 0.05, 0.75] })); },
  },
  przedramie: {
    id: 'przedramie', shape: 'przedramie', two: false, nodes: 9, dur: (z) => 6 + z.len / 0.025, sign: 'droga', say: ['leży płasko i sunie bardzo wolno'],
    cues: [{ from: 0, t: 'Oprzyj miękką część przedramienia, nie łokieć', mocno: 3 }, { from: 0.1, t: 'Sunie bardzo wolno, ciężarem ciała', mocno: 5 }, { from: 0.8, t: 'Unieś i wróć na początek', mocno: 0 }],
    at: (k, z) => { const back = span(k, 0.84, 0.98); return [{ u: mix(span(k, 0.08, 0.8) * top(z, 0.11), 0, back), v: 0.004, lift: 0.05 * hill(k, 0.8, 0.86, 0.94, 1), press: hill(k, 0, 0.1, 0.74, 0.82), drag: [0.006 * hill(k, 0.06, 0.14, 0.74, 0.82), 0], from: [0.85, 0.62, 0.14] }]; },
  },
  piesc: {
    id: 'piesc', shape: 'piesc', two: false, nodes: 9, dur: (z) => 5 + z.len / 0.03, sign: 'droga', say: ['luźna pięść sunie wolno'],
    cues: [{ from: 0, t: 'Oprzyj płaską część luźnej pięści, nadgarstek prosto', mocno: 3 }, { from: 0.1, t: 'Sunie wolno w górę, ciężarem ciała', mocno: 5 }, { from: 0.8, t: 'Unieś i wróć na początek', mocno: 0 }],
    at: (k, z) => { const back = span(k, 0.84, 0.98); return [{ u: mix(span(k, 0.08, 0.8) * top(z), 0, back), v: 0, lift: 0.045 * hill(k, 0.8, 0.86, 0.94, 1), press: hill(k, 0, 0.1, 0.74, 0.82), drag: [0.006 * hill(k, 0.06, 0.14, 0.74, 0.82), 0], from: [-0.45, 0.35, 0.8] }]; },
  },
  kciuki: {
    id: 'kciuki', shape: 'kciuk', two: true, nodes: 18, dur: () => 15, sign: 'droga', say: ['kciuk robi krótki ruch w górę', 'kciuk robi krótki ruch na zmianę'],
    cues: [{ from: 0, t: 'Kciuki na zmianę: krótki, wolny ruch w górę', mocno: 4 }, { from: 0.5, t: 'Pasek po pasku aż do końca mięśnia', mocno: 4 }],
    at: (k, z) => { const n = 5; return (z.waski ? [0] : [0, 1]).map((i) => { const x = k * n + (i ? 0.5 : 0), q = frac(x), st = floor(x) % n, base = 0.12 + (0.76 * st) / (n - 1) + (z.waski ? 0 : i ? 0.034 : -0.034) / z.len, step = 0.045 / z.len, go = span(q, 0.05, 0.5), s = i ? -1 : 1; const next = 0.12 + (0.76 * ((st + 1) % n)) / (n - 1) + (z.waski ? 0 : i ? 0.034 : -0.034) / z.len; return { u: mix(base + step * (go - 0.5), next - step / 2, span(q, 0.6, 0.98)), v: z.waski ? 0 : s * 0.008, lift: 0.014 * hill(q, 0.5, 0.62, 0.86, 1), press: hill(q, 0, 0.1, 0.42, 0.55), drag: [0.004 * hill(q, 0.05, 0.15, 0.42, 0.55), 0], from: i ? [0.45, 0.6, 0.7] : [-0.65, 0.45, 0.7] }; }); },
  },
  oklepywanie: {
    id: 'oklepywanie', shape: 'lyzka', two: true, nodes: 20, dur: () => 12, sign: 'nacisk', say: ['klepie miseczką, sprężyście', 'klepie na zmianę z pierwszą'],
    cues: [{ from: 0, t: 'Dłonie jak miseczki, na zmianę. Lekko i sprężyście, z nadgarstka', mocno: 2 }, { from: 0.5, t: 'Tu widać zwolniony ruch. Naprawdę klep około 3 razy na sekundę', mocno: 2 }],
    at: (k, z) => { const c = pair(march(k, z), z), w = 2 * PI * k * 10; return [0, 1].map((i) => { const p = sin(w + (i ? PI : 0)); return { u: c[i]!, v: 0, lift: 0.055 * max(0, p) ** 0.8, press: 0.35 * max(0, -p), from: [i ? 0.3 : -0.3, 0.68, 0.92] }; }); },
  },
  wstrzasanie: {
    id: 'wstrzasanie', shape: 'objecie', two: true, nodes: 14, dur: () => 10, sign: 'poprzek', say: ['kołysze mięsień na boki', 'kołysze mięsień razem z drugą'],
    cues: [{ from: 0, t: 'Obejmij luźno i kołysz mięsień na boki, bez wciskania', mocno: 2 }, { from: 0.5, t: 'Mięsień ma falować jak galaretka. Jeśli się napina, zwolnij', mocno: 2 }],
    at: (k, z) => { const c = pair(rest(z), z), w = 2 * PI * k * 12, s = sin(w); return [0, 1].map((i) => ({ u: c[i]!, v: 0.009 * s, lift: 0, press: 0.2, drag: [0, 0.011 * s], from: [i ? 0.3 : -0.3, 0.7, 0.85] })); },
  },
  kolka: {
    id: 'kolka', shape: 'dlon', two: false, nodes: 16, dur: () => 14, sign: 'kolko', say: ['robi wolne koła razem ze skórą'],
    cues: [{ from: 0, t: 'Dociśnij i rób wolne koła. Skóra jedzie razem z dłonią', mocno: 4 }, { from: 0.5, t: 'Co dwa koła przesuń się kawałek dalej', mocno: 4 }],
    at: (k, z) => { const w = 2 * PI * k * 6, r = 0.02, u = (z.wzdluz ? 0 : 0.25) + (z.wzdluz ? 0.36 : 0.5) * ease(k < 0.5 ? k * 2 : 2 - 2 * k); return [{ u: u + (r / z.len) * cos(w), v: r * sin(w), lift: 0, press: 0.75 + 0.2 * sin(w), drag: [-0.007 * sin(w), 0.007 * cos(w)], from: [-0.35, 0.68, 0.62] }]; },
  },
  trzymanie: {
    id: 'trzymanie', shape: 'dlon', two: true, nodes: 4, dur: () => 10, sign: 'brak', say: ['leży spokojnie i oddycha razem z osobą', 'leży spokojnie'],
    cues: [{ from: 0, t: 'Połóż ciepłe dłonie i nic nie rób. Wdech', mocno: 1 }, { from: 0.45, t: 'Długi wydech: mięsień opada pod dłońmi', mocno: 1 }],
    at: (k, z) => { const c = pair(rest(z), z); if (z.srodek) return [1, -1].map((s) => ({ u: 0.5 + s * 0.02 / z.len, v: s * 0.072, lift: 0, press: 0.22 + 0.14 * cos(2 * PI * k), from: [-0.5, 0.1 * s, 0.95] as const })); /* po obu stronach kręgosłupa, nigdy na nim */ return [0, 1].map((i) => ({ u: c[i]!, v: 0, lift: 0, press: 0.22 + 0.14 * cos(2 * PI * k), from: [i ? 0.3 : -0.3, 0.7, 0.85] })); },
  },
};

/** Czy ten ruch robi w tym miejscu tylko jedna dłoń. Droga krótsza niż 10 cm albo cienka ręka: ugniatanie też jedną. */
export const oneHand = (zone: ZoneId, stroke: StrokeId): boolean => { const z = ZONES[zone], len = Math.hypot(z.b[0] - z.a[0], z.b[1] - z.a[1], z.b[2] - z.a[2]) / 1000; return !STROKES[stroke].two || ((stroke === 'glaskanie' || stroke === 'kciuki') && !!z.waski) || (stroke === 'ugniatanie' && (len < 0.1 || z.rdzen < 35)); };
