// Czy dłoń leżącej osoby nie przebija przedramienia osoby, która masuje. Odległość skóry leżącej osoby od osi przedramienia minus jego promień, w milimetrach.
// node scripts/przedramie.mjs <port serwera deweloperskiego>   Minus: przebija. Próg: −4.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); const [port = '5199'] = process.argv.slice(2), LIMIT = -4;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 200, height: 200 } }); p.on('pageerror', (e) => console.log('BŁĄD', e.message)); await p.addInitScript(() => localStorage.setItem('masazysta', JSON.stringify({ v: 1, agreed: true }))); await p.goto(`http://localhost:${port}/#/`); await p.waitForFunction(() => !!window.st, null, { timeout: 30000 });
const out = await p.evaluate(async () => {
  const st = window.st, E = (await import('/src/scene/empty.ts')).EMPTY, Z = (await import('/src/masaz/typy.ts')).ZONES, R = (await import('/src/data/routines.ts')).ROUTINES; st.setLabels = () => {}; st.r.render = () => {};
  const seen = new Set(), res = [], s = st.body.skin.pos, arm = []; for (let i = 0; i < s.length; i += 3) if (Math.abs(s[i]) > 0.215 && s[i + 1] > 0.55 && s[i + 1] < 1.05) arm.push(i);
  for (const r of R) for (const x of r.steps) if (x.rub && !/przedramie|biceps|triceps/.test(x.rub.zone)) seen.add(`${x.rub.zone}|${x.rub.stroke}`);
  for (const id of [...seen].sort()) for (const side of ['R', 'L']) { const [zone, stroke] = id.split('|'); st.set({ ...E, pose: Z[zone].pose, rub: { zone, stroke, side } }, true); st.pause(true); const m = st.masaz; let low = 9, at = 0;
    for (let q = 0; q < 16; q++) { const k = (q + 0.5) / 16; st.still(1.2 + k * m.dur); const t0 = st.rig.on ? st.rig.skin() : s; for (const h of st.hands) { if (!h.root.visible) continue; const a = h.wrist, d = h.elbow.clone().sub(a), l = d.lengthSq(); for (const v of arm) { const x = t0[v] - a.x, y = t0[v + 1] - a.y, z = t0[v + 2] - a.z, t = (x * d.x + y * d.y + z * d.z) / l; if (t < 0.05 || t > 1.2) continue; const e = Math.hypot(x - d.x * t, y - d.y * t, z - d.z * t) - (0.026 + 0.014 * t); if (e < low) { low = e; at = k; } } } }
    res.push([id, side, +(low * 1000).toFixed(0), +at.toFixed(2)]); }
  return res; });
await b.close(); let bad = 0; for (const r of out) { const no = r[2] < LIMIT; bad += no ? 1 : 0; console.log(r.join(' ') + (no ? ' ŹLE' : '')); } console.log(`przebija: ${bad} z ${out.length}`); process.exit(bad ? 1 : 0);
