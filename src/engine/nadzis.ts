import { EXERCISE } from '../data/exercises';
import { dawn, pauseOf, LADDERS, sayRung } from '../data/powrot';
import type { AppState } from '../state';
import { HURT, type Run } from './buty';
import { advise, amount, history, usual } from './trening';

const H = 3600e3, DAY = 24 * H;
/** Bieg, który czeka na pytanie „jak jest rano?”. */
export const morningRun = (runs: Run[], now = Date.now()): Run | null => runs.find((r) => r.am === undefined && now - Date.parse(r.at) > 8 * H && now - Date.parse(r.at) < 48 * H) ?? null;
export interface Today { run: string; note?: string | undefined; href: string; go: string; ex?: { id: string; name: string; say: string } | undefined }
const n = (x: number) => String(x).replace('.', ',');
/** Jedno zdanie na dziś: ile biec, w których butach i jedno ćwiczenie. Tylko dla kogoś, kto wraca po bólu albo zapisał bolesny bieg w ostatnich dwóch tygodniach. */
export function today(s: Pick<AppState, 'back' | 'runs' | 'shoes' | 'done'>, now = Date.now()): Today | null {
  const u = usual(s.runs, s.shoes), shoe = u.shoe ? ` Buty: ${u.shoe}, w nich bolało najrzadziej.` : '', b = s.back;
  const due = [...new Set(s.done.filter((d) => now - Date.parse(d.at) < 14 * DAY).map((d) => d.ex))].map((id) => history(s.done, id)[0]!).filter((d) => now - Date.parse(d.at) > 40 * H).sort((x, y) => Date.parse(x.at) - Date.parse(y.at))[0]; const e = due ? EXERCISE[due.ex] : undefined, tip = e ? advise(e, s.done) : null; const ex = e && due ? { id: e.id, name: e.name, say: `${tip?.title ?? 'Dziś tyle samo'}. Ostatnio ${amount(e, due)}.` } : undefined;
  if (b && b.picked && !b.hold && b.step < LADDERS.bieganie.rungs.length) {
    const r = LADDERS.bieganie.rungs[b.step]!, href = '/powrot/bieganie';
    if (b.wait) return dawn(b, now) ? { run: 'Najpierw oceń ostatni trening.', note: 'Od tego zależy, czy dziś iść dalej, czy krok w tył.', href, go: 'Oceń trening', ex } : { run: 'Bieg na dziś zrobiony.', note: 'Rano zapytam, jak jest.', href, go: 'Otwórz plan', ex };
    const off = pauseOf(b, now); if (off) return { run: 'Dziś bez biegania.', note: off.kind === 'tydzien' ? 'Pierwszy stopień jeszcze za trudny. Do końca przerwy tylko marsz i ćwiczenia.' : 'Pierwszy stopień zabolał drugi raz. Pokaż to fizjoterapeucie, zanim spróbujesz znowu.', href, go: 'Otwórz plan', ex };
    if (b.last && now - Date.parse(b.last) < 20 * H) return { run: 'Dziś bez biegania.', note: 'Plan idzie co drugi dzień. Rower i pływanie bez bólu są w porządku.', href, go: 'Otwórz plan', ex };
    return { run: `${sayRung('bieganie', r)}.`, note: `Bardzo spokojnie, tak żeby dało się rozmawiać.${shoe}`, href, go: 'Prowadź mnie', ex };
  }
  const l = s.runs[0]; if (!l || !s.runs.some((r) => r.pain >= HURT && now - Date.parse(r.at) < 14 * DAY)) return null; const gone = now - Date.parse(l.at), href = '/bieganie/buty';
  if (gone < 0 || gone > 14 * DAY) return null;
  if (l.pain > 5) return { run: 'Dziś bez biegania.', note: `Ostatnio bolało ${l.pain}/10. Najpierw sprawdź, co to jest.`, href: '/boli', go: 'Sprawdź, co boli', ex };
  if (gone < 14 * H) return { run: 'Bieg na dziś zrobiony.', note: 'Jutro rano zapytam, jak jest.', href, go: 'Moje biegi', ex };
  if ((l.am ?? 0) > 2 || l.pain >= 4) return { run: 'Dziś przerwa od biegania.', note: `${(l.am ?? 0) > 2 ? `Rano było ${l.am}/10.` : `Ostatnio bolało ${l.pain}/10.`} Zrób ćwiczenie, a biegnij, gdy zwykłe chodzenie i schody są bez bólu.`, href, go: 'Moje biegi', ex };
  const base = u.km ?? l.km, km = Math.max(1, Math.floor((l.pain >= HURT ? base * 0.7 : base) * 2) / 2); return { run: `Do ${n(km)} km, spokojnie.`, note: `${l.pain >= HURT ? 'To około 70% Twojego zwykłego dystansu, bo ostatnio bolało.' : 'Tyle, ile zwykle. Ostatnio nie bolało.'}${shoe}`, href, go: 'Zapisz bieg', ex };
}
