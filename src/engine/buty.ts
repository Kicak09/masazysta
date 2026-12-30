/** Jeden zapisany bieg: w czym, ile i czy bolało (najwyższy ból w trakcie albo do następnego ranka). */
export interface Run { id: string; at: string; shoe: string; km: number; kind: 'spokojny' | 'szybki' | 'dlugi' | 'teren'; pain: number; places: string[] }
export interface MyShoe { id: string; name: string; model: string | null }
export interface ShoeSum { shoe: string; runs: number; km: number; hurt: number; mean: number }
/** Ból od 2/10 liczy się jako „bolało”: poniżej tego oceny skaczą same z siebie. */
export const HURT = 2;
export function sum(runs: Run[], shoe: string): ShoeSum { const r = runs.filter((x) => x.shoe === shoe); return { shoe, runs: r.length, km: Math.round(r.reduce((n, x) => n + x.km, 0) * 10) / 10, hurt: r.filter((x) => x.pain >= HURT).length, mean: r.length ? Math.round((r.reduce((n, x) => n + x.pain, 0) / r.length) * 10) / 10 : 0 }; }
const lf = (n: number) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
/** Dokładny test Fishera, dwustronny: jak często sam przypadek dałby co najmniej taką różnicę. */
export function chance(a: number, n: number, b: number, m: number): number {
  const p = (x: number) => Math.exp(lf(n) + lf(m) + lf(a + b) + lf(n + m - a - b) - lf(x) - lf(n - x) - lf(a + b - x) - lf(m - a - b + x) - lf(n + m)); const p0 = p(a); let s = 0; for (let x = Math.max(0, a + b - m); x <= Math.min(n, a + b); x++) { const q = p(x); if (q <= p0 * 1.0000001) s += q; } return Math.min(1, s);
}
export const NEED = 5;
export function compare(runs: Run[], x: MyShoe, y: MyShoe): { sure: 'malo' | 'nie' | 'tak'; title: string; text: string } {
  const a = sum(runs, x.id), b = sum(runs, y.id); const lack = [[a, x], [b, y]].filter(([s]) => (s as ShoeSum).runs < NEED) as [ShoeSum, MyShoe][];
  if (lack.length) return { sure: 'malo', title: 'Za mało biegów, żeby coś powiedzieć', text: `Zapisz jeszcze: ${lack.map(([s, m]) => `${m.name}: ${NEED - s.runs}`).join(', ')}. Biegaj na zmianę, tą samą trasą i w tym samym tempie.` };
  const p = chance(a.hurt, a.runs, b.hurt, b.runs), ra = a.hurt / a.runs, rb = b.hurt / b.runs, w = ra > rb ? x : y, s = ra > rb ? a : b, o = ra > rb ? b : a, other = ra > rb ? y : x;
  const kinds = (id: string) => { const r = runs.filter((q) => q.shoe === id); return { km: r.reduce((n, q) => n + q.km, 0) / r.length, hard: r.filter((q) => q.kind !== 'spokojny').length / r.length }; }; const kx = kinds(x.id), ky = kinds(y.id); const unfair = Math.max(kx.km, ky.km) > 1.3 * Math.min(kx.km, ky.km) || Math.abs(kx.hard - ky.hard) > 0.34; const note = unfair ? ' Uwaga: w tych parach biegasz różne dystanse albo tempa, więc winny może być trening, a nie buty.' : '';
  if (p < 0.1) return { sure: 'tak', title: `Częściej boli w: ${w.name}`, text: `Bolało w ${s.hurt} z ${s.runs} biegów, a w drugiej parze (${other.name}) w ${o.hurt} z ${o.runs}. Taka różnica rzadko bywa przypadkiem.${note}` };
  return { sure: 'nie', title: 'Nie widać wyraźnej różnicy', text: `${x.name}: ból w ${a.hurt} z ${a.runs} biegów. ${y.name}: w ${b.hurt} z ${b.runs}. Tyle może wyjść przypadkiem, zapisuj dalej.${note}` };
}
