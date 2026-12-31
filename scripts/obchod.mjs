// Obchód wszystkich ekranów: błędy w konsoli, puste strony, treść szersza niż telefon.
// node scripts/obchod.mjs <adres> <część> <ile części>   (najpierw npm run build && npm run preview)
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [url = 'http://localhost:4173/', part = '0', of = '1'] = process.argv.slice(2);
const D = new URL('../src/data/', import.meta.url), read = (f) => readFileSync(new URL(f, D), 'utf8');
const ids = (f, from = '', to = '\0') => [...read(f).split(from || /^/).at(-1).split(to)[0].matchAll(/^\s*(?:\{ )?id: '([a-z0-9-]+)'/gm)].map((m) => m[1]);
const pts = Object.keys(JSON.parse(readFileSync(new URL('../public/model/points.json', import.meta.url), 'utf8')).punkty).filter((k) => k.endsWith('.R')).map((k) => k.slice(0, -2));
const plain = ['/', '/boli', '/boli/miejsce', '/emocje', '/po', '/bieganie', '/bieganie/buty', '/wiecej', '/miesnie', '/techniki', '/stawy', '/sprzet', '/metody', '/cwicz', '/dziennik', '/zasady', '/zrodla', '/kosci', '/kosci/kregi', '/cwiczenia', '/powrot', '/powrot/plywanie', '/powrot/rower', '/pilne', '/nauka', '/cwicz/kosci', '/bieganie/krok', '/bieganie/dystanse', '/bieganie/w-butach', '/po/bieganie', '/po/biurko', '/po/plywanie', '/po/rower'];
const all = [...plain, ...['pistolet', 'orbita', 'banki', 'noze', 'pilka', 'walek', 'pas'].map((x) => `/sprzet/${x}`), ...pts.map((p) => `/punkt/${p}/R/gabinet`), ...ids('techniques.ts').map((x) => `/techniki/${x}`), ...ids('joints.ts').filter((x) => x !== 'pas').map((x) => `/stawy/${x}`), ...ids('emotions.ts').map((x) => `/emocje/${x}`), ...ids('atlas.ts', 'export const BONES', 'export const BONE:').map((x) => `/kosci/${x}`), ...ids('exercises.ts', 'export const EXERCISES', 'export const EXERCISE:').map((x) => `/cwiczenia/${x}`), ...[...ids('muscles-gora.ts'), ...ids('muscles-dol.ts')].filter((x) => !pts.includes(x)).map((x) => `/nauka/${x}`), ...ids('routines.ts').map((x) => `/po/${x}`), ...ids('running.ts', 'export const RUN_FAULTS', 'export const RUN_DISTANCES').map((x) => `/bieganie/${x}`)];
const mine = process.env.PROBA ? ['/'] : all.filter((_, i) => i % +of === +part); let bad = 0; const say = (r, t) => { bad++; console.log(`  ŹLE ${r}: ${t}`); };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 360, height: 640 } }); let route = ''; const seen = new Map();
p.on('pageerror', (e) => say(route, e.message)); p.on('console', (m) => { if (m.type() === 'error') say(route, m.text().slice(0, 200)); });
await p.addInitScript(() => localStorage.setItem('masazysta', JSON.stringify({ v: 1, agreed: true, gear: ['pistolet'], sound: false, log: [], draft: null })));
await p.goto(url); await p.waitForTimeout(1500);
for (route of mine) {
  await p.evaluate((h) => { location.hash = h; }, route); await p.waitForTimeout(90);
  if (process.env.PROBA) await p.evaluate(() => { const d = document.createElement('p'); d.style.width = '900px'; d.textContent = 'undefined'; (document.querySelector('.sheet p') ?? document.querySelector('main')).append(d); }); // próba: czy obchód w ogóle coś wykrywa
  const r = await p.evaluate(() => { const w = document.documentElement.clientWidth; const box = document.querySelector('.sheet-scroll'); const inner = box && box.scrollWidth > box.clientWidth + 1; const wide = inner ? box : [...document.querySelectorAll('main *, .sheet *')].find((e) => { const q = e.getBoundingClientRect(); if (q.width < 1 || q.right <= w + 1) return false; for (let a = e.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return false; } return true; }); return { key: document.body.innerText.slice(0, 400), n: document.querySelectorAll('main *, .sheet *').length, len: document.body.innerText.trim().length, wide: wide ? `${wide.tagName} „${(wide.textContent || '').slice(0, 40)}”` : '', junk: /undefined|\[object|NaN/.test(document.body.innerText) }; });
  if (seen.has(r.key)) say(route, 'ten sam ekran co ' + seen.get(r.key)); else seen.set(r.key, route); if (r.len < 60 || r.n < 5) say(route, 'pusto'); if (r.wide) say(route, 'wystaje ' + r.wide); if (r.junk) say(route, 'śmieci w tekście');
}
console.log(`część ${part}: ekranów ${mine.length}, różnych ${seen.size}, usterek ${bad}`); await b.close(); process.exit(bad ? 1 : 0);
