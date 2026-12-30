// Tworzy ikony PNG z public/icons/icon.svg. Wymaga Playwrighta z Chromium (nie jest zależnością projektu).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = new URL('../public/icons/', import.meta.url), svg = readFileSync(new URL('icon.svg', dir), 'utf8'), square = svg.replace(' rx="104"', '');
const browser = await chromium.launch();
for (const [name, size, src, pad] of [['icon-192', 192, svg, 0], ['icon-512', 512, svg, 0], ['icon-maskable-512', 512, square, 0.1], ['apple-touch-icon', 180, square, 0]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } }), inner = Math.round(size * (1 - 2 * pad));
  await page.setContent(`<style>html,body{margin:0;background:${src === square ? '#0f766e' : 'transparent'}}svg{display:block;width:${inner}px;height:${inner}px;margin:${(size - inner) / 2}px}</style>${src}`);
  writeFileSync(new URL(`${name}.png`, dir), await page.screenshot({ omitBackground: true })); await page.close();
}
await browser.close();
