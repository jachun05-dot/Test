// Pictures of a sample page for the worksheet cards on hubs and guides (src/site/pages.js quickCard).
// Takes the first sheet as built on each worksheet page, with scripts off so it is the built sheet.
//   npm run build && node scripts/thumbs.js
// Needs Playwright: PLAYWRIGHT_MODULE (path to playwright or playwright-core) and either
// CHROME_PATH or an installed Chrome (channel "chrome").
import { createServer } from 'node:http';
import { readFile, mkdir, stat } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { WORKSHEETS } from '../src/content/worksheets.js';
import { QUICK, MAKER_KEPT, thumbFile, THUMB } from '../src/site/pages.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const OUT = join(ROOT, 'src/static/thumbs');

// Worksheets shown as a card somewhere (each picture is made once).
export const thumbSheets = () => [...new Set(Object.entries(QUICK).filter(([p]) => !MAKER_KEPT.has(p)).map(([, q]) => q.ws))]
  .map((slug) => WORKSHEETS.find((w) => w.slug === slug));

async function main() {
  await mkdir(OUT, { recursive: true });
  const TYPES = { '.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
  const server = createServer(async (req, res) => {
    let path = new URL(req.url, 'http://x').pathname;
    if (path.endsWith('/')) path += 'index.html';
    try { const f = join(DIST, path); await stat(f); res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(await readFile(f)); }
    catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, r));
  const mod = process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : 'playwright';
  const pw = await import(mod);
  const chromium = pw.chromium || pw.default.chromium;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1200, height: 1400 }, javaScriptEnabled: false });
  const shrink = await browser.newPage({ viewport: { width: 700, height: 1000 } });
  for (const ws of thumbSheets()) {
    await page.goto(`http://localhost:${server.address().port}/${ws.slug}/`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const shot = await page.locator('#sheets .sheet').first().screenshot({ type: 'png', scale: 'css' });
    // Draw it 2x the card size (sharp on phones and retina screens) at the exact card ratio.
    const w = THUMB.width * 2;
    const h = THUMB[ws.paper === 'a4' ? 'a4' : 'letter'] * 2;
    await shrink.setContent(`<body style="margin:0"><img id="c" style="display:block;width:${w}px;height:${h}px;object-fit:fill" src="data:image/png;base64,${shot.toString('base64')}"></body>`);
    await shrink.locator('#c').screenshot({ path: join(OUT, thumbFile(ws)), type: 'jpeg', quality: 72 });
    console.log('made', thumbFile(ws));
  }
  await browser.close();
  server.close();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(1); });
