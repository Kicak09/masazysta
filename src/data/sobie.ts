import type { Muscle } from '../types';

/** Czas, granica bólu i podpowiedzi do pracy na sobie, wzięte z opisu danego mięśnia. */
export interface SelfPlan { sec: number; reps: number; max: number; hint: string[] }
const GENTLE = new Set(['longissimus', 'iliocostalis', 'multifidus', 'quadratus-lumborum', 'iliacus', 'diaphragma', 'rectus-abdominis', 'pectoralis-minor', 'serratus-anterior', 'pronator-teres', 'occipitalis', 'frontalis', 'temporalis']);
/** Zamiast ucisku jest tu tylko spokojny ruch. */
export const INSTEAD = (m: Muscle): boolean => /^Nie (uciskaj|ugniataj|rób)/.test(m.self);
const time = (t: string): [number, number] => {
  if (/2–3 minuty/.test(t)) return [150, 1]; if (/1–2 minuty/.test(t)) return [90, 1]; if (/od 30 s do 2 minut/.test(t)) return [60, 2]; if (/60 do 90 s/.test(t)) return [75, 2]; if (/(do|najwyżej) 30 s/.test(t) && !/30 do/.test(t)) return [30, 1];
  if (/30 do 60 s/.test(t)) return [45, 2]; if (/20–30 s/.test(t)) return [25, 2]; if (/przez 60 s/.test(t)) return [60, 1]; if (/kilkanaście sekund/.test(t)) return [15, 2]; if (/lekko 30 s/.test(t)) return [30, 2]; if (/5–6 łagodnych/.test(t)) return [30, 2]; if (/5 razy|trzy spokojne oddechy/.test(t)) return [30, 1]; return [45, 2];
};
export function selfPlan(m: Muscle): SelfPlan {
  const t = m.self, [sec, reps] = time(t), max = GENTLE.has(m.id) ? 3 : 4;
  if (INSTEAD(m)) return { sec, reps, max: 0, hint: ['Ruszaj się powoli, w wygodnym zakresie.', 'Oddychaj spokojnie. Tu nic nie ma boleć.', 'Zawroty, prąd albo mrowienie? Przerwij.'] };
  if (/zwiniętym ręcznikiem tuż pod czaszką/.test(t)) return { sec, reps, max: 3, hint: ['Leż i oddychaj. Ręcznik pracuje sam.', 'Broda lekko do szyi, szczęka luźna, nie kręć głową.', 'Zawroty, mdłości albo mocniejszy ból głowy? Wyjmij ręcznik.', 'Głowa robi się ciężka, a kark mięknie? O to chodzi.'] };
  const stop = 'Mrowienie, prąd albo drętwienie? Od razu puść.', done = 'Miejsce mięknie i mniej boli? Wystarczy, przejdź dwa palce dalej.';
  if (/zadzieraj palce stopy/.test(t)) return { sec, reps, max, hint: ['Łydka leży na wałku. Powoli zadzieraj palce stopy i puszczaj.', `Najwyżej ${max} na 10. Boli mocniej? Podeprzyj się i odciąż nogę.`, stop, done] };
  if (/na wałku/.test(t) && !/opuszkami|Mocniej/.test(t)) return { sec, reps, max, hint: ['Tocz się powoli: trzy sekundy w jedną stronę.', `Najwyżej ${max} na 10. Boli mocniej? Podeprzyj się i odciąż nogę.`, 'Tkliwe miejsce? Zostań na nim i oddychaj.', done] };
  if (/ścian/.test(t)) return { sec, reps, max, hint: ['Oprzyj się lekko. Nacisk ustawiasz odległością stóp od ściany.', `Najwyżej ${max} na 10. Boli mocniej? Stań pewniej na nogach i mniej się opieraj.`, stop, done] };
  if (/piłk|ręcznik/.test(t) && !/Bez piłki|Bez twardych|piłki nie|Na tył/.test(t)) return { sec, reps, max, hint: ['Dociśnij lekko, nie całym ciężarem.', `Najwyżej ${max} na 10. Boli mocniej? Zmniejsz nacisk o połowę.`, stop, done] };
  if (/Oddychaj, nie dociskaj/.test(t)) return { sec: 45, reps: 1, max: 3, hint: ['Opuszki leżą za brzegiem miednicy. Nie dociskaj.', 'Oddychaj do brzucha, opuszki opadają same na wydechu.', 'Czujesz pulsowanie albo prąd w udzie? Zabierz dłoń.'] };
  return { sec, reps, max, hint: ['Dociskaj na wydechu, powoli.', `Najwyżej ${max} na 10. Boli mocniej? Zmniejsz nacisk o połowę.`, stop, done] };
}
/** „Poproś o ruch: mięsień twardnieje” powiedziane do kogoś, kto szuka na sobie. */
export function selfCheck(m: Muscle): string {
  const s = m.check; if (INSTEAD(m)) return ''; if (!/poproś o /i.test(s) || /Twoj|Twój|Twoic|Ciebie|osob|palpac/.test(s)) return 'Zrób ten sam ruch co model. Mięsień pod palcami twardnieje, a gdy odpuścisz, mięknie.';
  const t = s.replace(/(^|: |, |\. | i | )poproś o /i, (_, p: string) => `${p ? '. ' : ''}Twój ruch: `).replace(', potem o rozluźnienie', ', potem rozluźnienie').replace('Albo o przyciągnięcie', 'Albo przyciągnięcie'); const i = t.indexOf('Twój ruch: ') + 11, j = t.indexOf(': ', i); const u = j > 0 ? `${t.slice(0, j)}. ${t.charAt(j + 2).toUpperCase()}${t.slice(j + 3)}` : t; return u.replace(/przeciw (lekkiemu )?oporowi/g, 'z oporem drugiej ręki');
}
/** Po czym poznasz ulgę, gdy pracujesz na sobie: bez dłoni drugiej osoby i bez „zapytaj o liczbę”. */
export function selfDone(m: Muscle): string[] {
  if (INSTEAD(m)) return ['Ten ruch idzie swobodniej albo trochę dalej.', 'Boli mniej niż przed chwilą.'];
  if (m.id === 'suboccipitales' || m.id === 'semispinalis-capitis') return ['Pod czaszką boli mniej niż na początku.', 'Broda łatwiej idzie do klatki.', 'Głowa robi się ciężka i sama osiada na ręczniku.'];
  const own = m.done.filter((x) => !/kciuk|przedrami|dło[nń]|pięś|palec|palc|opuszk|chwy|stole|stołu|osob|zapytaj|ból/i.test(x)); return ['To samo miejsce boli mniej, choć naciskasz tak samo.', ...(own.length ? own : ['Miejsce robi się mniej twarde.'])];
}
/** Droga palców powiedziana do kogoś, kto szuka na sobie. */
export const selfFind = (t: string): string => t.replace('Osoba odchyla głowę:', 'Odchyl głowę:').replace(/Poproś osobę, by sama wskazała (kość łonową po tej stronie)\. Potem niech lekko ściśnie kolana:/, 'Znajdź $1. Lekko ściśnij kolana:').replace('Poproś, by osoba oparła piętę o drugą goleń i lekko uniosła udo.', 'Oprzyj piętę o drugą goleń i lekko unieś udo.').replace('palce osoby:', 'palce stopy:').replace('Chwyć go między kciuk z tyłu a palce z przodu:', 'Chwyć go palcami drugiej ręki:');
